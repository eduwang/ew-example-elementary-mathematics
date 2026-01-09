// API Key 설정 모달 React 컴포넌트
import React, { useState, useEffect } from 'react';
import { getAPIKey, setAPIKey, validateAPIKey } from '../utils/apiKey.js';

export function ApiKeyModal({ isOpen, onClose }) {
  const [apiKey, setApiKeyValue] = useState('');
  const [validationStatus, setValidationStatus] = useState({ message: '', type: '' });
  const [isValidating, setIsValidating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const savedKey = getAPIKey();
      setApiKeyValue(savedKey || '');
      setValidationStatus({ message: '', type: '' });
    }
  }, [isOpen]);

  const handleValidate = async () => {
    const key = apiKey.trim();
    
    if (!key) {
      setValidationStatus({ message: '', type: '' });
      return;
    }

    if (!key.startsWith('sk-')) {
      setValidationStatus({
        message: '✗ API Key 형식이 올바르지 않습니다. (sk-로 시작해야 합니다)',
        type: 'invalid'
      });
      return;
    }

    setIsValidating(true);
    setValidationStatus({
      message: 'API Key를 검증하고 있습니다...',
      type: 'loading'
    });

    try {
      const result = await validateAPIKey(key);
      if (result.valid) {
        setValidationStatus({
          message: '✓ ' + result.message,
          type: 'valid'
        });
      } else {
        setValidationStatus({
          message: '✗ ' + result.message,
          type: 'invalid'
        });
      }
    } catch (error) {
      console.error('검증 오류:', error);
      setValidationStatus({
        message: '✗ 검증 중 오류가 발생했습니다.',
        type: 'invalid'
      });
    } finally {
      setIsValidating(false);
    }
  };

  const handleSave = async () => {
    const key = apiKey.trim();
    
    if (!key) {
      setValidationStatus({
        message: '✗ API Key를 입력해주세요.',
        type: 'invalid'
      });
      return;
    }

    // 검증 먼저 수행
    setIsValidating(true);
    setValidationStatus({
      message: 'API Key를 검증하고 있습니다...',
      type: 'loading'
    });

    try {
      const result = await validateAPIKey(key);
      if (result.valid) {
        // 검증 성공 시 저장
        setAPIKey(key);
        setValidationStatus({
          message: '✓ API Key가 저장되었습니다!',
          type: 'valid'
        });
        
        setTimeout(() => {
          onClose();
          // API Key 업데이트 이벤트 발생
          window.dispatchEvent(new Event('apiKeyUpdated'));
        }, 1000);
      } else {
        setValidationStatus({
          message: '✗ ' + result.message,
          type: 'invalid'
        });
      }
    } catch (error) {
      console.error('검증 오류:', error);
      setValidationStatus({
        message: '✗ 검증 중 오류가 발생했습니다.',
        type: 'invalid'
      });
    } finally {
      setIsValidating(false);
    }
  };

  // 디바운스된 자동 검증
  useEffect(() => {
    if (!isOpen || !apiKey.trim()) {
      setValidationStatus({ message: '', type: '' });
      return;
    }

    const timeout = setTimeout(() => {
      if (apiKey.trim() && apiKey.trim().startsWith('sk-')) {
        handleValidate();
      }
    }, 1500);

    return () => clearTimeout(timeout);
  }, [apiKey, isOpen]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[2000] flex items-center justify-center animate-fadeIn"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-gradient-to-br from-white/98 to-blue-50/98 backdrop-blur-xl rounded-3xl p-6 sm:p-8 max-w-md w-[90%] max-h-[90vh] overflow-y-auto shadow-2xl border-4 border-blue-300/50 animate-slideUp relative">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800">🔑 GPT API Key 설정</h2>
          <button
            onClick={onClose}
            className="text-3xl text-slate-500 hover:text-slate-800 hover:bg-blue-100 rounded-lg w-8 h-8 flex items-center justify-center transition-all"
            aria-label="닫기"
          >
            ×
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="apiKeyInput" className="text-sm font-semibold text-slate-800">
              OpenAI API Key
            </label>
            <input
              type="password"
              id="apiKeyInput"
              value={apiKey}
              onChange={(e) => setApiKeyValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !isValidating && handleSave()}
              className="w-full px-4 py-3 border-2 border-blue-300/40 rounded-xl text-sm text-slate-800 bg-white/90 focus:outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-200/50 transition-all"
              placeholder="sk-..."
              autoComplete="off"
            />
            <p className="text-xs text-slate-600 leading-relaxed">
              OpenAI API Key를 입력해주세요. API Key는 브라우저에 로컬로 저장되며, 다른 페이지에서 사용할 수 있습니다.
            </p>
          </div>

          {validationStatus.message && (
            <div
              className={`px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all ${
                validationStatus.type === 'valid'
                  ? 'bg-emerald-100 border-2 border-emerald-400 text-emerald-700'
                  : validationStatus.type === 'invalid'
                  ? 'bg-red-100 border-2 border-red-400 text-red-700'
                  : 'bg-blue-100 border-2 border-blue-400 text-blue-700'
              }`}
            >
              {validationStatus.type === 'loading' && (
                <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
              )}
              {validationStatus.message}
            </div>
          )}

          <div className="flex gap-3 mt-2">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl transition-all hover:scale-105"
            >
              취소
            </button>
            <button
              onClick={handleSave}
              disabled={isValidating}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-400 to-pink-400 hover:from-blue-500 hover:to-pink-500 text-white font-bold rounded-xl transition-all hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isValidating ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  검증 중...
                </>
              ) : (
                '저장'
              )}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes slideUp {
          from {
            transform: translateY(30px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease;
        }
      `}</style>
    </div>
  );
}


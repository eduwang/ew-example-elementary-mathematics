// API Key 설정 모달 관리

import { getAPIKey, setAPIKey, validateAPIKey } from './apiKey.js';

// DOM 요소
const apiSettingsBtn = document.getElementById('apiSettingsBtn');
const apiKeyModal = document.getElementById('apiKeyModal');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const apiKeyInput = document.getElementById('apiKeyInput');
const saveBtn = document.getElementById('saveBtn');
const saveBtnText = document.getElementById('saveBtnText');
const validationStatus = document.getElementById('validationStatus');

let isValidating = false;

// 모달 열기
function openModal() {
  apiKeyModal.classList.add('show');
  // 저장된 API Key가 있으면 불러오기
  const savedKey = getAPIKey();
  if (savedKey) {
    apiKeyInput.value = savedKey;
  } else {
    apiKeyInput.value = '';
  }
  apiKeyInput.focus();
  hideValidationStatus();
}

// 모달 닫기
function closeModalFn() {
  apiKeyModal.classList.remove('show');
  hideValidationStatus();
  // 입력 필드 초기화 (저장 안 된 경우)
  const savedKey = getAPIKey();
  apiKeyInput.value = savedKey || '';
}

// 검증 상태 표시 숨기기
function hideValidationStatus() {
  validationStatus.classList.remove('show', 'valid', 'invalid', 'loading');
  validationStatus.textContent = '';
}

// 검증 상태 표시
function showValidationStatus(message, type) {
  validationStatus.textContent = message;
  validationStatus.classList.remove('valid', 'invalid', 'loading');
  validationStatus.classList.add('show', type);
}

// API Key 검증
async function validateInput() {
  const apiKey = apiKeyInput.value.trim();
  
  if (!apiKey) {
    hideValidationStatus();
    return false;
  }

  // 기본 형식 검증
  if (!apiKey.startsWith('sk-')) {
    showValidationStatus('API Key 형식이 올바르지 않습니다. (sk-로 시작해야 합니다)', 'invalid');
    return false;
  }

  // 검증 중 상태 표시
  isValidating = true;
  saveBtn.disabled = true;
  saveBtnText.innerHTML = '<span class="spinner"></span> 검증 중...';
  showValidationStatus('API Key를 검증하고 있습니다...', 'loading');

  try {
    const result = await validateAPIKey(apiKey);
    
    if (result.valid) {
      showValidationStatus('✓ ' + result.message, 'valid');
      return true;
    } else {
      showValidationStatus('✗ ' + result.message, 'invalid');
      return false;
    }
  } catch (error) {
    console.error('검증 오류:', error);
    showValidationStatus('✗ 검증 중 오류가 발생했습니다.', 'invalid');
    return false;
  } finally {
    isValidating = false;
    saveBtn.disabled = false;
    saveBtnText.textContent = '저장';
  }
}

// API Key 저장
async function saveAPIKey() {
  const apiKey = apiKeyInput.value.trim();
  
  if (!apiKey) {
    showValidationStatus('✗ API Key를 입력해주세요.', 'invalid');
    return;
  }

  // 검증
  const isValid = await validateInput();
  
  if (isValid) {
    // 저장
    setAPIKey(apiKey);
    showValidationStatus('✓ API Key가 저장되었습니다!', 'valid');
    
    // API Key 업데이트 이벤트 발생 (다른 컴포넌트에서 감지 가능하도록)
    window.dispatchEvent(new Event('apiKeyUpdated'));
    
    // 1초 후 모달 닫기
    setTimeout(() => {
      closeModalFn();
      // 페이지 새로고침하여 상태 반영 (필요한 경우)
      if (window.location.pathname.includes('page1.html') || 
          window.location.pathname.includes('page2.html') || 
          window.location.pathname.includes('page3.html')) {
        // 바닐라 JS 페이지에서는 자동 새로고침
      }
    }, 1000);
  }
}

// 이벤트 리스너 등록
if (apiSettingsBtn) {
  apiSettingsBtn.addEventListener('click', openModal);
}

if (closeModal) {
  closeModal.addEventListener('click', closeModalFn);
}

if (cancelBtn) {
  cancelBtn.addEventListener('click', closeModalFn);
}

if (saveBtn) {
  saveBtn.addEventListener('click', saveAPIKey);
}

// 모달 외부 클릭 시 닫기
if (apiKeyModal) {
  apiKeyModal.addEventListener('click', (e) => {
    if (e.target === apiKeyModal) {
      closeModalFn();
    }
  });
}

// API Key 입력 시 자동 검증 (디바운스)
let validationTimeout;
if (apiKeyInput) {
  apiKeyInput.addEventListener('input', () => {
    clearTimeout(validationTimeout);
    
    // 입력 중에는 검증 상태 숨기기
    hideValidationStatus();
    
    // 1.5초 후 자동 검증
    validationTimeout = setTimeout(() => {
      if (apiKeyInput.value.trim()) {
        validateInput();
      }
    }, 1500);
  });

  // Enter 키로 저장
  apiKeyInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !isValidating) {
      saveAPIKey();
    }
  });
}

// ESC 키로 모달 닫기
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && apiKeyModal.classList.contains('show')) {
    closeModalFn();
  }
});


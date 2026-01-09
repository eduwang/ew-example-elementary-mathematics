// API Key 관리 유틸리티

const STORAGE_KEY = 'openai_api_key';

/**
 * localStorage에서 API Key 가져오기
 * @returns {string|null} API Key 또는 null
 */
export function getAPIKey() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEY);
}

/**
 * localStorage에 API Key 저장
 * @param {string} apiKey API Key
 */
export function setAPIKey(apiKey) {
  if (typeof window === 'undefined') return;
  if (apiKey && apiKey.trim()) {
    localStorage.setItem(STORAGE_KEY, apiKey.trim());
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

/**
 * API Key 삭제
 */
export function removeAPIKey() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * API Key 유효성 검증 (OpenAI API 테스트 호출)
 * @param {string} apiKey 검증할 API Key
 * @returns {Promise<{valid: boolean, message: string}>} 검증 결과
 */
export async function validateAPIKey(apiKey) {
  if (!apiKey || !apiKey.trim()) {
    return { valid: false, message: 'API Key를 입력해주세요.' };
  }

  // 기본 형식 검증 (sk-로 시작하는지)
  if (!apiKey.trim().startsWith('sk-')) {
    return { valid: false, message: 'API Key 형식이 올바르지 않습니다. (sk-로 시작해야 합니다)' };
  }

  try {
    // 간단한 API 호출로 검증 (모델 목록 조회)
    const response = await fetch('https://api.openai.com/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey.trim()}`
      }
    });

    if (response.status === 401) {
      return { valid: false, message: 'API Key가 유효하지 않습니다.' };
    } else if (response.status === 429) {
      return { valid: false, message: 'API 사용량이 초과되었습니다. 잠시 후 다시 시도해주세요.' };
    } else if (!response.ok) {
      return { valid: false, message: `API 호출 실패 (상태 코드: ${response.status})` };
    }

    return { valid: true, message: 'API Key가 정상적으로 작동합니다!' };
  } catch (error) {
    console.error('API Key 검증 오류:', error);
    if (error.message.includes('Failed to fetch')) {
      return { valid: false, message: '네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.' };
    }
    return { valid: false, message: `검증 중 오류 발생: ${error.message}` };
  }
}


// 저작권 안내 메시지 표시
import Swal from 'sweetalert2';

export function showCopyrightNotice() {
  Swal.fire({
    title: '📚 안내(26.01.09.)',
    html: `
      <div style="text-align: left; line-height: 1.8; color: #1e293b;">
        <p style="margin-bottom: 0.8rem; font-size: 1rem;">
            본 웹 애플리케이션은 초등 수학에서 웹 애플리케이션 활용 예 소개를 위해 제작되었습니다.
        </p>
        <p style="margin-bottom: 0.8rem; font-size: 1rem;">
        본 웹 애플리케이션의 저작권은 원작자(노원초등학교 최수연 선생님)에게 있습니다.
        </p>
        <p style="margin-top: 1.2rem; font-size: 0.95rem;">
          <strong>원활한 사용을 위해서는 우측 상단 ⚙️ 설정 버튼을 열어 OPENAI API Key를 입력해주세요.</strong>
        </p>
      </div>
    `,
    icon: 'info',
    iconColor: '#a3c7ff',
    confirmButtonText: '확인',
    confirmButtonColor: '#a3c7ff',
    width: '600px',
    padding: '2.5rem',
    customClass: {
      popup: 'sweetalert-popup',
      title: 'sweetalert-title',
      htmlContainer: 'sweetalert-content'
    },
    didOpen: () => {
      // 폰트 적용
      const popup = document.querySelector('.swal2-popup');
      if (popup) {
        popup.style.fontFamily = "'HakgyoansimBoadmarker', 'Jua', sans-serif";
      }
    }
  });
}


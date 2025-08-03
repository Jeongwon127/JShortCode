const form = document.getElementById('form');
const result = document.getElementById('result');

form.addEventListener('submit', async e => {
  e.preventDefault();
  result.textContent = '';
  result.className = '';
  const url = form.url.value.trim();
  const agree = form.agree.checked;

  if (!agree) {
    result.textContent = '이용약관에 동의해주세요.';
    result.className = 'error';
    return;
  }
  if (!url) {
    result.textContent = 'URL을 입력해주세요.';
    result.className = 'error';
    return;
  }

  result.textContent = '단축 URL 생성 중...';

  try {
    const response = await fetch('/shorten', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({url, agree: 'yes'}),
    });

    const text = await response.text();

    if (response.ok) {
      result.innerHTML = text;
    } else {
      result.textContent = text;
      result.className = 'error';
    }
  } catch {
    result.textContent = '서버 오류가 발생했습니다.';
    result.className = 'error';
  }
});
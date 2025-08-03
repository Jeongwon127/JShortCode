const express = require('express');
const { nanoid } = require('nanoid');
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public')); // 정적파일 (index.html 등) 제공

// 메모리 저장소 (서버 재시작 시 초기화됨)
const urlMap = {};

// 이용약관 동의 메시지 (간단하게 처리)
function checkTerms(req, res, next) {
  if (req.body.agree !== 'yes') {
    return res.status(400).send('이용약관에 동의해야 합니다.');
  }
  next();
}

// URL 단축 요청 처리
app.post('/shorten', checkTerms, (req, res) => {
  const originalUrl = req.body.url;
  if (!originalUrl || !originalUrl.startsWith('http')) {
    return res.status(400).send('유효한 URL을 입력하세요.');
  }

  // 이미 등록된 URL 있으면 재사용
  const existingCode = Object.entries(urlMap).find(([code, url]) => url === originalUrl);
  if (existingCode) {
    const shortUrl = `${req.protocol}://${req.get('host')}/${existingCode[0]}`;
    return res.send(`단축 URL: <a href="${shortUrl}" target="_blank" rel="noopener">${shortUrl}</a>`);
  }

  // 새 코드 생성 (5자리)
  const code = nanoid(5);
  urlMap[code] = originalUrl;

  const shortUrl = `${req.protocol}://${req.get('host')}/${code}`;
  res.send(`단축 URL: <a href="${shortUrl}" target="_blank" rel="noopener">${shortUrl}</a>`);
});

// 단축 URL 접속 시 원본 URL로 리다이렉트
app.get('/:code', (req, res) => {
  const code = req.params.code;
  if (urlMap[code]) {
    res.redirect(urlMap[code]);
  } else {
    res.status(404).send('존재하지 않는 단축 URL입니다.');
  }
});

// 서버 실행
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`ShortJ 서버 실행 중 - http://localhost:${PORT}`);
});

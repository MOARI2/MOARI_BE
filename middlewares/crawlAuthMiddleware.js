const crypto = require('crypto');

const crawlAuthMiddleware = (req, res, next) => {
  const expected = process.env.CRAWL_API_KEY;
  const provided = req.headers['x-api-key'];

  // 서버에 키가 설정되지 않았으면 모든 요청을 막는다 (실수로 열리는 것 방지)
  if (!expected || !provided) {
    return res.status(401).json({
      success: false,
      data: null,
      error: {
        code: 'AUTH_4010',
        message: '크롤링 API 키가 필요합니다.'
      }
    });
  }

  const a = Buffer.from(String(provided));
  const b = Buffer.from(expected);
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!valid) {
    return res.status(401).json({
      success: false,
      data: null,
      error: {
        code: 'AUTH_4012',
        message: '유효하지 않은 API 키입니다.'
      }
    });
  }

  next();
};

module.exports = crawlAuthMiddleware;
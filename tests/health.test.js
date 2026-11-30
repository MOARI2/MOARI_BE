const request = require('supertest');

// 실제 MySQL 없이 테스트하기 위해 DB 모듈을 가짜(mock)로 바꾼다.
jest.mock('../database/db', () => ({
  query: jest.fn(),
  getConnection: jest.fn(),
}));

const db = require('../database/db');
const app = require('../app');

// /health 는 Jenkins·Docker·K8s가 "서버가 살아 있는지" 확인할 때 호출한다.
describe('GET /health', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('로그인 토큰 없이 호출하면 200과 status: ok 를 JSON으로 반환한다', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body.status).toBe('ok');
  });

  test('잘못된 토큰이 붙어 있어도 막히지 않는다', async () => {
    const res = await request(app)
      .get('/health')
      .set('Authorization', 'Bearer invalid-token');

    expect(res.status).toBe(200);
  });

  test('DB를 조회하지 않는다 (DB 상태와 상관없이 서버 생존만 확인)', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(db.query).not.toHaveBeenCalled();
    expect(db.getConnection).not.toHaveBeenCalled();
  });
});

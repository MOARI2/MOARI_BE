const request = require('supertest');

// 실제 MySQL 없이 테스트하기 위해 DB 모듈을 가짜(mock)로 바꾼다.
jest.mock('../database/db', () => ({
  query: jest.fn(),
  getConnection: jest.fn(),
}));

const app = require('../app');

describe('기본 경로', () => {
  test('GET / 는 서버 실행 메시지를 반환한다', async () => {
    const res = await request(app).get('/');

    expect(res.status).toBe(200);
    expect(res.text).toBe('서버 실행 중!');
  });

  test('없는 경로는 404를 반환한다', async () => {
    const res = await request(app).get('/this-route-does-not-exist/at-all');

    expect(res.status).toBe(404);
  });
});

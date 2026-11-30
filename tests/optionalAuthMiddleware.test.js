const jwt = require('jsonwebtoken');

const optionalAuthMiddleware = require('../middlewares/optionalAuthMiddleware');

const TEST_SECRET = 'test-jwt-secret';

// 로그인하지 않아도 볼 수 있는 API(동아리 목록·상세)에서 쓰는 미들웨어.
// 어떤 경우에도 요청을 막지 않고 next()를 호출해야 한다.
describe('optionalAuthMiddleware', () => {
  const originalSecret = process.env.JWT_SECRET;

  beforeAll(() => {
    process.env.JWT_SECRET = TEST_SECRET;
  });

  afterAll(() => {
    process.env.JWT_SECRET = originalSecret;
  });

  test('토큰이 없으면 req.user 없이 그대로 통과한다', () => {
    const req = { headers: {} };
    const next = jest.fn();

    optionalAuthMiddleware(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user).toBeUndefined();
  });

  test('올바른 토큰이면 req.user를 채우고 통과한다', () => {
    const token = jwt.sign(
      { userId: 'tester', email: 'tester@example.com', schoolId: 1 },
      TEST_SECRET
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const next = jest.fn();

    optionalAuthMiddleware(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user).toEqual({
      userId: 'tester',
      email: 'tester@example.com',
      schoolId: 1,
    });
  });

  test('잘못된 토큰이어도 막지 않고 req.user = null로 통과한다', () => {
    const badToken = jwt.sign({ userId: 'tester' }, 'wrong-secret');
    const req = { headers: { authorization: `Bearer ${badToken}` } };
    const next = jest.fn();

    optionalAuthMiddleware(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user).toBeNull();
  });
});

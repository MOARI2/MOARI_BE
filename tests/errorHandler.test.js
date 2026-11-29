const { errorHandler } = require('../middlewares/errorHandler');

const createMockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

// 모든 API가 같은 에러 응답 형식({ success, data, error: { code, message } })을
// 쓰는지 보장하기 위한 테스트
describe('errorHandler', () => {
  test('status·code·message가 있는 에러는 그대로 응답한다', () => {
    const res = createMockRes();
    const error = { status: 404, code: 'CLUB_404', message: '동아리를 찾을 수 없습니다.' };

    errorHandler(error, {}, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      error: { code: 'CLUB_404', message: '동아리를 찾을 수 없습니다.' },
    });
  });

  test('정보가 없는 에러는 500과 기본 코드·메시지로 응답한다', () => {
    const res = createMockRes();

    errorHandler({}, {}, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      error: { code: 'INTERNAL_SERVER_ERROR', message: '서버 오류' },
    });
  });
});

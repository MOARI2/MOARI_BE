const dotenv = require('dotenv');

dotenv.config();

const app = require('./app');
const db = require('./database/db');

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    const connection = await db.getConnection();

    console.log('DB 연결 성공!');

    connection.release();

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (err) {
    console.log('DB 연결 실패');
    console.log(err);
    process.exit(1);
  }
})();


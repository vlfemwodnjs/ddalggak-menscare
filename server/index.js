require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/db');

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log('\n\x1b[32m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m');
    console.log('\x1b[32m✅ 서버 연결 성공!\x1b[0m');
    console.log('\x1b[32m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m');
    console.log(`\x1b[36m🚀 포트   : \x1b[1m${PORT}\x1b[0m`);
    console.log(`\x1b[36m🌐 주소   : \x1b[1mhttp://localhost:${PORT}\x1b[0m`);
    console.log(`\x1b[36m🗄️  DB     : \x1b[1mMongoDB 연결됨\x1b[0m`);
    console.log('\x1b[32m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m\n');
  });
});

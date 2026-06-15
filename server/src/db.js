const mongoose = require('mongoose');

const LOCAL_URI = 'mongodb://localhost:27017/vibe-shopping';

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || LOCAL_URI;
  try {
    await mongoose.connect(uri);
    console.log('MongoDB 연결 성공');
  } catch (err) {
    console.error('MongoDB 연결 실패:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;

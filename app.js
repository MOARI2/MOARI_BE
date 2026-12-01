const express = require('express');
const cors = require('cors');
const path = require('path');


const authRoutes = require('./routes/authRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const reportRoutes = require('./routes/reportRoutes');
const clubRoutes = require('./routes/clubRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');
const userRoutes = require('./routes/userRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const interviewReviewRoutes = require('./routes/interviewReviewRoutes');
const aiInterviewRoutes = require('./routes/aiInterviewRoutes');
const compatibilityRoutes = require('./routes/compatibilityRoute');
const comparisonRoutes = require('./routes/comparisonRoutes');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

// GKE Ingress / Load Balancer 프록시 설정
app.set('trust proxy', 1);


app.use(cors());
app.use(express.json());

//health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'MOARI Backend is running'
  });
});


const uploadRoot = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');
app.use(
  '/uploads',
  express.static(uploadRoot)
);




app.get('/', (req, res) => {
  res.send('서버 실행 중!');
});




app.use('/auth', authRoutes);
app.use('/api/auth', authRoutes);



app.use(reviewRoutes);



app.use('/api', reportRoutes);




app.use('/api', clubRoutes);




app.use('/api', favoriteRoutes);



app.use('/api', userRoutes);



app.use('/api', interviewReviewRoutes);



app.use('/api', aiInterviewRoutes);



app.use('/api/uploads', uploadRoutes);




app.use('/api/compatibility', compatibilityRoutes);
app.use('/api/comparison', comparisonRoutes);




app.use(errorHandler);


module.exports = app;
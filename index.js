const express = require('express');
const dotenv = require('dotenv');
const helmet = require('helmet');
const morgan = require('morgan');
const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middlewares/error');
const rateLimit = require('express-rate-limit');
const cors = require('cors');

dotenv.config();

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Basic rate limiting for API
const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 60 }); // 60 requests / min
app.use('/api/', apiLimiter);

// Serve static frontend
app.use(express.static('public'));

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});

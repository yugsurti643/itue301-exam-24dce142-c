require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
require('./listeners/notificationListener');

const app = express();

app.use(requestLogger);
app.use(express.json());
app.use(cors({ origin: true, credentials: true, exposedHeaders: ['X-Cache'] }));

app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/hubs', require('./routes/hubRoutes'));
app.use('/api/v1/parcels', require('./routes/parcelRoutes'));

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

app.use((error, req, res, next) => {
  console.error(error.message);
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ success: false, message: 'Invalid JSON request body.' });
  }
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors || {}).map((fieldError) => fieldError.message);
    return res.status(400).json({
      success: false,
      message: messages.length ? messages.join('; ') : error.message
    });
  }
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: 'A record with that value already exists.' });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid resource identifier.' });
  }
  return res.status(500).json({ success: false, message: 'An unexpected server error occurred.' });
});

const port = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(port, () => console.log(`SwiftParcel API listening on port ${port}`));
}

start().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exit(1);
});

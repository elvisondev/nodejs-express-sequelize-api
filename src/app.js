const express = require('express');
const router = require('./routes');
const ErrorHandler = require('./middlewares/errorHandler.js');

const app = express();

router(app);

app.use(ErrorHandler);

module.exports = app;

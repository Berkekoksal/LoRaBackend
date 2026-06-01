const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const notFoundHandler = require('./shared/middlewares/notFoundHandler');
const errorHandler = require('./shared/middlewares/errorHandler');
const { CLIENT_ORIGIN } = require('./config/env');

const app = express();

app.use(
  cors({
    origin: CLIENT_ORIGIN === '*' ? '*' : CLIENT_ORIGIN.split(',').map((o) => o.trim()),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-gateway-key'],
  })
);
app.use(express.json());

app.use(routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

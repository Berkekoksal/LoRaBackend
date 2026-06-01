const http = require('http');
const app = require('./app');
const { PORT } = require('./config/env');
const { initSocket } = require('./config/socket');

const server = http.createServer(app);
const io = initSocket(server);

app.set('io', io);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Listening on 0.0.0.0:${PORT}`);
});

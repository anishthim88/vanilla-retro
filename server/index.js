const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const createApp = require('./app');
const { createHandlerFactory } = require('./socket/handlers');

const app = createApp(path.join(__dirname, 'retro.db'));
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: 'http://localhost:5173', methods: ['GET', 'POST'] },
});

const handlerFactory = createHandlerFactory();
io.on('connection', (socket) => {
  handlerFactory.registerHandlers(io, socket, app.db);
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

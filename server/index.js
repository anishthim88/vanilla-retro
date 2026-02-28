const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const createApp = require('./app');
const { createHandlerFactory } = require('./socket/handlers');
const createAnalyseRouter = require('./routes/analyse');

const app = createApp(path.join(__dirname, 'retro.db'));
const server = http.createServer(app);

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const io = new Server(server, {
  cors: { origin: CLIENT_ORIGIN, methods: ['GET', 'POST'] },
});

app.use('/api', createAnalyseRouter(app.db, io));

const handlerFactory = createHandlerFactory();
io.on('connection', (socket) => {
  handlerFactory.registerHandlers(io, socket, app.db);
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

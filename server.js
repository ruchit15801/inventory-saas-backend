require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const initializeSocket = require('./src/socket/socket');
const connectDB = require('./src/config/db');
const seedData = require('./src/utils/seedData');

const PORT = process.env.PORT || 5000;

// Connect to database first
connectDB().then(async () => {
    // Auto-seed in development mode
    if (process.env.NODE_ENV === 'development') {
        try {
            await seedData();
        } catch (error) {
            console.error('Seed error (continuing anyway):', error.message);
        }
    }

    const server = http.createServer(app);
    const io = new Server(server, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:3000',
            methods: ['GET', 'POST'],
            credentials: true,
        },
    });

    // Initialize Socket.io
    initializeSocket(io);

    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
        console.log(`Socket.io initialized`);
    });

    process.on('unhandledRejection', (err) => {
        console.log(`Error: ${err.message}`);
        server.close(() => process.exit(1));
    });
}).catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
});

process.on('unhandledRejection', (err) => {
    console.log(`Error: ${err.message}`);
    server.close(() => process.exit(1));
});

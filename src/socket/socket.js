const jwt = require('jsonwebtoken');
const User = require('../models/User');

const initializeSocket = (io) => {
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;
            if (!token) {
                return next(new Error('Authentication error'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select('-password');

            if (!user || !user.isActive) {
                return next(new Error('User not found or inactive'));
            }

            socket.userId = user._id;
            socket.tenantId = user.tenantId.toString();
            socket.userRole = user.role;
            next();
        } catch (error) {
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.userId} (Tenant: ${socket.tenantId})`);

        socket.join(`tenant:${socket.tenantId}`);

        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.userId}`);
        });
    });

    global.io = io;
};

module.exports = initializeSocket;

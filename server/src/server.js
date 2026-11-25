import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import dns from 'node:dns';
import { fileURLToPath } from 'node:url';

import authRoutes from './routes/authRoutes.js';
import listingRoutes from './routes/listingRoutes.js';
import favoriteRoutes from './routes/favoriteRoutes.js';
import conversationRoutes from './routes/conversationRoutes.js';

import User from './models/User.js';
import PrivateProfile from './models/PrivateProfile.js';
import BusinessProfile from './models/BusinessProfile.js';
import PasswordResetToken from './models/PasswordResetToken.js';
import AuthSessionState from './models/AuthSessionState.js';
import Listing from './models/Listing.js';
import UserFavorites from './models/UserFavorites.js';
import Conversation from './models/Conversation.js';
import Message from './models/Message.js';

dotenv.config();

if (process.platform === 'win32') {
    dns.setServers(['1.1.1.1', '8.8.8.8']);
}

const app = express();
const PORT = process.env.PORT || 5000;
const distPath = fileURLToPath(new URL('../../frontend/dist/', import.meta.url));

app.use(
    cors({
        origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
        credentials: true
    })
);

app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());

app.get('/api/health', (req, res) => {
    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        status: connected ? 'ok' : 'unavailable',
        database: connected ? 'connected' : 'disconnected'
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/conversations', conversationRoutes);

app.use('/api', (req, res) => {
    res.status(404).json({ message: 'API route not found.' });
});

app.use(express.static(distPath));

app.get(/.*/, (req, res, next) => {
    if (req.path.startsWith('/assets/') || !req.accepts('html')) {
        return next();
    }

    return res.sendFile('index.html', { root: distPath });
});

async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is not defined');
        }

        if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
            throw new Error('JWT_SECRET is missing or too short');
        }

        await mongoose.connect(process.env.MONGODB_URI);

        console.log('MongoDB Atlas connected successfully');

        await Promise.all([
            User.init(),
            PrivateProfile.init(),
            BusinessProfile.init(),
            PasswordResetToken.init(),
            AuthSessionState.init(),
            Listing.init(),
            UserFavorites.init(),
            Conversation.init(),
            Message.init()
        ]);

        console.log('Database models initialized');

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
}

startServer();

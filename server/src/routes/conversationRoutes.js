import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { requireAuth } from '../middleware/requireAuth.js';
import User from '../models/User.js';
import {
    getConversationContext,
    getConversations,
    getUnreadCount,
    getMessages,
    createConversation,
    postMessage,
    markConversationRead
} from '../controllers/conversationController.js';

const router = Router();
const requestLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 600,
    keyGenerator: (req) => req.auth.userId,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many requests. Please wait a few minutes and try again.' }
});
const sendLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    keyGenerator: (req) => req.auth.userId,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'You are sending messages too quickly. Please wait a minute.' }
});

function requireTrustedOrigin(req, res, next) {
    if (req.get('origin') !== (process.env.CLIENT_ORIGIN || 'http://localhost:5173')) {
        return res.status(403).json({ message: 'Request origin is not allowed.' });
    }
    return next();
}

router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});
router.use(requireAuth, requestLimiter);
router.use(async (req, res, next) => {
    try {
        const exists = await User.exists({ _id: req.auth.userId });
        if (!exists)
            return res.status(401).json({ message: 'Your account is no longer available. Please sign in again.' });
        return next();
    } catch (error) {
        console.error('Messaging account check failed:', error.message);
        return res.status(503).json({ message: 'Messaging is temporarily unavailable. Please try again.' });
    }
});

router.get('/', getConversations);
router.get('/unread', getUnreadCount);
router.get('/for-listing/:listingId', getConversationContext);
router.get('/:id/messages', getMessages);
router.post('/', requireTrustedOrigin, sendLimiter, createConversation);
router.post('/:id/messages', requireTrustedOrigin, sendLimiter, postMessage);
router.patch('/:id/read', requireTrustedOrigin, markConversationRead);

export default router;

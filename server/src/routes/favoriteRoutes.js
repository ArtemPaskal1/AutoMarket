import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { requireAuth } from '../middleware/requireAuth.js';
import {
    getAccountFavorites,
    addFavorite,
    removeFavorite,
    mergeFavorites,
    removeFavorites
} from '../controllers/accountFavoritesController.js';

const router = Router();

const favoritesLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 120,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many favorites actions. Please try again in 10 minutes.' }
});

function requireTrustedOrigin(req, res, next) {
    const expectedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

    if (req.get('origin') !== expectedOrigin) {
        return res.status(403).json({ message: 'Request origin is not allowed.' });
    }

    return next();
}

router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});
router.use(requireAuth);

router.get('/', getAccountFavorites);
router.post('/merge', requireTrustedOrigin, favoritesLimiter, mergeFavorites);
router.post('/remove', requireTrustedOrigin, favoritesLimiter, removeFavorites);
router.put('/:id', requireTrustedOrigin, favoritesLimiter, addFavorite);
router.delete('/:id', requireTrustedOrigin, favoritesLimiter, removeFavorite);

export default router;

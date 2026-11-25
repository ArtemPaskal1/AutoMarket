import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import { requireAuth } from '../middleware/requireAuth.js';
import { uploadListingPhotos } from '../middleware/uploadListingPhotos.js';
import {
    createListing,
    getListingById,
    getListings,
    getListingOptions,
    getMyListings,
    updateListingStatus,
    deleteListing,
    getMyListingById,
    updateListing
} from '../controllers/listingController.js';

import { getFavoriteListings } from '../controllers/favoritesController.js';

const router = Router();

const publicationLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many publication attempts. Try again later.' }
});

function requireTrustedOrigin(req, res, next) {
    const expectedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

    if (req.get('origin') !== expectedOrigin) {
        return res.status(403).json({ message: 'Request origin is not allowed.' });
    }

    return next();
}

router.get('/', getListings);
router.get('/options', getListingOptions);
router.get('/mine', requireAuth, getMyListings);
router.get('/mine/:id', requireAuth, getMyListingById);
router.get('/favorites', getFavoriteListings);
router.get('/:id', getListingById);

const managementLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 40,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many listing actions. Try again later.' }
});

router.patch('/:id/status', requireAuth, requireTrustedOrigin, managementLimiter, updateListingStatus);
router.patch('/:id', requireAuth, requireTrustedOrigin, managementLimiter, uploadListingPhotos, updateListing);
router.delete('/:id', requireAuth, requireTrustedOrigin, managementLimiter, deleteListing);
router.post('/', requireAuth, requireTrustedOrigin, publicationLimiter, uploadListingPhotos, createListing);

export default router;

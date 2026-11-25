import Listing from '../models/Listing.js';
import UserFavorites from '../models/UserFavorites.js';

function isValidId(id) {
    return typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id);
}

function getRequestIds(body) {
    if (!Array.isArray(body?.ids) || body.ids.length > 100 || !body.ids.every(isValidId)) {
        return null;
    }

    return [...new Set(body.ids.map((id) => id.toLowerCase()))];
}

function getFavoriteIds(favorites) {
    return favorites ? favorites.listingIds.map((id) => id.toString()) : [];
}

async function addIds(userId, ids) {
    const filter = { user: userId };
    const update = { $addToSet: { listingIds: { $each: ids } } };

    try {
        return await UserFavorites.findOneAndUpdate(filter, update, { upsert: true, new: true });
    } catch (error) {
        if (error.code !== 11000) {
            throw error;
        }

        return await UserFavorites.findOneAndUpdate(filter, update, { new: true });
    }
}

export async function getAccountFavorites(req, res) {
    try {
        const favorites = await UserFavorites.findOne({ user: req.auth.userId });

        return res.status(200).json({ favoriteIds: getFavoriteIds(favorites) });
    } catch (error) {
        console.error('Get account favorites failed:', error.message);

        return res.status(500).json({ message: 'Could not load your favorites. Please try again.' });
    }
}

export async function addFavorite(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid listing ID.' });
    }

    try {
        const id = req.params.id.toLowerCase();
        const listing = await Listing.exists({ _id: id, status: 'active' });

        if (!listing) {
            return res.status(404).json({ message: 'This listing is no longer available.' });
        }

        const favorites = await addIds(req.auth.userId, [id]);

        return res.status(200).json({ favoriteIds: getFavoriteIds(favorites) });
    } catch (error) {
        console.error('Add favorite failed:', error.message);

        return res.status(500).json({ message: 'Could not save this favorite. Please try again.' });
    }
}

export async function removeFavorite(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid listing ID.' });
    }

    try {
        const favorites = await UserFavorites.findOneAndUpdate(
            { user: req.auth.userId },
            { $pull: { listingIds: req.params.id.toLowerCase() } },
            { new: true }
        );

        return res.status(200).json({ favoriteIds: getFavoriteIds(favorites) });
    } catch (error) {
        console.error('Remove favorite failed:', error.message);

        return res.status(500).json({ message: 'Could not remove this favorite. Please try again.' });
    }
}

export async function mergeFavorites(req, res) {
    const ids = getRequestIds(req.body);

    if (!ids) {
        return res.status(400).json({ message: 'Please provide up to 100 valid listing IDs.' });
    }

    try {
        const listings = await Listing.find({ _id: { $in: ids }, status: 'active' })
            .select('_id')
            .lean();
        const activeIds = listings.map((listing) => listing._id.toString());
        const acceptedIds = ids.filter((id) => activeIds.includes(id));
        const skippedIds = ids.filter((id) => !activeIds.includes(id));
        const favorites =
            acceptedIds.length > 0
                ? await addIds(req.auth.userId, acceptedIds)
                : await UserFavorites.findOne({ user: req.auth.userId });

        return res.status(200).json({ favoriteIds: getFavoriteIds(favorites), skippedIds });
    } catch (error) {
        console.error('Merge favorites failed:', error.message);

        return res.status(500).json({ message: 'Could not sync your favorites. Please try again.' });
    }
}

export async function removeFavorites(req, res) {
    const ids = getRequestIds(req.body);

    if (!ids) {
        return res.status(400).json({ message: 'Please provide up to 100 valid listing IDs.' });
    }

    try {
        const favorites = await UserFavorites.findOneAndUpdate(
            { user: req.auth.userId },
            { $pull: { listingIds: { $in: ids } } },
            { new: true }
        );

        return res.status(200).json({ favoriteIds: getFavoriteIds(favorites) });
    } catch (error) {
        console.error('Remove favorites failed:', error.message);

        return res.status(500).json({ message: 'Could not remove these favorites. Please try again.' });
    }
}

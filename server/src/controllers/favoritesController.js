import Listing from '../models/Listing.js';

export async function getFavoriteListings(req, res) {
    res.set('Cache-Control', 'no-store');

    const { ids } = req.query;

    if (typeof ids !== 'string' || !ids) {
        return res.status(400).json({ message: 'Please provide listing IDs.' });
    }

    const requestedIds = ids.split(',');

    if (requestedIds.length > 100 || requestedIds.some((id) => !/^[a-f0-9]{24}$/i.test(id))) {
        return res.status(400).json({ message: 'Please provide up to 100 valid listing IDs.' });
    }

    const uniqueIds = [...new Set(requestedIds.map((id) => id.toLowerCase()))];

    try {
        const listings = await Listing.find({
            _id: { $in: uniqueIds },
            status: 'active'
        })
            .select('_id brand model year price currency mileage fuelType transmission city photos.url')
            .lean();

        const orderedListings = uniqueIds
            .map((id) => listings.find((listing) => listing._id.toString() === id))
            .filter(Boolean);

        return res.status(200).json({ listings: orderedListings });
    } catch (error) {
        console.error('Load favorite listings failed:', error.message);

        return res.status(500).json({ message: 'Could not load your favorite cars. Please try again.' });
    }
}

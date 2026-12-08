//@ts-nocheck
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';

import Listing from '../models/Listing.js';
import User from '../models/User.js';
import BusinessProfile from '../models/BusinessProfile.js';
import PrivateProfile from '../models/PrivateProfile.js';
import { isSupportedImage } from '../middleware/uploadListingPhotos.js';
import { uploadListingImage, deleteListingImages } from '../services/cloudinaryService.js';
import { parseListingSearch, parseOptionsBrand, InvalidListingSearchError } from '../utils/listingSearch.js';
import { isValidShowroomLocation } from '../utils/showroomSettings.js';

class InvalidListingError extends Error {}

function requiredText(data, field, maxLength = 100) {
    const value = data[field];

    if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
        throw new InvalidListingError(`Invalid ${field}.`);
    }

    return value.trim();
}

function optionalText(data, field, maxLength = 100) {
    const value = data[field];

    if (value === undefined || value === null || value === '') {
        return '';
    }

    if (typeof value !== 'string' || value.trim().length > maxLength) {
        throw new InvalidListingError(`Invalid ${field}.`);
    }

    return value.trim();
}

function requiredNumber(data, field, min, max, integer = false) {
    const raw = data[field];

    if ((typeof raw !== 'string' && typeof raw !== 'number') || (typeof raw === 'string' && !raw.trim())) {
        throw new InvalidListingError(`Invalid ${field}.`);
    }

    const value = Number(raw);

    if (!Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) {
        throw new InvalidListingError(`Invalid ${field}.`);
    }

    return value;
}

function booleanField(data, field) {
    if (data[field] === undefined) {
        return false;
    }

    if (typeof data[field] !== 'boolean') {
        throw new InvalidListingError(`Invalid ${field}.`);
    }

    return data[field];
}

function validateListing(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new InvalidListingError('Invalid listing data.');
    }

    const currency = requiredText(data, 'currency', 3);

    if (currency !== 'EUR' && currency !== 'USD') {
        throw new InvalidListingError('Invalid currency.');
    }

    const description = requiredText(data, 'description', 2000);

    if (description.length < 50) {
        throw new InvalidListingError('Description must contain at least 50 characters.');
    }

    return {
        brand: requiredText(data, 'brand', 80),
        model: requiredText(data, 'model', 100),
        year: requiredNumber(data, 'year', 1900, new Date().getFullYear(), true),
        bodyType: requiredText(data, 'bodyType', 80),
        mileage: requiredNumber(data, 'mileage', 0, 5000000, true),
        fuelType: requiredText(data, 'fuelType', 80),
        transmission: requiredText(data, 'transmission', 80),
        engineDisplacement: optionalText(data, 'engineDisplacement', 30),
        enginePower: requiredNumber(data, 'enginePower', 1, 10000, true),
        drivetrain: requiredText(data, 'drivetrain', 50),
        exteriorColor: optionalText(data, 'exteriorColor', 80),
        doors: optionalText(data, 'doors', 30),
        seats: optionalText(data, 'seats', 30),
        emissionStandard: optionalText(data, 'emissionStandard', 80),
        condition: requiredText(data, 'condition', 80),
        accidentHistory: requiredText(data, 'accidentHistory', 100),
        serviceHistory: optionalText(data, 'serviceHistory', 100),
        previousOwners: optionalText(data, 'previousOwners', 60),
        warranty: optionalText(data, 'warranty', 100),
        originCountry: optionalText(data, 'originCountry', 100),
        description,
        price: requiredNumber(data, 'price', 1, 100000000),
        currency,
        isNegotiable: booleanField(data, 'isNegotiable'),
        city: requiredText(data, 'city', 100),
        showPhone: booleanField(data, 'showPhone')
    };
}

function cleanPublicListing(listing) {
    const { phone, ...publicFields } = listing;
    return publicFields;
}

function normalizeProfilePhone(phone) {
    if (typeof phone !== 'string' || phone.length > 40) return '';

    const normalized = phone.replace(/[\s()-]/g, '');
    return /^\+?\d{7,15}$/.test(normalized) ? normalized : '';
}

async function resolveListingPhoneVisibility(user, showPhone) {
    const isDealer = user.accountType === 'business';
    if (!isDealer && !showPhone) return false;

    const Profile = isDealer ? BusinessProfile : PrivateProfile;
    const phoneField = isDealer ? 'contactPhone' : 'phone';
    const profile = await Profile.findOne({ user: user._id }).select(phoneField).lean();

    if (isDealer && !profile) {
        const conflict = new Error('Business profile was not found.');
        conflict.status = 409;
        throw conflict;
    }

    if (!normalizeProfilePhone(profile?.[phoneField])) {
        throw new InvalidListingError('Add a valid phone number in My Profile to show it on this listing.');
    }

    return true;
}

function getPagination(query) {
    const raw = String(query ?? '1');
    const page = /^\d+$/.test(raw) ? Number(raw) : 1;

    return Number.isSafeInteger(page) ? Math.max(1, Math.min(10000, page)) : 1;
}

async function getPublicSeller(owner, showPhone) {
    const user = await User.findById(owner).select('accountType').lean();

    if (!user) {
        return { accountType: 'private', displayName: 'Seller' };
    }

    if (user.accountType === 'business') {
        const profile = await BusinessProfile.findOne({ user: owner })
            .select('companyName showroomAddress showPublicAddress showroomLocation contactPhone')
            .lean();

        const showroom = profile?.showroomAddress;
        const address = profile?.showPublicAddress === true &&
            [showroom?.country, showroom?.city, showroom?.street].every(
                value => typeof value === 'string' && value.trim()
            )
            ? { country: showroom.country, city: showroom.city, street: showroom.street }
            : null;
        const location = profile?.showroomLocation;

        return {
            accountType: 'business',
            displayName: profile?.companyName || 'Car Dealer',
            phone: normalizeProfilePhone(profile?.contactPhone),
            address,
            ...(address && isValidShowroomLocation(location) ? { location: { lat: location.lat, lng: location.lng } } : {})
        };
    }

    const profile = await PrivateProfile.findOne({ user: owner })
        .select(showPhone ? 'firstName phone' : 'firstName')
        .lean();

    return {
        accountType: 'private',
        displayName: profile?.firstName || 'Private Seller',
        phone: showPhone ? normalizeProfilePhone(profile?.phone) : ''
    };
}

export async function createListing(req, res) {
    const attemptedPublicIds = [];
    let listingSaved = false;

    try {
        if (typeof req.body?.listing !== 'string') {
            throw new InvalidListingError('Listing details are missing.');
        }

        let rawData;

        try {
            rawData = JSON.parse(req.body.listing);
        } catch {
            throw new InvalidListingError('Listing details are not valid JSON.');
        }

        const data = validateListing(rawData);
        const files = req.files || [];

        if (files.length < 1 || files.length > 10) {
            throw new InvalidListingError('Please upload 1–10 vehicle photos.');
        }

        if (files.some((file) => !isSupportedImage(file))) {
            throw new InvalidListingError('One or more photos are not valid JPEG, PNG or WebP files.');
        }

        const user = await User.findById(req.auth.userId).select('accountType');

        if (!user) {
            return res.status(401).json({ message: 'User account no longer exists.' });
        }

        if (user.accountType !== 'private' && user.accountType !== 'business') {
            return res.status(403).json({ message: 'Your account cannot publish listings.' });
        }

        data.showPhone = await resolveListingPhoneVisibility(user, data.showPhone);

        const listingId = new mongoose.Types.ObjectId();
        const photos = [];

        for (const file of files) {
            // Register each ID before uploading: it can be deleted even if the upload response is lost.
            const publicId = `automarket/listings/${listingId}/${randomUUID()}`;
            attemptedPublicIds.push(publicId);
            photos.push(await uploadListingImage(file, publicId));
        }

        const listing = await Listing.create({
            _id: listingId,
            owner: user._id,
            status: 'active',
            ...data,
            photos
        });

        listingSaved = true;

        return res.status(201).json({
            message: 'Listing published successfully.',
            listing: {
                id: listing._id.toString(),
                status: listing.status,
                createdAt: listing.createdAt
            }
        });
    } catch (error) {
        if (!listingSaved && attemptedPublicIds.length > 0) {
            await deleteListingImages(attemptedPublicIds).catch((cleanupError) => {
                console.error('Listing photo cleanup failed:', cleanupError);
            });
        }

        if (error instanceof InvalidListingError || error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }

        if (error.status === 409) {
            return res.status(409).json({ message: error.message });
        }

        console.error('Publish listing failed:', error);

        return res.status(500).json({ message: 'Could not publish this listing. Please try again.' });
    }
}

export async function getListings(req, res) {
    try {
        const { filter, sort, page } = parseListingSearch(req.query);
        const pageSize = 20;

        const [listings, total] = await Promise.all([
            Listing.find(filter)
                .sort(sort)
                .skip((page - 1) * pageSize)
                .limit(pageSize)
                .lean(),
            Listing.countDocuments(filter)
        ]);

        return res.json({
            listings: listings.map(cleanPublicListing),
            page,
            total,
            totalPages: Math.ceil(total / pageSize)
        });
    } catch (error) {
        if (error instanceof InvalidListingSearchError) {
            return res.status(400).json({ message: error.message });
        }

        console.error('Load public listings failed:', error);
        return res.status(500).json({ message: 'Could not load listings.' });
    }
}

export async function getListingOptions(req, res) {
    try {
        const brand = parseOptionsBrand(req.query);
        const active = { status: 'active' };

        const [brands, models, fuels, transmissions] = await Promise.all([
            Listing.distinct('brand', active),
            Listing.distinct('model', brand ? { ...active, brand } : active),
            Listing.distinct('fuelType', active),
            Listing.distinct('transmission', active)
        ]);

        function cleanOptions(values) {
            return values
                .filter((value) => typeof value === 'string' && value.trim())
                .sort((a, b) => a.localeCompare(b));
        }

        return res.json({
            brands: cleanOptions(brands),
            models: cleanOptions(models),
            fuels: cleanOptions(fuels),
            transmissions: cleanOptions(transmissions)
        });
    } catch (error) {
        if (error instanceof InvalidListingSearchError) {
            return res.status(400).json({ message: error.message });
        }

        console.error('Load listing options failed:', error);
        return res.status(500).json({ message: 'Could not load listing filter options.' });
    }
}

export async function getMyListings(req, res) {
    try {
        const page = getPagination(req.query.page);
        const pageSize = 20;
        const filter = { owner: req.auth.userId };

        const [listings, total] = await Promise.all([
            Listing.find(filter)
                .select('+phone')
                .sort({ createdAt: -1 })
                .skip((page - 1) * pageSize)
                .limit(pageSize)
                .lean(),
            Listing.countDocuments(filter)
        ]);

        res.set('Cache-Control', 'no-store');

        return res.json({ listings, page, total, totalPages: Math.ceil(total / pageSize) });
    } catch (error) {
        console.error('Load my listings failed:', error);

        return res.status(500).json({ message: 'Could not load your listings.' });
    }
}

export async function getListingById(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid listing ID.' });
        }

        const listing = await Listing.findOne({
            _id: req.params.id,
            status: 'active'
        }).lean();

        if (!listing) {
            return res.status(404).json({ message: 'Listing not found.' });
        }

        const { phone, ...seller } = await getPublicSeller(listing.owner, listing.showPhone === true);

        res.set('Cache-Control', 'no-store');
        return res.json({
            listing: {
                ...cleanPublicListing(listing),
                showPhone: Boolean(phone),
                ...(phone ? { phone } : {})
            },
            seller
        });
    } catch (error) {
        console.error('Load listing failed:', error);

        return res.status(500).json({ message: 'Could not load this listing.' });
    }
}

export async function updateListingStatus(req, res) {
    try {
        const { id } = req.params;
        const { status } = req.body ?? {};

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: 'Invalid listing ID.' });
        }

        if (status !== 'active' && status !== 'sold') {
            return res.status(400).json({ message: 'Status must be active or sold.' });
        }

        const listing = await Listing.findOneAndUpdate(
            {
                _id: id,
                owner: req.auth.userId,
                status: { $in: ['active', 'sold'] }
            },
            { $set: { status } },
            { new: true, runValidators: true }
        )
            .select('_id status updatedAt')
            .lean();

        if (!listing) {
            const ownedListing = await Listing.findOne({
                _id: id,
                owner: req.auth.userId
            })
                .select('status')
                .lean();

            if (ownedListing?.status === 'draft') {
                return res.status(409).json({
                    message: 'Draft listings cannot be marked as sold or active.'
                });
            }

            return res.status(404).json({ message: 'Listing not found.' });
        }

        res.set('Cache-Control', 'no-store');

        return res.status(200).json({
            message: 'Listing status updated successfully.',
            listing: {
                id: listing._id.toString(),
                status: listing.status,
                updatedAt: listing.updatedAt
            }
        });
    } catch (error) {
        console.error('Update listing status failed:', error);

        return res.status(500).json({
            message: 'Could not update listing status. Please try again.'
        });
    }
}

export async function deleteListing(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: 'Invalid listing ID.' });
        }

        const listing = await Listing.findOneAndDelete({
            _id: id,
            owner: req.auth.userId
        })
            .select('photos')
            .lean();

        if (!listing) {
            return res.status(404).json({ message: 'Listing not found.' });
        }

        const photoIds = listing.photos.map((photo) => photo.publicId);
        let failedPublicIds = [];

        try {
            const cleanup = await deleteListingImages(photoIds);
            failedPublicIds = cleanup.failedPublicIds;
        } catch (error) {
            console.error('Listing removed, but Cloudinary cleanup failed:', error);
            failedPublicIds = photoIds;
        }

        res.set('Cache-Control', 'no-store');

        return res.status(200).json({
            message:
                failedPublicIds.length === 0
                    ? 'Listing deleted successfully.'
                    : 'Listing deleted from MongoDB, but some photos could not be removed from Cloudinary.',
            photosCleanupComplete: failedPublicIds.length === 0
        });
    } catch (error) {
        console.error('Delete listing failed:', error);

        return res.status(500).json({
            message: 'Could not delete listing. Please try again.'
        });
    }
}

export async function getMyListingById(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid listing ID.' });
        }

        const listing = await Listing.findOne({
            _id: req.params.id,
            owner: req.auth.userId
        })
            .select('+phone')
            .lean();

        if (!listing) {
            return res.status(404).json({ message: 'Listing not found.' });
        }

        res.set('Cache-Control', 'no-store');
        return res.json({ listing });
    } catch (error) {
        console.error('Load listing for editing failed:', error);
        return res.status(500).json({ message: 'Could not load this listing for editing.' });
    }
}

export async function updateListing(req, res) {
    const attemptedPublicIds = [];
    let listingSaved = false;

    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid listing ID.' });
        }

        if (typeof req.body?.listing !== 'string') {
            throw new InvalidListingError('Listing details are missing.');
        }

        let rawData;
        try {
            rawData = JSON.parse(req.body.listing);
        } catch {
            throw new InvalidListingError('Listing details are not valid JSON.');
        }

        const data = validateListing(rawData);
        const files = req.files || [];
        const photoOrder = rawData.photoOrder;

        if (!Array.isArray(photoOrder) || photoOrder.length < 1 || photoOrder.length > 10) {
            throw new InvalidListingError('A listing must contain 1–10 photos.');
        }

        if (files.some((file) => !isSupportedImage(file))) {
            throw new InvalidListingError('One or more photos are not valid JPEG, PNG or WebP files.');
        }

        if (typeof rawData.expectedUpdatedAt !== 'string') {
            throw new InvalidListingError('Listing version is required. Reload and try again.');
        }

        const expectedUpdatedAt = new Date(rawData.expectedUpdatedAt);
        if (Number.isNaN(expectedUpdatedAt.valueOf())) {
            throw new InvalidListingError('Invalid listing version.');
        }

        const listing = await Listing.findOne({
            _id: req.params.id,
            owner: req.auth.userId
        });

        if (!listing) {
            return res.status(404).json({ message: 'Listing not found.' });
        }

        if (listing.updatedAt.getTime() !== expectedUpdatedAt.getTime()) {
            return res.status(409).json({
                message: 'This listing has changed since you opened it. Reload before saving.'
            });
        }

        const user = await User.findById(req.auth.userId).select('accountType');
        if (!user) {
            return res.status(401).json({ message: 'User account no longer exists.' });
        }

        data.showPhone = await resolveListingPhoneVisibility(user, data.showPhone);

        const oldPhotos = new Map(listing.photos.map((photo) => [photo.publicId, photo]));
        const usedExisting = new Set();
        const usedNewIndices = new Set();

        for (const item of photoOrder) {
            if (!item || typeof item !== 'object' || Array.isArray(item)) {
                throw new InvalidListingError('Invalid photo order.');
            }

            if (item.type === 'existing') {
                if (
                    typeof item.publicId !== 'string' ||
                    !oldPhotos.has(item.publicId) ||
                    usedExisting.has(item.publicId)
                ) {
                    throw new InvalidListingError('Invalid existing photo.');
                }
                usedExisting.add(item.publicId);
            } else if (item.type === 'new') {
                if (
                    !Number.isInteger(item.index) ||
                    item.index < 0 ||
                    item.index >= files.length ||
                    usedNewIndices.has(item.index)
                ) {
                    throw new InvalidListingError('Invalid new photo order.');
                }
                usedNewIndices.add(item.index);
            } else {
                throw new InvalidListingError('Invalid photo type.');
            }
        }

        if (usedNewIndices.size !== files.length) {
            throw new InvalidListingError('Photo data does not match uploaded files.');
        }

        const uploadedByIndex = new Map();
        for (let index = 0; index < files.length; index++) {
            const publicId = `automarket/listings/${listing._id}/${randomUUID()}`;
            attemptedPublicIds.push(publicId);
            uploadedByIndex.set(index, await uploadListingImage(files[index], publicId));
        }

        const photos = photoOrder.map((item) =>
            item.type === 'existing'
                ? { url: oldPhotos.get(item.publicId).url, publicId: item.publicId }
                : uploadedByIndex.get(item.index)
        );

        const updatedListing = await Listing.findOneAndUpdate(
            {
                _id: listing._id,
                owner: req.auth.userId,
                updatedAt: expectedUpdatedAt
            },
            { $set: { ...data, photos } },
            { new: true, runValidators: true }
        )
            .select('_id status updatedAt')
            .lean();

        if (!updatedListing) {
            const conflict = new Error('This listing was changed or deleted. Reload before saving.');
            conflict.status = 409;
            throw conflict;
        }

        listingSaved = true;

        const removedPublicIds = listing.photos
            .map((photo) => photo.publicId)
            .filter((publicId) => !usedExisting.has(publicId));

        let photosCleanupComplete = true;
        if (removedPublicIds.length > 0) {
            try {
                const result = await deleteListingImages(removedPublicIds);
                photosCleanupComplete = result.failedPublicIds.length === 0;
            } catch (cleanupError) {
                photosCleanupComplete = false;
                console.error('Old listing photos cleanup failed:', cleanupError);
            }
        }

        res.set('Cache-Control', 'no-store');
        return res.status(200).json({
            message: photosCleanupComplete
                ? 'Listing updated successfully.'
                : 'Listing updated, but some removed images could not be cleaned up.',
            photosCleanupComplete,
            listing: {
                id: updatedListing._id.toString(),
                status: updatedListing.status,
                updatedAt: updatedListing.updatedAt
            }
        });
    } catch (error) {
        if (!listingSaved && attemptedPublicIds.length > 0) {
            await deleteListingImages(attemptedPublicIds).catch((cleanupError) => {
                console.error('New listing photo cleanup failed:', cleanupError);
            });
        }

        if (error instanceof InvalidListingError || error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }

        if (error.status === 409) {
            return res.status(409).json({ message: error.message });
        }

        console.error('Update listing failed:', error);
        return res.status(500).json({ message: 'Could not update this listing. Please try again.' });
    }
}

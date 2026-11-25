//@ts-nocheck
import mongoose from 'mongoose';

const listingPhotoSchema = new mongoose.Schema(
    {
        url: {
            type: String,
            required: true
        },
        publicId: {
            type: String,
            required: true
        }
    },
    { _id: false }
);

const listingSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        status: {
            type: String,
            enum: ['active', 'draft', 'sold'],
            default: 'active'
        },
        brand: { type: String, required: true, trim: true, maxlength: 80 },
        model: { type: String, required: true, trim: true, maxlength: 100 },
        year: { type: Number, required: true, min: 1900 },
        bodyType: { type: String, required: true, trim: true, maxlength: 80 },
        mileage: { type: Number, required: true, min: 0 },
        fuelType: { type: String, required: true, trim: true, maxlength: 80 },
        transmission: { type: String, required: true, trim: true, maxlength: 80 },
        engineDisplacement: { type: String, default: '', maxlength: 30 },
        enginePower: { type: Number, required: true, min: 1 },
        drivetrain: { type: String, required: true, trim: true, maxlength: 50 },
        exteriorColor: { type: String, default: '', maxlength: 80 },
        doors: { type: String, default: '', maxlength: 30 },
        seats: { type: String, default: '', maxlength: 30 },
        emissionStandard: { type: String, default: '', maxlength: 80 },
        condition: { type: String, required: true, trim: true, maxlength: 80 },
        accidentHistory: { type: String, required: true, trim: true, maxlength: 100 },
        serviceHistory: { type: String, default: '', maxlength: 100 },
        previousOwners: { type: String, default: '', maxlength: 60 },
        warranty: { type: String, default: '', maxlength: 100 },
        originCountry: { type: String, default: '', maxlength: 100 },
        photos: {
            type: [listingPhotoSchema],
            required: true,
            validate: {
                validator: (photos) => photos.length >= 1 && photos.length <= 10,
                message: 'A published listing needs 1–10 photos.'
            }
        },
        description: {
            type: String,
            required: true,
            trim: true,
            minlength: 50,
            maxlength: 2000
        },
        price: { type: Number, required: true, min: 1 },
        currency: {
            type: String,
            enum: ['EUR', 'USD'],
            required: true
        },
        isNegotiable: { type: Boolean, default: false },
        city: { type: String, required: true, trim: true, maxlength: 100 },
        phone: { type: String, default: '', select: false },
        showPhone: { type: Boolean, default: false }
    },
    {
        timestamps: true
    }
);

listingSchema.index({ status: 1, createdAt: -1 });
listingSchema.index({ owner: 1, createdAt: -1 });

const Listing = mongoose.model('Listing', listingSchema);

export default Listing;

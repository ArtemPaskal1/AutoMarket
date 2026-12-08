import mongoose from "mongoose";

const showroomLocationSchema = new mongoose.Schema({
    lat: { type: Number, required: true, min: -90, max: 90 },
    lng: { type: Number, required: true, min: -180, max: 180 }
}, { _id: false });

const businessProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },

    companyName: {
        type: String,
        required: true,
        trim: true
    },

    registrationNumber: {
        type: String,
        required: true,
        trim: true
    },

    legalAddress: {
        country: {
            type: String,
            required: true,
            trim: true
        },

        city: {
            type: String,
            required: true,
            trim: true
        },

        street: {
            type: String,
            required: true,
            trim: true
        }
    },

    showroomAddress: {
        country: String,
        city: String,
        street: String
    },

    showroomLocation: {
        type: showroomLocationSchema,
        default: null
    },

    showPublicAddress: {
        type: Boolean,
        default: false
    },

    contactPhone: {
        type: String,
        trim: true,
        default: null
    },

    verificationStatus: {
        type: String,
        enum: ["pending", "verified", "rejected"],
        default: "pending"
    }
}, {
    timestamps: true,
    optimisticConcurrency: ["showroomAddress", "showPublicAddress", "showroomLocation"]
});

const BusinessProfile = mongoose.model("BusinessProfile", businessProfileSchema);

export default BusinessProfile;

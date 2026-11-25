import mongoose from "mongoose";

const privateProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },

    firstName: {
        type: String,
        required: true,
        trim: true
    },

    lastName: {
        type: String,
        required: true,
        trim: true
    },

    phone: {
        type: String,
        trim: true,
        default: null
    },

    location: {
        country: {
            type: String,
            trim: true,
            default: null
        },

        region: {
            type: String,
            trim: true,
            default: null
        },

        city: {
            type: String,
            trim: true,
            default: null
        },

        visibility: {
            type: String,
            enum: ["hidden", "region", "city"],
            default: "hidden"
        }
    }
}, {
    timestamps: true
});

const PrivateProfile = mongoose.model("PrivateProfile", privateProfileSchema);

export default PrivateProfile;

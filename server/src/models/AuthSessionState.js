import mongoose from "mongoose";

const authSessionStateSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
        index: true
    },
    version: {
        type: Number,
        required: true,
        default: 0,
        min: 0
    }
}, { versionKey: false });

// Each JWT contains "sv". Incrementing version revokes previous JWTs.
export default mongoose.models.AuthSessionState ||
    mongoose.model("AuthSessionState", authSessionStateSchema);

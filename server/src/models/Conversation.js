import mongoose from 'mongoose';

export const listingSnapshotSchema = new mongoose.Schema(
    {
        brand: String,
        model: String,
        year: Number,
        price: Number,
        currency: String,
        photoUrl: String
    },
    { _id: false }
);

const conversationSchema = new mongoose.Schema(
    {
        pairKey: { type: String, required: true, unique: true },
        participants: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
            validate: {
                validator: (ids) => ids.length === 2 && ids[0].toString() !== ids[1].toString(),
                message: 'A conversation needs two different participants.'
            },
            required: true
        },
        lastSequence: { type: Number, default: 0 },
        lastMessageAt: { type: Date, default: null },
        lastMessage: {
            type: new mongoose.Schema(
                {
                    messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
                    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
                    text: String,
                    createdAt: Date,
                    listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', default: null },
                    listingSnapshot: { type: listingSnapshotSchema, default: null }
                },
                { _id: false }
            ),
            default: null
        }
    },
    { timestamps: true }
);

conversationSchema.index({ participants: 1, lastMessageAt: -1, _id: -1 });

export default mongoose.model('Conversation', conversationSchema);

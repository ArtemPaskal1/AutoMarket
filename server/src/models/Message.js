import mongoose from 'mongoose';
import { listingSnapshotSchema } from './Conversation.js';

const messageSchema = new mongoose.Schema(
    {
        conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
        sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        sequence: { type: Number, required: true, min: 1 },
        clientMessageId: { type: String, required: true },
        text: { type: String, required: true, maxlength: 2000 },
        listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', default: null },
        listingSnapshot: { type: listingSnapshotSchema, default: null },
        readAt: { type: Date, default: null }
    },
    { timestamps: true }
);

messageSchema.index({ conversation: 1, sequence: 1 }, { unique: true });
messageSchema.index({ sender: 1, clientMessageId: 1 }, { unique: true });
messageSchema.index({ recipient: 1, readAt: 1, conversation: 1, sequence: 1 });

export default mongoose.model('Message', messageSchema);

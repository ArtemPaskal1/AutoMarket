import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import PrivateProfile from '../models/PrivateProfile.js';
import BusinessProfile from '../models/BusinessProfile.js';
import Listing from '../models/Listing.js';

export class MessagingError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export function validId(value) {
    return typeof value === 'string' && /^[a-f0-9]{24}$/i.test(value);
}

export function requireId(value, label) {
    if (!validId(value)) {
        throw new MessagingError(400, `Invalid ${label}.`);
    }
    return value.toLowerCase();
}

export function makePairKey(firstId, secondId) {
    return [firstId.toString(), secondId.toString()].sort().join(':');
}

export function makeSnapshot(listing) {
    return {
        brand: listing.brand,
        model: listing.model,
        year: listing.year,
        price: listing.price,
        currency: listing.currency,
        photoUrl: listing.photos?.[0]?.url || null
    };
}

export async function publicUsers(ids) {
    const uniqueIds = [...new Set(ids.map((id) => id.toString()))];
    const [users, privateProfiles, businessProfiles] = await Promise.all([
        User.find({ _id: { $in: uniqueIds } })
            .select('_id accountType')
            .lean(),
        PrivateProfile.find({ user: { $in: uniqueIds } })
            .select('user firstName lastName')
            .lean(),
        BusinessProfile.find({ user: { $in: uniqueIds } })
            .select('user companyName')
            .lean()
    ]);
    const result = new Map();

    for (const id of uniqueIds) {
        const user = users.find((item) => item._id.toString() === id);
        const profile = (user?.accountType === 'business' ? businessProfiles : privateProfiles).find(
            (item) => item.user.toString() === id
        );
        const name =
            user?.accountType === 'business'
                ? profile?.companyName
                : [profile?.firstName, profile?.lastName].filter(Boolean).join(' ');

        result.set(id, {
            id,
            displayName: user ? name || 'User' : 'Deleted user',
            accountType: user?.accountType || null,
            isDeleted: !user
        });
    }

    return result;
}

export async function activeListingIds(records) {
    const ids = [...new Set(records.filter((record) => record.listingId).map((record) => record.listingId.toString()))];
    if (ids.length === 0) return new Set();
    const listings = await Listing.find({ _id: { $in: ids }, status: 'active' })
        .select('_id')
        .lean();
    return new Set(listings.map((listing) => listing._id.toString()));
}

export function publicListing(record, activeIds) {
    if (!record.listingId || !record.listingSnapshot) return null;
    const id = record.listingId.toString();
    const isAvailable = activeIds.has(id);
    return {
        id,
        ...record.listingSnapshot,
        isAvailable,
        url: isAvailable ? `/listings/${id}` : null
    };
}

export function publicMessage(message, activeIds) {
    return {
        id: message._id.toString(),
        conversationId: message.conversation.toString(),
        senderId: message.sender.toString(),
        sequence: message.sequence,
        clientMessageId: message.clientMessageId,
        text: message.text,
        createdAt: message.createdAt,
        listing: publicListing(message, activeIds)
    };
}

export function validateMessage(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw new MessagingError(400, 'Invalid message data.');
    }
    if (typeof body.text !== 'string' || !body.text.trim() || body.text.trim().length > 2000) {
        throw new MessagingError(400, 'Enter a message between 1 and 2000 characters.');
    }
    if (
        typeof body.clientMessageId !== 'string' ||
        !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(body.clientMessageId)
    ) {
        throw new MessagingError(400, 'A valid clientMessageId is required.');
    }
    return {
        text: body.text.trim(),
        clientMessageId: body.clientMessageId.toLowerCase(),
        listingId: body.listingId == null ? null : requireId(body.listingId, 'listing ID')
    };
}

export async function findConversation(id, userId) {
    const conversation = await Conversation.findOne({
        _id: requireId(id, 'conversation ID'),
        participants: userId
    }).lean();
    if (!conversation) throw new MessagingError(404, 'Conversation not found.');
    return conversation;
}

export async function sendMessage({ senderId, recipientId, conversationId, body }) {
    const input = validateMessage(body);
    if (conversationId) conversationId = requireId(conversationId, 'conversation ID');
    if (!conversationId) {
        recipientId = requireId(recipientId, 'recipient ID');
        if (recipientId === senderId.toString()) throw new MessagingError(400, 'You cannot message yourself.');
    }

    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            return await mongoose.connection.transaction(async (session) => {
                const previous = await Message.findOne({ sender: senderId, clientMessageId: input.clientMessageId })
                    .session(session)
                    .lean();

                if (previous) {
                    const sameTarget = conversationId
                        ? previous.conversation.toString() === conversationId
                        : previous.recipient.toString() === recipientId;
                    if (
                        !sameTarget ||
                        previous.text !== input.text ||
                        (previous.listingId?.toString() || null) !== input.listingId
                    ) {
                        throw new MessagingError(409, 'This clientMessageId was already used for another message.');
                    }
                    return { message: previous, replayed: true };
                }

                let conversation;
                if (conversationId) {
                    conversation = await Conversation.findOne({ _id: conversationId, participants: senderId }).session(
                        session
                    );
                    if (!conversation) throw new MessagingError(404, 'Conversation not found.');
                    recipientId = conversation.participants
                        .find((id) => id.toString() !== senderId.toString())
                        .toString();
                }

                const recipient = await User.findById(recipientId).select('_id').session(session);
                if (!recipient) throw new MessagingError(404, 'This user is no longer available.');

                let snapshot = null;
                if (input.listingId) {
                    const listing = await Listing.findOne({ _id: input.listingId, status: 'active' })
                        .select('_id owner brand model year price currency photos.url')
                        .session(session)
                        .lean();
                    if (!listing)
                        throw new MessagingError(
                            404,
                            'This listing is no longer available. Remove it to send your message.'
                        );
                    if (![senderId.toString(), recipientId].includes(listing.owner.toString())) {
                        throw new MessagingError(
                            400,
                            'The attached listing must belong to a participant in this conversation.'
                        );
                    }
                    snapshot = makeSnapshot(listing);
                }

                if (!conversation) {
                    const pairKey = makePairKey(senderId, recipientId);
                    conversation = await Conversation.findOne({ pairKey }).session(session);
                    if (!conversation) {
                        conversation = new Conversation({
                            pairKey,
                            participants: [senderId.toString(), recipientId].sort()
                        });
                        await conversation.save({ session });
                    }
                }

                const updated = await Conversation.findOneAndUpdate(
                    { _id: conversation._id, participants: senderId },
                    { $inc: { lastSequence: 1 } },
                    { new: true, session }
                );
                const message = new Message({
                    conversation: conversation._id,
                    sender: senderId,
                    recipient: recipientId,
                    sequence: updated.lastSequence,
                    ...input,
                    listingSnapshot: snapshot
                });
                await message.save({ session });
                await Conversation.updateOne(
                    { _id: conversation._id },
                    {
                        $set: {
                            lastMessageAt: message.createdAt,
                            lastMessage: {
                                messageId: message._id,
                                sender: message.sender,
                                text: message.text.slice(0, 160),
                                createdAt: message.createdAt,
                                listingId: message.listingId,
                                listingSnapshot: snapshot
                            }
                        }
                    },
                    { session }
                );

                return { message: message.toObject(), replayed: false };
            });
        } catch (error) {
            if (error.code === 11000 && attempt < 2) continue;
            throw error;
        }
    }
}

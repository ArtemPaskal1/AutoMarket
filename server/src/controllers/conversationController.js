import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Listing from '../models/Listing.js';
import {
    MessagingError,
    requireId,
    makePairKey,
    makeSnapshot,
    publicUsers,
    activeListingIds,
    publicListing,
    publicMessage,
    findConversation,
    sendMessage
} from '../services/messagingService.js';

function handleError(res, error) {
    if (error instanceof MessagingError) {
        return res.status(error.status).json({ message: error.message });
    }
    console.error('Messaging request failed:', error.message);
    return res.status(500).json({ message: 'Could not complete this request. Please try again.' });
}

function numberParameter(raw, name, defaultValue, minimum, maximum) {
    if (raw === undefined) return defaultValue;
    if (typeof raw !== 'string' || !/^\d{1,16}$/.test(raw)) {
        throw new MessagingError(400, `Invalid ${name}.`);
    }
    const value = Number(raw);
    if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
        throw new MessagingError(400, `Invalid ${name}.`);
    }
    return value;
}

function otherParticipant(conversation, userId) {
    return conversation.participants.find((id) => id.toString() !== userId.toString()).toString();
}

function conversationData(conversation, otherUser, unreadCount, activeIds) {
    const last = conversation.lastMessage;
    return {
        id: conversation._id.toString(),
        otherUser,
        canSend: !otherUser.isDeleted,
        unreadCount,
        lastMessageAt: conversation.lastMessageAt,
        lastMessage: last
            ? {
                  id: last.messageId.toString(),
                  senderId: last.sender.toString(),
                  text: last.text,
                  createdAt: last.createdAt,
                  listing: publicListing(last, activeIds)
              }
            : null
    };
}

export async function getConversationContext(req, res) {
    try {
        const listingId = requireId(req.params.listingId, 'listing ID');
        const listing = await Listing.findOne({ _id: listingId, status: 'active' })
            .select('_id owner brand model year price currency photos.url')
            .lean();
        if (!listing) throw new MessagingError(404, 'This listing is no longer available.');
        const recipientId = listing.owner.toString();
        if (recipientId === req.auth.userId) throw new MessagingError(400, 'You cannot message yourself.');
        const users = await publicUsers([recipientId]);
        const recipient = users.get(recipientId);
        if (recipient.isDeleted) throw new MessagingError(404, 'This user is no longer available.');
        const conversation = await Conversation.findOne({ pairKey: makePairKey(req.auth.userId, recipientId) })
            .select('_id')
            .lean();

        return res.json({
            conversationId: conversation?._id.toString() || null,
            recipient,
            listing: publicListing({ listingId, listingSnapshot: makeSnapshot(listing) }, new Set([listingId]))
        });
    } catch (error) {
        return handleError(res, error);
    }
}

export async function getConversations(req, res) {
    try {
        const page = numberParameter(req.query.page, 'page', 1, 1, 10000);
        const limit = 30;
        const userId = new mongoose.Types.ObjectId(req.auth.userId);
        const filter = { participants: userId, lastMessage: { $ne: null } };
        const [conversations, total, totalUnreadCount] = await Promise.all([
            Conversation.find(filter)
                .sort({ lastMessageAt: -1, _id: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Conversation.countDocuments(filter),
            Message.countDocuments({ recipient: userId, readAt: null })
        ]);
        const ids = conversations.map((conversation) => conversation._id);
        const [users, activeIds, counts] = await Promise.all([
            publicUsers(conversations.map((conversation) => otherParticipant(conversation, userId))),
            activeListingIds(conversations.map((conversation) => conversation.lastMessage)),
            Message.aggregate([
                { $match: { conversation: { $in: ids }, recipient: userId, readAt: null } },
                { $group: { _id: '$conversation', count: { $sum: 1 } } }
            ])
        ]);
        const unreadCounts = new Map(counts.map((item) => [item._id.toString(), item.count]));

        return res.json({
            conversations: conversations.map((conversation) =>
                conversationData(
                    conversation,
                    users.get(otherParticipant(conversation, userId)),
                    unreadCounts.get(conversation._id.toString()) || 0,
                    activeIds
                )
            ),
            page,
            total,
            totalPages: Math.ceil(total / limit),
            totalUnreadCount
        });
    } catch (error) {
        return handleError(res, error);
    }
}

export async function getUnreadCount(req, res) {
    try {
        const totalUnreadCount = await Message.countDocuments({ recipient: req.auth.userId, readAt: null });
        return res.json({ totalUnreadCount });
    } catch (error) {
        return handleError(res, error);
    }
}

export async function getMessages(req, res) {
    try {
        if (req.query.before !== undefined && req.query.after !== undefined) {
            throw new MessagingError(400, 'Use either before or after, not both.');
        }
        const before = numberParameter(req.query.before, 'before cursor', null, 1, Number.MAX_SAFE_INTEGER);
        const after = numberParameter(req.query.after, 'after cursor', null, 0, Number.MAX_SAFE_INTEGER);
        const conversation = await findConversation(req.params.id, req.auth.userId);
        const filter = { conversation: conversation._id };
        if (before !== null) filter.sequence = { $lt: before };
        if (after !== null) filter.sequence = { $gt: after };
        const records = await Message.find(filter)
            .sort({ sequence: after === null ? -1 : 1 })
            .limit(51)
            .lean();
        const hasMore = records.length > 50;
        const messages = records.slice(0, 50);
        if (after === null) messages.reverse();

        const otherId = otherParticipant(conversation, req.auth.userId);
        const [users, activeIds, unreadCount] = await Promise.all([
            publicUsers([otherId]),
            activeListingIds([...messages, ...(conversation.lastMessage ? [conversation.lastMessage] : [])]),
            Message.countDocuments({ conversation: conversation._id, recipient: req.auth.userId, readAt: null })
        ]);

        return res.json({
            conversation: conversationData(conversation, users.get(otherId), unreadCount, activeIds),
            messages: messages.map((message) => publicMessage(message, activeIds)),
            hasMore,
            nextBefore: messages[0]?.sequence ?? before,
            nextAfter: messages[messages.length - 1]?.sequence ?? after ?? 0
        });
    } catch (error) {
        return handleError(res, error);
    }
}

async function saveMessage(req, res, conversationId) {
    try {
        const result = await sendMessage({
            senderId: req.auth.userId,
            recipientId: req.body?.recipientId,
            conversationId,
            body: req.body
        });
        const activeIds = await activeListingIds([result.message]);
        return res.status(result.replayed ? 200 : 201).json({
            conversationId: result.message.conversation.toString(),
            message: publicMessage(result.message, activeIds),
            replayed: result.replayed
        });
    } catch (error) {
        return handleError(res, error);
    }
}

export async function createConversation(req, res) {
    return saveMessage(req, res, null);
}

export async function postMessage(req, res) {
    return saveMessage(req, res, req.params.id);
}

export async function markConversationRead(req, res) {
    try {
        const conversation = await findConversation(req.params.id, req.auth.userId);
        const messageId = requireId(req.body?.throughMessageId, 'message ID');
        const throughMessage = await Message.findOne({ _id: messageId, conversation: conversation._id })
            .select('sequence')
            .lean();
        if (!throughMessage) throw new MessagingError(404, 'Message not found in this conversation.');

        await Message.updateMany(
            {
                conversation: conversation._id,
                recipient: req.auth.userId,
                readAt: null,
                sequence: { $lte: throughMessage.sequence }
            },
            { $set: { readAt: new Date() } }
        );

        const [unreadCount, totalUnreadCount] = await Promise.all([
            Message.countDocuments({ conversation: conversation._id, recipient: req.auth.userId, readAt: null }),
            Message.countDocuments({ recipient: req.auth.userId, readAt: null })
        ]);
        return res.json({ conversationId: conversation._id.toString(), unreadCount, totalUnreadCount });
    } catch (error) {
        return handleError(res, error);
    }
}

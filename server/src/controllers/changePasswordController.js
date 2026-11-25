//@ts-nocheck
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

import User from '../models/User.js';
import AuthSessionState from '../models/AuthSessionState.js';
import PasswordResetToken from '../models/PasswordResetToken.js';
import { isMailerConfigured, sendPasswordChangedEmail } from '../services/passwordResetMailer.js';

export async function changePassword(req, res) {
    res.set('Cache-Control', 'no-store');

    try {
        const { currentPassword, newPassword } = req.body ?? {};

        if (
            typeof currentPassword !== 'string' ||
            !currentPassword ||
            Buffer.byteLength(currentPassword, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Please enter your current password.'
            });
        }

        if (
            typeof newPassword !== 'string' ||
            Buffer.byteLength(newPassword, 'utf8') < 8 ||
            Buffer.byteLength(newPassword, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'New password must be between 8 and 72 UTF-8 bytes.'
            });
        }

        const user = await User.findById(req.auth.userId).select('+passwordHash');

        if (!user) {
            return res.status(401).json({
                message: 'User no longer exists. Please sign in again.'
            });
        }

        const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);

        if (!isPasswordValid) {
            return res.status(400).json({
                message: 'Current password is incorrect.'
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: 'New password must be different from your current password.'
            });
        }

        const passwordHash = await bcrypt.hash(newPassword, 12);

        await mongoose.connection.transaction(async (session) => {
            const updated = await User.updateOne(
                { _id: user._id, passwordHash: user.passwordHash },
                { $set: { passwordHash } },
                { session }
            );

            if (updated.matchedCount !== 1) {
                const error = new Error('Your account changed. Please sign in again and retry.');
                error.code = 'PASSWORD_CHANGED';
                throw error;
            }

            await AuthSessionState.findOneAndUpdate(
                { user: user._id },
                { $inc: { version: 1 } },
                { session, upsert: true, setDefaultsOnInsert: false }
            );

            await PasswordResetToken.deleteMany({ user: user._id }, { session });
        });

        res.clearCookie('authToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/'
        });

        if (isMailerConfigured()) {
            try {
                await sendPasswordChangedEmail({ to: user.email });
            } catch (error) {
                console.error('Password-change notification failed:', error.message);
            }
        }

        return res.status(200).json({
            message: 'Password changed successfully. Please sign in again.'
        });
    } catch (error) {
        if (error.code === 'PASSWORD_CHANGED') {
            return res.status(409).json({
                message: error.message
            });
        }

        console.error('Change password failed:', error.message);

        return res.status(500).json({
            message: 'Failed to change password. Please try again later.'
        });
    }
}

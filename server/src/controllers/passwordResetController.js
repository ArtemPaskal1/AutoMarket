//@ts-nocheck
import mongoose from "mongoose";
import bcrypt from "bcrypt";

import User from "../models/User.js";
import PasswordResetToken from "../models/PasswordResetToken.js";
import AuthSessionState from "../models/AuthSessionState.js";
import { createResetToken, hashResetToken } from "../utils/resetToken.js";
import {
    isMailerConfigured,
    sendPasswordResetEmail,
    sendPasswordChangedEmail
} from "../services/passwordResetMailer.js";

const RESET_EXPIRES_MS = 15 * 60 * 1000;
const REQUEST_COOLDOWN_MS = 2 * 60 * 1000;
const GENERIC_MESSAGE = "If an account exists with this email address, you'll receive a password reset link shortly.";
const INVALID_LINK_MESSAGE = "Invalid or expired reset link. Please request a new one.";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function noStore(res) {
    res.set("Cache-Control", "no-store");
}

export async function forgotPassword(req, res) {
    noStore(res);

    const { email } = req.body ?? {};
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail || normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail)) {
        return res.status(400).json({ message: "Please enter a valid email address." });
    }

    // Do not silently claim an email was sent when SMTP is not configured.
    if (!isMailerConfigured()) {
        console.error("Password recovery unavailable: SMTP is not configured");
        return res.status(503).json({ message: "Password recovery is temporarily unavailable." });
    }

    try {
        const user = await User.findOne({ email: normalizedEmail }).select("_id email").lean();

        // Identical HTTP status and message, whether an account exists or not.
        if (!user) {
            return res.status(200).json({ message: GENERIC_MESSAGE });
        }

        const now = Date.now();
        const recentlyIssued = await PasswordResetToken.exists({
            user: user._id,
            issuedAt: { $gt: new Date(now - REQUEST_COOLDOWN_MS) },
            expiresAt: { $gt: new Date(now) }
        });

        // Per-account cooldown in addition to the per-IP route limiter.
        if (recentlyIssued) {
            return res.status(200).json({ message: GENERIC_MESSAGE });
        }

        const { token, tokenHash } = createResetToken();
        const issuedAt = new Date(now);
        const expiresAt = new Date(now + RESET_EXPIRES_MS);

        // One active token per account. A fresh request replaces the previous token.
        await PasswordResetToken.findOneAndUpdate(
            { user: user._id },
            { $set: { tokenHash, issuedAt, expiresAt } },
            { upsert: true, new: true, runValidators: true }
        );

        try {
            await sendPasswordResetEmail({ to: user.email, token });
        } catch (mailError) {
            // Delete only this token, not a newer token issued concurrently.
            await PasswordResetToken.deleteOne({ user: user._id, tokenHash }).catch(() => {});
            console.error("Password reset email delivery failed:", mailError.message);
        }

        return res.status(200).json({ message: GENERIC_MESSAGE });
    } catch (error) {
        console.error("Forgot-password operation failed:", error.message);
        return res.status(500).json({ message: "Unable to process the request. Please try again later." });
    }
}

export async function resetPassword(req, res) {
    noStore(res);

    const { token, password } = req.body ?? {};

    // 32 random bytes represented as exactly 64 hexadecimal characters.
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
        return res.status(400).json({ code: "INVALID_RESET_TOKEN", message: INVALID_LINK_MESSAGE });
    }

    if (typeof password !== "string" ||
        Buffer.byteLength(password, "utf8") < 8 ||
        Buffer.byteLength(password, "utf8") > 72) {
        return res.status(400).json({
            code: "INVALID_PASSWORD",
            message: "Password must be between 8 and 72 UTF-8 bytes."
        });
    }

    const tokenHash = hashResetToken(token);

    try {
        // Fail before running bcrypt when the token is already invalid.
        const exists = await PasswordResetToken.exists({
            tokenHash,
            expiresAt: { $gt: new Date() }
        });

        if (!exists) {
            return res.status(400).json({ code: "INVALID_RESET_TOKEN", message: INVALID_LINK_MESSAGE });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        let userEmail = null;

        // Atomic: consume one-time token, update password and revoke old JWTs.
        await mongoose.connection.transaction(async (session) => {
            const record = await PasswordResetToken.findOneAndDelete({
                tokenHash,
                expiresAt: { $gt: new Date() }
            }).session(session);

            if (!record) {
                const invalid = new Error("Invalid or expired reset link");
                invalid.code = "INVALID_RESET_TOKEN";
                throw invalid;
            }

            const updated = await User.updateOne(
                { _id: record.user },
                { $set: { passwordHash } },
                { session }
            );

            if (updated.matchedCount !== 1) {
                const invalid = new Error("User no longer exists");
                invalid.code = "INVALID_RESET_TOKEN";
                throw invalid;
            }

            await AuthSessionState.findOneAndUpdate(
                { user: record.user },
                { $inc: { version: 1 } },
                { session, upsert: true, setDefaultsOnInsert: false }
            );

            const changedUser = await User.findById(record.user)
                .select("email")
                .session(session)
                .lean();

            userEmail = changedUser?.email ?? null;
        });

        // Notification failure does not roll back a successfully changed password.
        if (userEmail) {
            try {
                await sendPasswordChangedEmail({ to: userEmail });
            } catch (mailError) {
                console.error("Password-change notification failed:", mailError.message);
            }
        }

        return res.status(200).json({ message: "Password updated successfully." });
    } catch (error) {
        if (error.code === "INVALID_RESET_TOKEN") {
            return res.status(400).json({ code: "INVALID_RESET_TOKEN", message: INVALID_LINK_MESSAGE });
        }

        console.error("Reset-password operation failed:", error.message);
        return res.status(500).json({ message: "Unable to reset password. Please try again later." });
    }
}

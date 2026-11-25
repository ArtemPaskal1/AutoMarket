//@ts-nocheck
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import AuthSessionState from "../models/AuthSessionState.js";

export async function requireAuth(req, res, next) {
    const token = req.cookies?.authToken;

    if (!token) {
        return res.status(401).json({ message: "Authentication required" });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"],
            issuer: "automarket-api",
            audience: "automarket-web"
        });
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired authentication token" });
    }

    if (typeof decoded === "string" ||
        typeof decoded.sub !== "string" ||
        !mongoose.isValidObjectId(decoded.sub)) {
        return res.status(401).json({ message: "Invalid authentication token" });
    }

    // Legacy cookies issued before this change have no "sv": treat them as 0.
    const tokenVersion = decoded.sv === undefined ? 0 : decoded.sv;
    if (!Number.isSafeInteger(tokenVersion) || tokenVersion < 0) {
        return res.status(401).json({ message: "Invalid authentication token" });
    }

    try {
        const sessionState = await AuthSessionState.findOne({ user: decoded.sub })
            .select("version")
            .lean();
        const currentVersion = sessionState?.version ?? 0;

        if (tokenVersion !== currentVersion) {
            return res.status(401).json({ message: "Session revoked. Please sign in again." });
        }

        req.auth = { userId: decoded.sub };
        return next();
    } catch (error) {
        console.error("Session verification failed:", error.message);
        return res.status(503).json({ message: "Authentication is temporarily unavailable" });
    }
}

import { randomBytes, createHash } from "node:crypto";

export function hashResetToken(rawToken) {
    return createHash("sha256").update(rawToken, "utf8").digest("hex");
}

export function createResetToken() {
    const token = randomBytes(32).toString("hex");
    return {
        token,
        tokenHash: hashResetToken(token)
    };
}

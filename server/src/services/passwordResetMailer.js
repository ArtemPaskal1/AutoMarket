import nodemailer from "nodemailer";

let transporter;

export function isMailerConfigured() {
    return Boolean(
        process.env.SMTP_HOST &&
        process.env.SMTP_PORT &&
        process.env.SMTP_USER &&
        process.env.SMTP_PASSWORD &&
        process.env.SMTP_FROM
    );
}

function getTransporter() {
    if (!isMailerConfigured()) {
        throw new Error("SMTP credentials are not configured");
    }

    if (!transporter) {
        const port = Number(process.env.SMTP_PORT);
        if (!Number.isInteger(port) || port < 1 || port > 65535) {
            throw new Error("Invalid SMTP_PORT");
        }

        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port,
            secure: port === 465,
            requireTLS: port !== 465,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD
            },
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 15000
        });
    }

    return transporter;
}

function getClientOrigin() {
    const origin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
    const parsed = new URL(origin);

    if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error("Invalid CLIENT_ORIGIN protocol");
    }
    if (process.env.NODE_ENV === "production" && parsed.protocol !== "https:") {
        throw new Error("CLIENT_ORIGIN must use HTTPS in production");
    }

    return parsed.origin;
}

export function makePasswordResetUrl(token) {
    const url = new URL("/reset-password", getClientOrigin());
    url.searchParams.set("token", token);
    return url.toString();
}

export async function sendPasswordResetEmail({ to, token }) {
    const resetUrl = makePasswordResetUrl(token);

    return getTransporter().sendMail({
        from: process.env.SMTP_FROM,
        to,
        subject: "AutoMarket — Reset your password",
        text: [
            "You requested a password reset for your AutoMarket account.",
            "",
            `Open this link to set a new password (valid for 15 minutes): ${resetUrl}`,
            "",
            "If you did not request this, you can ignore this email."
        ].join("\n"),
        html: `
            <h2>Reset your AutoMarket password</h2>
            <p>We received a request to reset your password.</p>
            <p><a href="${resetUrl}">Set a new password</a></p>
            <p>This link expires in 15 minutes and can be used once.</p>
            <p>If you did not request a reset, ignore this email.</p>
        `
    });
}

export async function sendPasswordChangedEmail({ to }) {
    return getTransporter().sendMail({
        from: process.env.SMTP_FROM,
        to,
        subject: "AutoMarket — Password changed",
        text: "Your AutoMarket account password has been changed. If this wasn't you, contact support immediately.",
        html: "<p>Your AutoMarket account password has been changed.</p><p>If this wasn't you, contact support immediately.</p>"
    });
}

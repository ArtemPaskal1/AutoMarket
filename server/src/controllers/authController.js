import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import PrivateProfile from "../models/PrivateProfile.js";
import BusinessProfile from "../models/BusinessProfile.js";
import { readShowroomSettings } from "../utils/showroomSettings.js";
import AuthSessionState from "../models/AuthSessionState.js";

const AUTH_COOKIE_NAME = "authToken";
const AUTH_DURATION_DEFAULT_MS = 24 * 60 * 60 * 1000;
const AUTH_DURATION_REMEMBER_MS = 30 * 24 * 60 * 60 * 1000;

const authCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
};

const isObject = (value) => {
    return value !== null && typeof value === "object" && !Array.isArray(value);
};

const isValidText = (value, maxLength = 100) => {
    return (
        typeof value === "string" &&
        value.trim().length > 0 &&
        value.trim().length <= maxLength
    );
};

export async function register(req, res) {
    try {
        if (!isObject(req.body)) {
            return res.status(400).json({
                message: "Invalid request body"
            });
        }

        const { email, password, accountType } = req.body;

        const normalizedEmail = typeof email === "string"
            ? email.trim().toLowerCase()
            : "";

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            normalizedEmail.length > 254 ||
            !emailPattern.test(normalizedEmail)
        ) {
            return res.status(400).json({
                message: "Please provide a valid email address"
            });
        }

        if (
            typeof password !== "string" ||
            Buffer.byteLength(password, "utf8") < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Password must be between 8 and 72 UTF-8 bytes"
            });
        }

        if (!["private", "business"].includes(accountType)) {
            return res.status(400).json({
                message: "Invalid account type"
            });
        }

        const phone = accountType === "private" ? req.body.phone : req.body.contactPhone;
        const normalizedPhone = typeof phone === "string" && phone.length <= 40
            ? phone.replace(/[\s()-]/g, "")
            : "";

        if (!/^\+?\d{7,15}$/.test(normalizedPhone)) {
            return res.status(400).json({
                message: "Please enter a valid phone number with 7 to 15 digits"
            });
        }

        let profileData;

        if (accountType === "private") {
            const { firstName, lastName } = req.body;

            if (
                !isValidText(firstName, 80) ||
                !isValidText(lastName, 80)
            ) {
                return res.status(400).json({
                    message: "First name and last name are required"
                });
            }

            profileData = {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                phone: normalizedPhone
            };
        }

        if (accountType === "business") {
            const {
                companyName,
                registrationNumber,
                legalAddress
            } = req.body;

            if (
                !isValidText(companyName, 150) ||
                !isValidText(registrationNumber, 50) ||
                !isObject(legalAddress) ||
                !isValidText(legalAddress.country, 100) ||
                !isValidText(legalAddress.city, 100) ||
                !isValidText(legalAddress.street, 200)
            ) {
                return res.status(400).json({
                    message: "Invalid company registration information"
                });
            }

            const showroomSettings = readShowroomSettings(req.body);
            if (showroomSettings.error) {
                return res.status(400).json({ message: showroomSettings.error });
            }

            profileData = {
                ...showroomSettings,
                companyName: companyName.trim(),
                registrationNumber: registrationNumber.trim(),
                contactPhone: normalizedPhone,
                legalAddress: {
                    country: legalAddress.country.trim(),
                    city: legalAddress.city.trim(),
                    street: legalAddress.street.trim()
                }
            };
        }

        const existingUser = await User.exists({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists"
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        let createdUser;

        await mongoose.connection.transaction(async (session) => {
            createdUser = new User({
                email: normalizedEmail,
                passwordHash,
                accountType
            });

            await createdUser.save({ session });

            if (accountType === "private") {
                const profile = new PrivateProfile({
                    user: createdUser._id,
                    ...profileData
                });

                await profile.save({ session });
            } else {
                const profile = new BusinessProfile({
                    user: createdUser._id,
                    ...profileData
                });

                await profile.save({ session });
            }
        });

        return res.status(201).json({
            message: "Account created successfully",
            user: {
                id: createdUser._id.toString(),
                email: createdUser.email,
                accountType: createdUser.accountType,
                role: createdUser.role
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account with these details already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Invalid registration data"
            });
        }

        console.error("Registration failed:", error);

        return res.status(500).json({
            message: "Server error. Please try again later"
        });
    }
}

export async function login(req, res) {
    try {
        const { email, password, rememberMe } = req.body ?? {};

        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        }).select("+passwordHash");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const sessionState = await AuthSessionState.findOne({
            user: user._id
        }).select("version").lean();

        const token = jwt.sign(
            {
                sub: user._id.toString(),
                sv: sessionState?.version ?? 0
            },
            process.env.JWT_SECRET,
            {
                algorithm: "HS256",
                expiresIn: rememberMe === true ? "30d" : "1d",
                issuer: "automarket-api",
                audience: "automarket-web"
            }
        );

        res.cookie(AUTH_COOKIE_NAME, token, {
            ...authCookieOptions,
            maxAge: rememberMe === true ? AUTH_DURATION_REMEMBER_MS : AUTH_DURATION_DEFAULT_MS
        });

        return res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id.toString(),
                email: user.email,
                accountType: user.accountType,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Login failed:", error.message);

        return res.status(500).json({
            message: "Server error. Please try again later"
        });
    }
}

export function logout(req, res) {
    res.clearCookie(AUTH_COOKIE_NAME, authCookieOptions);

    return res.status(200).json({
        message: "Logged out successfully"
    });
}

export async function getMe(req, res) {
    try {
        const user = await User.findById(req.auth.userId);

        if (!user) {
            return res.status(401).json({
                message: "User no longer exists"
            });
        }

        let profile;

        if (user.accountType === "private") {
            profile = await PrivateProfile.findOne({
                user: user._id
            }).select("-_id -user -__v");
        } else {
            profile = await BusinessProfile.findOne({
                user: user._id
            }).select("-_id -user -__v");
        }

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            user: {
                id: user._id.toString(),
                email: user.email,
                accountType: user.accountType,
                role: user.role,
                createdAt: user.createdAt
            },
            profile
        });
    } catch (error) {
        console.error("Get current user failed:", error.message);

        return res.status(500).json({
            message: "Server error"
        });
    }
}

import User from "../models/User.js";
import PrivateProfile from "../models/PrivateProfile.js";
import BusinessProfile from "../models/BusinessProfile.js";
import { readShowroomSettings } from "../utils/showroomSettings.js";

const isObject = (value) => {
    return value !== null && typeof value === "object" && !Array.isArray(value);
};

const isValidText = (value, maxLength) => {
    return (
        typeof value === "string" &&
        value.trim().length > 0 &&
        value.trim().length <= maxLength
    );
};

export async function updateMyProfile(req, res) {
    res.set("Cache-Control", "no-store");

    try {
        if (!isObject(req.body) || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                message: "Please provide profile details to update"
            });
        }

        const user = await User.findById(req.auth.userId).select("accountType");

        if (!user) {
            return res.status(401).json({
                message: "User no longer exists"
            });
        }

        if (user.accountType !== "private" && user.accountType !== "business") {
            return res.status(403).json({
                message: "This account cannot update a seller profile"
            });
        }

        const allowedFields = user.accountType === "private"
            ? ["firstName", "lastName", "phone"]
            : [
                "companyName", "contactPhone", "registrationNumber", "legalAddress",
                "showroomAddress", "showPublicAddress", "showroomLocation"
            ];

        if (Object.keys(req.body).some((field) => !allowedFields.includes(field))) {
            return res.status(400).json({
                message: "The request contains fields that cannot be changed here"
            });
        }

        const { registrationNumber, legalAddress } = req.body;

        if (user.accountType === "private") {
            if (req.body.firstName !== undefined && !isValidText(req.body.firstName, 80)) {
                return res.status(400).json({
                    message: "First name must contain between 1 and 80 characters"
                });
            }

            if (req.body.lastName !== undefined && !isValidText(req.body.lastName, 80)) {
                return res.status(400).json({
                    message: "Last name must contain between 1 and 80 characters"
                });
            }
        } else {
            if (req.body.companyName !== undefined && !isValidText(req.body.companyName, 150)) {
                return res.status(400).json({
                    message: "Company name must contain between 1 and 150 characters"
                });
            }

            if (registrationNumber !== undefined && !isValidText(registrationNumber, 50)) {
                return res.status(400).json({
                    message: "Registration number must contain between 1 and 50 characters"
                });
            }

            if (
                legalAddress !== undefined &&
                (!isObject(legalAddress) ||
                    !isValidText(legalAddress.country, 100) ||
                    !isValidText(legalAddress.city, 100) ||
                    !isValidText(legalAddress.street, 200))
            ) {
                return res.status(400).json({
                    message: "Legal address requires a country and city (up to 100 characters each) and a street (up to 200 characters)"
                });
            }
        }

        const phoneField = user.accountType === "private" ? "phone" : "contactPhone";
        let normalizedPhone;

        if (req.body[phoneField] !== undefined) {
            const phone = req.body[phoneField];

            if (phone !== null && (typeof phone !== "string" || phone.length > 40)) {
                return res.status(400).json({
                    message: "Please provide a valid phone number"
                });
            }

            normalizedPhone = typeof phone === "string"
                ? phone.trim().replace(/[\s()-]/g, "")
                : "";

            if (normalizedPhone && !/^\+?\d{7,15}$/.test(normalizedPhone)) {
                return res.status(400).json({
                    message: "Phone number must contain 7 to 15 digits and may start with +"
                });
            }
        }

        let profile;

        if (user.accountType === "private") {
            profile = await PrivateProfile.findOne({ user: user._id });
        } else {
            profile = await BusinessProfile.findOne({ user: user._id });
        }

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        if (user.accountType === "private") {
            if (req.body.firstName !== undefined) profile.firstName = req.body.firstName.trim();
            if (req.body.lastName !== undefined) profile.lastName = req.body.lastName.trim();
        } else {
            if (
                req.body.showroomAddress !== undefined ||
                req.body.showPublicAddress !== undefined ||
                req.body.showroomLocation !== undefined
            ) {
                const showroomSettings = readShowroomSettings(req.body, profile);
                if (showroomSettings.error) {
                    return res.status(400).json({ message: showroomSettings.error });
                }

                profile.showroomAddress = showroomSettings.showroomAddress;
                profile.showPublicAddress = showroomSettings.showPublicAddress;
                profile.showroomLocation = showroomSettings.showroomLocation;
                profile.markModified("showroomAddress");
                profile.markModified("showPublicAddress");
                profile.markModified("showroomLocation");
            }

            if (req.body.companyName !== undefined) profile.companyName = req.body.companyName.trim();
            if (registrationNumber !== undefined) profile.registrationNumber = registrationNumber.trim();

            if (legalAddress !== undefined) {
                profile.legalAddress = {
                    country: legalAddress.country.trim(),
                    city: legalAddress.city.trim(),
                    street: legalAddress.street.trim()
                };
            }
        }

        if (req.body[phoneField] !== undefined) {
            profile[phoneField] = normalizedPhone || null;
        }

        await profile.save();

        const updatedProfile = profile.toObject();
        delete updatedProfile._id;
        delete updatedProfile.user;
        delete updatedProfile.__v;

        return res.status(200).json({
            message: "Profile updated successfully",
            profile: updatedProfile
        });
    } catch (error) {
        if (error.name === "VersionError") {
            return res.status(409).json({
                message: "Your showroom details changed in another session. Reload the page and try again."
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Invalid profile data"
            });
        }

        console.error("Update profile failed:", error.message);

        return res.status(500).json({
            message: "Could not save your profile. Please try again later."
        });
    }
}


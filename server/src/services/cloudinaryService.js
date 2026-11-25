import { v2 as cloudinary } from "cloudinary";

let configured = false;

function ensureConfigured() {
    if (configured) {
        return;
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
        throw new Error("Cloudinary credentials are missing from the server environment.");
    }

    cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true
    });

    configured = true;
}

export function uploadListingImage(file, publicId) {
    ensureConfigured();

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({
            public_id: publicId,
            overwrite: false,
            unique_filename: false,
            resource_type: "image",
            timeout: 60000
        }, (error, result) => {
            if (error || !result?.secure_url) {
                return reject(error || new Error("Cloudinary returned no image URL."));
            }

            resolve({
                url: result.secure_url,
                publicId: result.public_id
            });
        });

        stream.on("error", reject);
        stream.end(file.buffer);
    });
}

export async function deleteListingImages(publicIds) {
    if (!publicIds.length) {
        return { failedPublicIds: [] };
    }

    ensureConfigured();

    const results = await Promise.allSettled(
        publicIds.map((publicId) => cloudinary.uploader.destroy(publicId, { resource_type: "image" }))
    );

    const failedPublicIds = [];

    results.forEach((result, index) => {
        const succeeded = result.status === "fulfilled" &&
            ["ok", "not found"].includes(result.value?.result);

        if (!succeeded) {
            failedPublicIds.push(publicIds[index]);
            console.error(
                "Cloudinary image cleanup failed:",
                result.status === "rejected" ? result.reason : result.value
            );
        }
    });

    return { failedPublicIds };
}

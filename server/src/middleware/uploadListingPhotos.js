import multer from "multer";

const MAX_PHOTOS = 10;
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        files: MAX_PHOTOS,
        fileSize: MAX_PHOTO_BYTES,
        fields: 1,
        fieldSize: 32 * 1024,
        parts: MAX_PHOTOS + 1
    },
    fileFilter(req, file, callback) {
        if (!MIME_TYPES.has(file.mimetype)) {
            return callback(new Error("Only JPEG, PNG and WebP images are supported."));
        }

        callback(null, true);
    }
}).array("photos", MAX_PHOTOS);

export function uploadListingPhotos(req, res, next) {
    upload(req, res, (error) => {
        if (!error) {
            return next();
        }

        if (error instanceof multer.MulterError) {
            const oversized = error.code === "LIMIT_FILE_SIZE";

            return res.status(oversized ? 413 : 400).json({
                message: oversized
                    ? "Every photo must be 10 MB or smaller."
                    : `Photo upload rejected (${error.code}).`
            });
        }

        return res.status(400).json({
            message: error.message || "Invalid photo upload."
        });
    });
}

export function isSupportedImage(file) {
    const buffer = file.buffer;

    if (!buffer || buffer.length < 12) {
        return false;
    }

    const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const png = buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const webp = buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";

    return (
        (file.mimetype === "image/jpeg" && jpeg) ||
        (file.mimetype === "image/png" && png) ||
        (file.mimetype === "image/webp" && webp)
    );
}

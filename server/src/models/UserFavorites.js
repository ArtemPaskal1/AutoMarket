import mongoose from 'mongoose';

const userFavoritesSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },
        listingIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Listing' }]
    },
    { timestamps: true }
);

const UserFavorites = mongoose.model('UserFavorites', userFavoritesSchema);

export default UserFavorites;

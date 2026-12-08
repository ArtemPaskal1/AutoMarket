//@ts-nocheck
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Heart, Gauge, Fuel, Settings2, MapPin, Camera } from 'lucide-react';
import { formatListingPrice } from '../../utils/formatListingPrice.js';

import useFavorites from '../../hooks/useFavorites';

import './CatalogCarCard.scss';

function CatalogCarCard({ car, isGridView = false }) {
    const { favoriteIds, toggleFavorite, isFavoritesDisabled, favoritesError } = useFavorites();
    const [hasFavoriteError, setHasFavoriteError] = useState(false);

    useEffect(() => {
        if (!favoritesError) {
            setHasFavoriteError(false);
        }
    }, [favoritesError]);

    const isFavorite = favoriteIds.includes(car._id);

    const formattedMileage = new Intl.NumberFormat('en-US').format(car.mileage);

    async function handleToggleFavorite() {
        setHasFavoriteError(false);
        const isUpdated = await toggleFavorite(car._id);

        if (!isUpdated) {
            setHasFavoriteError(true);
        }
    }

    return (
        <article className={isGridView ? 'catalog-car-card catalog-car-card--grid' : 'catalog-car-card'}>
            <div className="catalog-car-card__media">
                <NavLink to={`/listings/${car._id}`} className="catalog-car-card__image-link">
                    <img
                        src={car.photos?.[0]?.url}
                        alt={`${car.brand} ${car.model} ${car.year}`}
                        className="catalog-car-card__image"
                        loading="lazy"
                    />
                </NavLink>

                <span className="catalog-car-card__photo-count">
                    <Camera size={14} />
                    <span>{car.photos?.length ?? 0} photos</span>
                </span>
            </div>

            <div className="catalog-car-card__body">
                <div className="catalog-car-card__header">
                    <h2 className="catalog-car-card__heading">
                        <NavLink to={`/listings/${car._id}`} className="catalog-car-card__title-link">
                            {car.brand} {car.model} {car.year}
                        </NavLink>
                    </h2>

                    <button
                        type="button"
                        className={`catalog-car-card__favorite ${
                            isFavorite ? 'catalog-car-card__favorite--active' : ''
                        }`}
                        onClick={handleToggleFavorite}
                        disabled={isFavoritesDisabled}
                        title={isFavoritesDisabled && favoritesError ? favoritesError : undefined}
                        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                        aria-pressed={isFavorite}>
                        <Heart size={22} fill={isFavorite ? 'currentColor' : 'none'} />
                    </button>
                </div>

                {hasFavoriteError && favoritesError ? (
                    <p className="catalog-car-card__favorite-error" role="alert">
                        {favoritesError}
                    </p>
                ) : null}

                <p className="catalog-car-card__price">{formatListingPrice(car.price, car.currency)}</p>

                <div className="catalog-car-card__specs">
                    <span className="catalog-car-card__spec">
                        <Gauge size={17} />
                        <span>{formattedMileage} km</span>
                    </span>

                    <span className="catalog-car-card__spec">
                        <Fuel size={17} />
                        <span>{car.fuelType}</span>
                    </span>

                    <span className="catalog-car-card__spec">
                        <Settings2 size={17} />
                        <span>{car.transmission}</span>
                    </span>
                </div>

                <div className="catalog-car-card__location">
                    <MapPin size={17} />
                    <span>{car.city}</span>
                </div>
            </div>
        </article>
    );
}

export default CatalogCarCard;

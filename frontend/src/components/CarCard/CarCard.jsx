//@ts-nocheck
import { NavLink } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { formatListingPrice } from '../../utils/formatListingPrice.js';

import useFavorites from '../../hooks/useFavorites';

import './CarCard.scss';

function CarCard({ car }) {
    const { favoriteIds, toggleFavorite } = useFavorites();

    const isFavorite = favoriteIds.includes(car.id);

    return (
        <article className="car-card">
            <div className="car-card__media">
                <NavLink to={`/cars/${car.id}`} className="car-card__image-link">
                    <img
                        src={car.images[0]}
                        alt={`${car.brand} ${car.model}`}
                        className="car-card__image"
                        loading="lazy"
                    />
                </NavLink>

                <button
                    type="button"
                    className={`car-card__favorite ${isFavorite ? 'car-card__favorite--active' : ''}`}
                    aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    aria-pressed={isFavorite}
                    onClick={() => toggleFavorite(car.id)}>
                    <Heart className="car-card__favorite-icon" size={24} />
                </button>

                {car.isRecommended && <span className="car-card__badge">Recommended</span>}
            </div>

            <div className="car-card__content">
                <NavLink to={`/cars/${car.id}`} className="car-card__title-link">
                    <h3 className="car-card__title">
                        {car.brand} {car.model}
                    </h3>
                </NavLink>

                <p className="car-card__price">{formatListingPrice(car.price, car.currency ?? 'EUR')}</p>

                <div className="car-card__specs">
                    <span className="car-card__spec">{car.year}</span>

                    <span className="car-card__spec">{car.mileage.toLocaleString('en-US')} km</span>

                    <span className="car-card__spec">{car.fuel}</span>

                    <span className="car-card__spec">{car.transmission}</span>
                </div>

                <div className="car-card__footer">
                    <span className="car-card__location">{car.location}</span>
                </div>
            </div>
        </article>
    );
}

export default CarCard;

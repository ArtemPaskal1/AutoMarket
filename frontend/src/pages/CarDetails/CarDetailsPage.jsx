import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Heart, Phone, ZoomIn, MessageCircle, MapPin } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import useFavorites from '../../hooks/useFavorites';
import { formatListingPrice } from '../../utils/formatListingPrice.js';
import CarPhotoViewer from './CarPhotoViewer';
import ListingShowroomMap from './ListingShowroomMap.jsx';
import './CarDetailsPage.scss';

function CarDetailsPage() {
    const { id } = useParams();
    const { user, isLoading: isAuthLoading } = useContext(AuthContext);
    const {
        favoriteIds,
        toggleFavorite,
        isFavoritesDisabled,
        isFavoritesLoading,
        isUpdatingFavorites,
        favoritesError,
        retryFavorites
    } = useFavorites();
    const [listing, setListing] = useState(null);
    const [seller, setSeller] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [activePhotoIndex, setActivePhotoIndex] = useState(0);
    const [isViewerOpen, setIsViewerOpen] = useState(false);
    const [isPhoneVisible, setIsPhoneVisible] = useState(false);

    const photos = Array.isArray(listing?.photos) ? listing.photos.filter((photo) => photo?.url) : [];
    const activePhoto = photos[activePhotoIndex] || photos[0];
    const isFavorite = favoriteIds.includes(listing?._id);

    useEffect(() => {
        async function fetchData() {
            setIsLoading(true);
            setError('');
            setListing(null);
            setSeller(null);
            setActivePhotoIndex(0);
            setIsViewerOpen(false);
            setIsPhoneVisible(false);

            try {
                const response = await fetch(`/api/listings/${id}`);
                const data = await response.json();

                if (!response.ok) {
                    setError(data.message || 'Failed to get information about the car.');
                    return;
                }

                setListing(data.listing || null);
                setSeller(data.seller || null);
            } catch (error) {
                setError(error.message || 'Failed to connect with the server. Please try again later.');
            } finally {
                setIsLoading(false);
            }
        }

        fetchData();
    }, [id]);

    function handlePreviousPhoto() {
        if (photos.length <= 1) return;
        setActivePhotoIndex((previousIndex) => (previousIndex === 0 ? photos.length - 1 : previousIndex - 1));
    }

    function handleNextPhoto() {
        if (photos.length <= 1) return;
        setActivePhotoIndex((previousIndex) => (previousIndex === photos.length - 1 ? 0 : previousIndex + 1));
    }

    return (
        <main className="car-details" aria-busy={isLoading}>
            <div className="car-details__container">
                {isLoading ? (
                    <div className="car-details__state" role="status">
                        <p className="car-details__state-text">Loading listing...</p>
                    </div>
                ) : error ? (
                    <div className="car-details__state">
                        <h1 className="car-details__state-title">Could not load listing</h1>
                        <p className="car-details__state-text" role="alert">
                            {error}
                        </p>
                        <Link className="car-details__back-link" to="/catalog">
                            Back to catalog
                        </Link>
                    </div>
                ) : !listing ? (
                    <div className="car-details__state">
                        <h1 className="car-details__state-title">Listing not found</h1>
                        <p className="car-details__state-text">
                            This listing may have been removed or is no longer available.
                        </p>
                        <Link className="car-details__back-link" to="/catalog">
                            Back to catalog
                        </Link>
                    </div>
                ) : (
                    <>
                        <nav className="car-details__breadcrumbs" aria-label="Breadcrumb">
                            <ol className="car-details__breadcrumbs-list">
                                <li className="car-details__breadcrumbs-item">
                                    <Link className="car-details__breadcrumbs-link" to="/">
                                        Home
                                    </Link>
                                </li>
                                <li className="car-details__breadcrumbs-item">
                                    <Link className="car-details__breadcrumbs-link" to="/catalog">
                                        Browse Cars
                                    </Link>
                                </li>
                                <li className="car-details__breadcrumbs-item">
                                    <span className="car-details__breadcrumbs-current" aria-current="page">
                                        {listing.brand} {listing.model}
                                    </span>
                                </li>
                            </ol>
                        </nav>

                        <div className="car-details__layout">
                            <div className="car-details__content">
                                <section className="car-details__gallery" aria-label="Vehicle photos">
                                    {photos.length > 0 ? (
                                        <>
                                            <div
                                                className="car-details__thumbnails"
                                                role="group"
                                                aria-label="Choose vehicle photo">
                                                {photos.map((photo, index) => (
                                                    <button
                                                        className={`car-details__thumbnail${activePhotoIndex === index ? ' car-details__thumbnail--active' : ''}`}
                                                        type="button"
                                                        key={photo.publicId || photo.url}
                                                        onClick={() => setActivePhotoIndex(index)}
                                                        aria-label={`Show photo ${index + 1}`}
                                                        aria-pressed={activePhotoIndex === index}>
                                                        <img
                                                            className="car-details__thumbnail-image"
                                                            src={photo.url}
                                                            alt=""
                                                            loading="lazy"
                                                        />
                                                    </button>
                                                ))}
                                            </div>

                                            <div className="car-details__gallery-main">
                                                <button
                                                    className="car-details__photo-open"
                                                    type="button"
                                                    onClick={() => setIsViewerOpen(true)}
                                                    aria-label={`Open photo ${activePhotoIndex + 1} in large viewer`}
                                                    aria-haspopup="dialog">
                                                    <img
                                                        className="car-details__main-photo"
                                                        src={activePhoto.url}
                                                        alt={`${listing.brand} ${listing.model} — photo ${activePhotoIndex + 1}`}
                                                    />
                                                    <span className="car-details__photo-open-hint" aria-hidden="true">
                                                        <ZoomIn size={18} />
                                                        <span>View photo</span>
                                                    </span>
                                                </button>

                                                <span
                                                    className="car-details__photo-counter"
                                                    role="status"
                                                    aria-atomic="true">
                                                    {activePhotoIndex + 1} / {photos.length}
                                                </span>

                                                {photos.length > 1 ? (
                                                    <>
                                                        <button
                                                            className="car-details__gallery-arrow car-details__gallery-arrow--previous"
                                                            type="button"
                                                            onClick={handlePreviousPhoto}
                                                            aria-label="Previous photo">
                                                            <ChevronLeft size={24} aria-hidden="true" />
                                                        </button>
                                                        <button
                                                            className="car-details__gallery-arrow car-details__gallery-arrow--next"
                                                            type="button"
                                                            onClick={handleNextPhoto}
                                                            aria-label="Next photo">
                                                            <ChevronRight size={24} aria-hidden="true" />
                                                        </button>
                                                    </>
                                                ) : null}
                                            </div>
                                        </>
                                    ) : (
                                        <div className="car-details__photo-placeholder">
                                            <p>No photos available</p>
                                        </div>
                                    )}
                                </section>

                                <section className="car-details__section" aria-labelledby="vehicle-information-title">
                                    <h2 className="car-details__section-title" id="vehicle-information-title">
                                        Main information
                                    </h2>
                                    <dl className="car-details__specifications">
                                        <div className="car-details__specification">
                                            <dt className="car-details__specification-label">Year</dt>
                                            <dd className="car-details__specification-value">{listing.year}</dd>
                                        </div>

                                        <div className="car-details__specification">
                                            <dt className="car-details__specification-label">Mileage</dt>
                                            <dd className="car-details__specification-value">
                                                {listing.mileage?.toLocaleString('en-US')} km
                                            </dd>
                                        </div>

                                        <div className="car-details__specification">
                                            <dt className="car-details__specification-label">Fuel</dt>
                                            <dd className="car-details__specification-value">{listing.fuelType}</dd>
                                        </div>

                                        <div className="car-details__specification">
                                            <dt className="car-details__specification-label">Transmission</dt>
                                            <dd className="car-details__specification-value">{listing.transmission}</dd>
                                        </div>

                                        <div className="car-details__specification">
                                            <dt className="car-details__specification-label">Drivetrain</dt>
                                            <dd className="car-details__specification-value">{listing.drivetrain}</dd>
                                        </div>

                                        <div className="car-details__specification">
                                            <dt className="car-details__specification-label">Body type</dt>
                                            <dd className="car-details__specification-value">{listing.bodyType}</dd>
                                        </div>

                                        <div className="car-details__specification">
                                            <dt className="car-details__specification-label">Power</dt>
                                            <dd className="car-details__specification-value">
                                                {listing.enginePower} hp
                                            </dd>
                                        </div>

                                        {listing.engineDisplacement ? (
                                            <div className="car-details__specification">
                                                <dt className="car-details__specification-label">
                                                    Engine displacement
                                                </dt>
                                                <dd className="car-details__specification-value">
                                                    {listing.engineDisplacement}
                                                </dd>
                                            </div>
                                        ) : null}

                                        {listing.exteriorColor ? (
                                            <div className="car-details__specification">
                                                <dt className="car-details__specification-label">Color</dt>
                                                <dd className="car-details__specification-value">
                                                    {listing.exteriorColor}
                                                </dd>
                                            </div>
                                        ) : null}
                                    </dl>
                                </section>

                                <section className="car-details__section" aria-labelledby="vehicle-description-title">
                                    <h2 className="car-details__section-title" id="vehicle-description-title">
                                        Description
                                    </h2>
                                    <p className="car-details__description">{listing.description}</p>
                                </section>
                            </div>

                            <aside className="car-details__sidebar" aria-label="Price and seller information">
                                <section className="car-details__summary" aria-labelledby="vehicle-title">
                                    <div className="car-details__summary-header">
                                        <h1 className="car-details__title" id="vehicle-title">
                                            {listing.brand} {listing.model}
                                        </h1>
                                        <button
                                            className={`car-details__favorite${isFavorite ? ' car-details__favorite--active' : ''}`}
                                            type="button"
                                            onClick={() => toggleFavorite(listing._id)}
                                            disabled={isFavoritesDisabled}
                                            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                                            aria-pressed={isFavorite}
                                            aria-busy={isUpdatingFavorites}>
                                            <Heart
                                                size={22}
                                                fill={isFavorite ? 'currentColor' : 'none'}
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>
                                    <p className="car-details__subtitle">
                                        {listing.year} · {listing.fuelType} · {listing.transmission}
                                    </p>
                                    {isFavoritesLoading ? (
                                        <p className="car-details__favorites-status" role="status">
                                            Loading favorites...
                                        </p>
                                    ) : favoritesError ? (
                                        <div className="car-details__favorites-error">
                                            <p className="car-details__favorites-error-text" role="alert">
                                                {favoritesError}
                                            </p>
                                            <button
                                                className="car-details__favorites-retry"
                                                type="button"
                                                onClick={retryFavorites}
                                                disabled={isUpdatingFavorites}>
                                                Try again
                                            </button>
                                        </div>
                                    ) : null}
                                    <div className="car-details__price-wrapper">
                                        <p className="car-details__price">
                                            {formatListingPrice(listing.price, listing.currency)}
                                        </p>
                                        {listing.isNegotiable ? (
                                            <span className="car-details__negotiable">Negotiable</span>
                                        ) : null}
                                    </div>
                                    <p className="car-details__location">{listing.city}</p>
                                    <section className="car-details__seller" aria-labelledby="vehicle-seller-title">
                                        <h2 className="car-details__section-title" id="vehicle-seller-title">
                                            Seller
                                        </h2>
                                        <p className="car-details__seller-name">{seller?.displayName || 'Seller'}</p>
                                        <p className="car-details__seller-type">
                                            {seller?.accountType === 'business'
                                                ? 'Dealer / Business'
                                                : 'Private seller'}
                                        </p>
                                        {seller?.accountType === 'business' && seller.address && (
                                            <>
                                                <address className="car-details__seller-address">
                                                    <MapPin size={18} aria-hidden="true" />
                                                    <div>
                                                        <strong>Showroom address</strong>
                                                        <span>{[seller.address.street, seller.address.city, seller.address.country].join(', ')}</span>
                                                    </div>
                                                </address>
                                                {seller.location && <ListingShowroomMap position={seller.location} />}
                                            </>
                                        )}
                                        <div className="car-details__contacts">
                                            {listing.showPhone && listing.phone ? (
                                                isPhoneVisible ? (
                                                    <a
                                                        className="car-details__phone-link"
                                                        href={`tel:${listing.phone}`}>
                                                        <Phone size={18} aria-hidden="true" />
                                                        <span>{listing.phone}</span>
                                                    </a>
                                                ) : (
                                                    <button
                                                        className="car-details__phone-button"
                                                        type="button"
                                                        onClick={() => setIsPhoneVisible(true)}>
                                                        <Phone size={18} aria-hidden="true" />
                                                        <span>Show phone number</span>
                                                    </button>
                                                )
                                            ) : (
                                                <p className="car-details__contact-note">Phone number not provided</p>
                                            )}
                                            {isAuthLoading ? null : user ? (
                                                user.id !== listing.owner ? (
                                                    <Link
                                                        className="car-details__phone-link car-details__message-link"
                                                        to={`/messages?listing=${listing._id}`}>
                                                        <MessageCircle size={18} aria-hidden="true" />
                                                        <span>Send message</span>
                                                    </Link>
                                                ) : null
                                            ) : (
                                                <Link
                                                    className="car-details__phone-link car-details__message-link"
                                                    to="/login">
                                                    <MessageCircle size={18} aria-hidden="true" />
                                                    <span>Sign in to message</span>
                                                </Link>
                                            )}
                                        </div>
                                    </section>
                                </section>
                            </aside>
                        </div>
                    </>
                )}
            </div>

            {isViewerOpen && activePhoto ? (
                <CarPhotoViewer
                    photos={photos}
                    activePhotoIndex={activePhotoIndex}
                    title={`${listing.brand} ${listing.model}`}
                    onPrevious={handlePreviousPhoto}
                    onNext={handleNextPhoto}
                    onClose={() => setIsViewerOpen(false)}
                />
            ) : null}
        </main>
    );
}

export default CarDetailsPage;

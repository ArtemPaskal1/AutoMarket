//@ts-nocheck
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Heart } from 'lucide-react';
import CatalogCarCard from '../../components/CatalogCarCard/CatalogCarCard';
import useFavorites from '../../hooks/useFavorites';
import './Favorites.scss';

function FavoritesPage() {
    const {
        favoriteIds,
        removeFavorites,
        isFavoritesLoading,
        isFavoritesDisabled,
        isUpdatingFavorites,
        favoritesError,
        favoritesNotice,
        retryFavorites
    } = useFavorites();
    const [listings, setListings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [retryCount, setRetryCount] = useState(0);
    const [loadedIdsKey, setLoadedIdsKey] = useState(null);
    const idsKey = favoriteIds.join(',');

    useEffect(() => {
        let isCurrentRequest = true;

        async function fetchFavorites() {
            setIsLoading(true);
            setError('');

            const listingIds = favoriteIds.filter((id) => typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id));

            try {
                const loadedListings = [];

                for (let index = 0; index < listingIds.length; index += 100) {
                    const ids = listingIds.slice(index, index + 100).join(',');
                    const response = await fetch(`/api/listings/favorites?ids=${encodeURIComponent(ids)}`);
                    const data = await response.json();

                    if (!isCurrentRequest) {
                        return;
                    }

                    if (!response.ok) {
                        setError(data.message || 'Failed to load your favorite cars.');
                        return;
                    }

                    loadedListings.push(...data.listings);
                }

                if (isCurrentRequest) {
                    setListings(loadedListings);
                }
            } catch (error) {
                if (isCurrentRequest) {
                    setError('Failed to connect with the server. Please try again later.');
                }
            } finally {
                if (isCurrentRequest) {
                    setIsLoading(false);
                    setLoadedIdsKey(idsKey);
                }
            }
        }

        if (!isFavoritesLoading && !favoritesError) {
            fetchFavorites();
        }

        return () => {
            isCurrentRequest = false;
        };
    }, [favoriteIds, idsKey, retryCount, isFavoritesLoading, favoritesError]);

    const unavailableIds = favoriteIds.filter((id) => !listings.some((listing) => listing._id === id));

    function handleRetry() {
        if (favoritesError) {
            retryFavorites();
        } else {
            setRetryCount((prev) => prev + 1);
        }
    }

    function handleRemoveUnavailable() {
        if (!isFavoritesDisabled && !isLoading && loadedIdsKey === idsKey && !error) {
            removeFavorites(unavailableIds);
        }
    }

    return (
        <main className="favorites">
            <div className="favorites__inner">
                <div className="favorites__breadcrumb">
                    <NavLink to="/">Home</NavLink>
                    <span>Favorites</span>
                </div>
                <div className="favorites__header">
                    <h1 className="favorites__title">My Favorites</h1>
                    <p className="favorites__count">
                        {isFavoritesLoading ? (
                            'Loading your favorites...'
                        ) : favoritesError ? (
                            'Favorites need attention'
                        ) : (
                            <>
                                You have {favoriteIds.length} favorite {favoriteIds.length === 1 ? 'car' : 'cars'}
                            </>
                        )}
                    </p>
                </div>

                {isFavoritesLoading ? (
                    <div className="favorites__empty" role="status">
                        <p className="favorites__empty-description">Loading your favorites...</p>
                    </div>
                ) : favoritesError ? (
                    <div className="favorites__empty">
                        <div role="alert">
                            <h2 className="favorites__empty-title">Could not sync favorites</h2>
                            <p className="favorites__empty-description">{favoritesError}</p>
                        </div>
                        <div className="favorites__empty-actions">
                            <button
                                className="favorites__browse-link"
                                type="button"
                                onClick={handleRetry}
                                disabled={isUpdatingFavorites}>
                                Try again
                            </button>
                            <NavLink to="/login" className="favorites__remove-unavailable">
                                Sign in
                            </NavLink>
                        </div>
                    </div>
                ) : isLoading || loadedIdsKey !== idsKey ? (
                    <div className="favorites__empty" role="status">
                        <p className="favorites__empty-description">Loading your favorite cars...</p>
                    </div>
                ) : error ? (
                    <div className="favorites__empty">
                        <div role="alert">
                            <h2 className="favorites__empty-title">Could not load favorites</h2>
                            <p className="favorites__empty-description">{error}</p>
                        </div>
                        <button className="favorites__browse-link" type="button" onClick={handleRetry}>
                            Try again
                        </button>
                    </div>
                ) : favoriteIds.length === 0 ? (
                    <div className="favorites__empty">
                        {favoritesNotice ? (
                            <p className="favorites__sync-notice" role="status">
                                {favoritesNotice}
                            </p>
                        ) : null}
                        <Heart className="favorites__empty-icon" size={48} strokeWidth={1.5} aria-hidden="true" />
                        <h2 className="favorites__empty-title">No favorites yet</h2>
                        <p className="favorites__empty-description">Explore our cars and save the ones you love.</p>
                        <NavLink to="/catalog" className="favorites__browse-link">
                            Browse cars
                        </NavLink>
                    </div>
                ) : listings.length > 0 ? (
                    <div className="favorites__grid">
                        {favoritesNotice ? (
                            <div className="favorites__notice" role="status">
                                <p className="favorites__notice-text">{favoritesNotice}</p>
                            </div>
                        ) : null}
                        {unavailableIds.length > 0 ? (
                            <div className="favorites__notice" role="status">
                                <p className="favorites__notice-text">
                                    {unavailableIds.length} saved {unavailableIds.length === 1 ? 'car is' : 'cars are'}{' '}
                                    no longer available. Only active listings are shown.
                                </p>
                                <button
                                    className="favorites__remove-unavailable"
                                    type="button"
                                    onClick={handleRemoveUnavailable}
                                    disabled={isFavoritesDisabled}>
                                    {isUpdatingFavorites ? 'Removing...' : 'Remove unavailable'}
                                </button>
                            </div>
                        ) : null}
                        {listings.map((car) => (
                            <CatalogCarCard car={car} key={car._id} />
                        ))}
                    </div>
                ) : (
                    <div className="favorites__empty">
                        {favoritesNotice ? (
                            <p className="favorites__sync-notice" role="status">
                                {favoritesNotice}
                            </p>
                        ) : null}
                        <Heart className="favorites__empty-icon" size={48} strokeWidth={1.5} aria-hidden="true" />
                        <h2 className="favorites__empty-title">Saved cars are unavailable</h2>
                        <p className="favorites__empty-description">
                            These listings may have been sold, removed, or are no longer published.
                        </p>
                        <div className="favorites__empty-actions">
                            <NavLink to="/catalog" className="favorites__browse-link">
                                Browse cars
                            </NavLink>
                            <button
                                className="favorites__remove-unavailable"
                                type="button"
                                onClick={handleRemoveUnavailable}
                                disabled={isFavoritesDisabled}>
                                {isUpdatingFavorites ? 'Removing...' : 'Remove unavailable'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}

export default FavoritesPage;

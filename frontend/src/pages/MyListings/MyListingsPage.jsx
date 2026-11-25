//@ts-nocheck

import { Pencil, CheckCircle2, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './MyListingsPage.scss';

const API_URL = '/api/listings';

function MyListingsPage() {
    const navigate = useNavigate();
    const [listings, setListings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [busyListingId, setBusyListingId] = useState(null);

    const filteredListings =
        activeFilter === 'all' ? listings : listings.filter((listing) => listing.status === activeFilter);

    useEffect(() => {
        async function handleListings() {
            setError('');

            try {
                const response = await fetch(`${API_URL}/mine`, {
                    method: 'GET',
                    credentials: 'include'
                });

                const data = await response.json();

                if (!response.ok) {
                    setError(data.message || 'Failed to get listings.');
                    return;
                }

                setListings(data.listings);
            } catch (error) {
                setError('Failed to connect with the server, please try again later.');
            } finally {
                setIsLoading(false);
            }
        }

        handleListings();
    }, []);

    async function handleStatusChange(listing) {
        if (busyListingId !== null || listing.status === 'draft') {
            return;
        }

        const nextStatus = listing.status === 'sold' ? 'active' : 'sold';
        setBusyListingId(listing._id);

        try {
            const response = await fetch(`${API_URL}/${listing._id}/status`, {
                method: 'PATCH',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: nextStatus })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update listing status.');
            }

            setListings((previous) =>
                previous.map((item) => (item._id === listing._id ? { ...item, status: data.listing.status } : item))
            );
        } catch (error) {
            console.error('Update listing status failed:', error);
            window.alert(error.message || 'Failed to update listing status.');
        } finally {
            setBusyListingId(null);
        }
    }

    async function handleDelete(listing) {
        if (busyListingId !== null) {
            return;
        }

        const confirmed = window.confirm(
            `Delete ${listing.brand} ${listing.model} · ${listing.year}? This action cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        setBusyListingId(listing._id);

        try {
            const response = await fetch(`${API_URL}/${listing._id}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to delete listing.');
            }

            setListings((previous) => previous.filter((item) => item._id !== listing._id));

            if (data.photosCleanupComplete === false) {
                window.alert(data.message);
            }
        } catch (error) {
            console.error('Delete listing failed:', error);
            window.alert(error.message || 'Failed to delete listing.');
        } finally {
            setBusyListingId(null);
        }
    }

    return (
        <main className="my-listings">
            <div className="my-listings__container">
                <header className="my-listings__header">
                    <div className="my-listings__heading">
                        <h1 className="my-listings__title">My Listings</h1>
                        <p className="my-listings__description">
                            Manage your vehicle listings, edit details or update their status.
                        </p>
                    </div>
                </header>

                <div className="my-listings__filters">
                    <button
                        className={`my-listings__filter ${activeFilter === 'all' ? 'my-listings__filter--active' : ''}`}
                        type="button"
                        aria-pressed={activeFilter === 'all'}
                        onClick={() => setActiveFilter('all')}>
                        All Listings
                        <span className="my-listings__filter-count">({listings.length})</span>
                    </button>

                    <button
                        className={`my-listings__filter ${activeFilter === 'active' ? 'my-listings__filter--active' : ''}`}
                        type="button"
                        aria-pressed={activeFilter === 'active'}
                        onClick={() => setActiveFilter('active')}>
                        <span className="my-listings__filter-indicator my-listings__filter-indicator--active"></span>
                        Active
                        <span className="my-listings__filter-count">
                            ({listings.filter((listing) => listing.status === 'active').length})
                        </span>
                    </button>

                    <button
                        className={`my-listings__filter ${activeFilter === 'draft' ? 'my-listings__filter--active' : ''}`}
                        type="button"
                        aria-pressed={activeFilter === 'draft'}
                        onClick={() => setActiveFilter('draft')}>
                        <span className="my-listings__filter-indicator my-listings__filter-indicator--draft"></span>
                        Draft
                        <span className="my-listings__filter-count">
                            ({listings.filter((listing) => listing.status === 'draft').length})
                        </span>
                    </button>

                    <button
                        className={`my-listings__filter ${activeFilter === 'sold' ? 'my-listings__filter--active' : ''}`}
                        type="button"
                        aria-pressed={activeFilter === 'sold'}
                        onClick={() => setActiveFilter('sold')}>
                        <span className="my-listings__filter-indicator my-listings__filter-indicator--sold"></span>
                        Sold
                        <span className="my-listings__filter-count">
                            ({listings.filter((listing) => listing.status === 'sold').length})
                        </span>
                    </button>
                </div>

                <section className="my-listings__results" aria-label="Your vehicle listings">
                    {isLoading ? (
                        <div className="my-listings__loading">
                            <p>Loading your listings...</p>
                        </div>
                    ) : error ? (
                        <div className="my-listings__error" role="alert">
                            <p>{error}</p>
                        </div>
                    ) : listings.length === 0 ? (
                        <div className="my-listings__empty">
                            <h2>You don't have any listings yet.</h2>
                            <p>Start selling by creating your first vehicle listing.</p>
                            <Link to="/sell-car">Create Your First Listing</Link>
                        </div>
                    ) : filteredListings.length === 0 ? (
                        <div className="my-listings__empty">
                            <h2>No listings found in this category.</h2>
                            <p>Try selecting another category to see your vehicle listings.</p>
                        </div>
                    ) : (
                        <div className="my-listings__items">
                            {filteredListings.map((listing) => {
                                const isActive = listing.status === 'active';
                                const detailsUrl = `/listings/${listing._id}`;
                                const title = `${listing.brand} ${listing.model} · ${listing.year}`;
                                const photo = (
                                    <img
                                        className="my-listings__item-image"
                                        src={listing.photos[0].url}
                                        alt={`${listing.brand} ${listing.model}`}
                                    />
                                );

                                return (
                                    <article className="my-listings__item" key={listing._id}>
                                        <div className="my-listings__item-gallery">
                                            {isActive ? (
                                                <Link to={detailsUrl} className="my-listings__item-image-link">
                                                    {photo}
                                                </Link>
                                            ) : (
                                                photo
                                            )}
                                        </div>

                                        <div className="my-listings__item-content">
                                            <div className="my-listings__item-header">
                                                <h2 className="my-listings__item-title">
                                                    {isActive ? (
                                                        <Link to={detailsUrl} className="my-listings__item-title-link">
                                                            {title}
                                                        </Link>
                                                    ) : (
                                                        title
                                                    )}
                                                </h2>
                                                <span
                                                    className={`my-listings__item-status my-listings__item-status--${listing.status}`}>
                                                    {listing.status}
                                                </span>
                                            </div>

                                            <div className="my-listings__item-pricing">
                                                <p className="my-listings__item-price">
                                                    {listing.currency === 'EUR' ? '€' : '$'}
                                                    {listing.price.toLocaleString('en-US')}
                                                </p>
                                                {listing.isNegotiable && (
                                                    <span className="my-listings__item-negotiable">Negotiable</span>
                                                )}
                                            </div>

                                            <div className="my-listings__item-specs">
                                                <span className="my-listings__item-spec">
                                                    {listing.mileage.toLocaleString('en-US')} km
                                                </span>
                                                <span className="my-listings__item-spec">{listing.fuelType}</span>
                                                <span className="my-listings__item-spec">{listing.transmission}</span>
                                                <span className="my-listings__item-spec">{listing.drivetrain}</span>
                                            </div>

                                            <p className="my-listings__item-location">{listing.city}</p>
                                            <p className="my-listings__item-description">{listing.description}</p>

                                            <div className="my-listings__item-actions">
                                                <button
                                                    className="my-listings__item-edit"
                                                    type="button"
                                                    disabled={busyListingId !== null}
                                                    onClick={() => navigate(`/listings/${listing._id}/edit`)}>
                                                    <Pencil size={16} aria-hidden="true" />
                                                    Edit Listing
                                                </button>

                                                <button
                                                    className="my-listings__item-sold"
                                                    type="button"
                                                    disabled={busyListingId !== null || listing.status === 'draft'}
                                                    onClick={() => handleStatusChange(listing)}>
                                                    <CheckCircle2 size={16} aria-hidden="true" />
                                                    {busyListingId === listing._id
                                                        ? 'Saving...'
                                                        : listing.status === 'sold'
                                                          ? 'Mark as Active'
                                                          : 'Mark as Sold'}
                                                </button>

                                                <button
                                                    className="my-listings__item-delete"
                                                    type="button"
                                                    disabled={busyListingId !== null}
                                                    onClick={() => handleDelete(listing)}>
                                                    <Trash2 size={16} aria-hidden="true" />
                                                    {busyListingId === listing._id ? 'Deleting...' : 'Delete'}
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}

export default MyListingsPage;

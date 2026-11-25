//@ts-nocheck

import { NavLink } from 'react-router-dom';
import './RecommendedCars.scss';
import CatalogCarCard from '../CatalogCarCard/CatalogCarCard';
import { useEffect, useState } from 'react';

function RecommendedCars() {
    const [listings, setListings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        setIsLoading(true);
        setError('');
        async function fetchRecommendedCars() {
            try {
                const response = await fetch('/api/listings?sort=newest');
                const data = await response.json();
                if (!response.ok) {
                    setError(data.message || 'Failed to load recommended cars.');
                    return;
                }
                setListings(data.listings.slice(0, 4));
            } catch (error) {
                setError(error.message || 'Failed to connect with the server. Please try again later.');
            } finally {
                setIsLoading(false);
            }
        }
        fetchRecommendedCars();
    }, []);
    return (
        <section className="recommended-cars">
            <div className="recommended-cars__inner">
                <div className="recommended-cars__header">
                    <h2 className="recommended-cars__title">Recommended Cars</h2>
                    <NavLink to="/catalog" className="recommended-cars__view-all">
                        <span>View all</span>
                    </NavLink>
                </div>

                {isLoading ? (
                    <div className="recommended-cars__state" role="status">
                        <p className="recommended-cars__state-text">Loading cars...</p>
                    </div>
                ) : error ? (
                    <div className="recommended-cars__state recommended-cars__state--error" role="alert">
                        <p className="recommended-cars__state-text">{error}</p>
                    </div>
                ) : listings.length > 0 ? (
                    <div className="recommended-cars__grid">
                        {listings.map((car) => (
                            <CatalogCarCard car={car} key={car._id} />
                        ))}
                    </div>
                ) : (
                    <div className="recommended-cars__state">
                        <p className="recommended-cars__state-text">No cars available yet. Check back soon.</p>
                    </div>
                )}
            </div>
        </section>
    );
}

export default RecommendedCars;

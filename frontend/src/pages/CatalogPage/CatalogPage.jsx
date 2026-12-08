//@ts-nocheck
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X, Search, SlidersHorizontal, LayoutGrid, List } from 'lucide-react';
import CatalogCarCard from '../../components/CatalogCarCard/CatalogCarCard';
import CatalogDropdown from './components/CatalogDropdown';
import CatalogFilters from './components/CatalogFilters';

import './CatalogPage.scss';

const sortOptions = [
    { value: 'newest', label: 'Newest first' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'mileage', label: 'Lowest mileage' }
];

function validateListingRanges(values) {
    const errors = {};
    const fields = [
        { name: 'minPrice', label: 'Minimum price', min: 0, max: 100000000 },
        { name: 'maxPrice', label: 'Maximum price', min: 0, max: 100000000 },
        { name: 'yearFrom', label: 'Starting year', min: 1900, max: 2100, integer: true },
        { name: 'yearTo', label: 'Ending year', min: 1900, max: 2100, integer: true }
    ];

    fields.forEach((field) => {
        const raw = values[field.name];

        if (raw === undefined || raw === '') {
            return;
        }

        const value = Number(raw);

        if (typeof raw !== 'string' || !raw.trim() || raw.length > 30 || !Number.isFinite(value)) {
            errors[field.name] = `Enter a valid ${field.label.toLowerCase()}.`;
        } else if (field.integer && (!Number.isInteger(value) || value < field.min || value > field.max)) {
            errors[field.name] = `${field.label} must be a whole number between 1900 and 2100.`;
        } else if (value < field.min) {
            errors[field.name] = `${field.label} cannot be negative.`;
        } else if (value > field.max) {
            errors[field.name] = `${field.label} cannot exceed 100,000,000.`;
        }
    });

    if (
        !errors.minPrice &&
        !errors.maxPrice &&
        values.minPrice &&
        values.maxPrice &&
        Number(values.minPrice) > Number(values.maxPrice)
    ) {
        errors.maxPrice = 'Minimum price cannot be higher than maximum price.';
    }

    if (
        !errors.yearFrom &&
        !errors.yearTo &&
        values.yearFrom &&
        values.yearTo &&
        Number(values.yearFrom) > Number(values.yearTo)
    ) {
        errors.yearTo = 'The starting year cannot be later than the ending year.';
    }

    return errors;
}

function CatalogPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const sortBy = searchParams.get('sort') || 'newest';
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);
    const [isGridView, setIsGridView] = useState(true);
    const [cars, setCars] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [page, setPage] = useState(1);

    const queryString = searchParams.toString();
    const rangeErrors = validateListingRanges({
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || '',
        yearFrom: searchParams.get('yearFrom') || '',
        yearTo: searchParams.get('yearTo') || ''
    });
    const rangeError = Object.values(rangeErrors)[0] || '';

    useEffect(() => {
        let isCurrentRequest = true;

        async function fetchCars() {
            setIsLoading(true);
            setError('');

            if (rangeError) {
                setCars([]);
                setTotal(0);
                setTotalPages(0);
                setIsLoading(false);
                return;
            }

            try {
                const url = `/api/listings${queryString ? `?${queryString}` : ''}`;
                const response = await fetch(url);
                const data = await response.json();

                if (!isCurrentRequest) {
                    return;
                }

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to get cars data.');
                }

                if (!Array.isArray(data.listings)) {
                    throw new Error('Invalid listings response from server.');
                }

                setCars(data.listings);
                setTotal(data.total);
                setTotalPages(data.totalPages);
                setPage(data.page);
            } catch (error) {
                if (!isCurrentRequest) {
                    return;
                }

                setCars([]);
                setTotal(0);
                setTotalPages(0);
                setError(error.message || 'Failed to connect with the server. Please try again later.');
            } finally {
                if (isCurrentRequest) {
                    setIsLoading(false);
                }
            }
        }

        fetchCars();

        return () => {
            isCurrentRequest = false;
        };
    }, [queryString, rangeError]);

    const filters = {
        brand: searchParams.get('brand') || '',
        models: searchParams.getAll('model'),
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || '',
        yearFrom: searchParams.get('yearFrom') || '',
        yearTo: searchParams.get('yearTo') || '',
        vehicleType: searchParams.get('vehicleType') || '',
        fuel: searchParams.get('fuel') || '',
        transmission: searchParams.get('transmission') || ''
    };

    const currency = searchParams.get('currency') === 'USD' ? 'USD' : 'EUR';
    const priceSymbol = currency === 'USD' ? '$' : '€';

    function updateFilter(name, value) {
        const params = new URLSearchParams(searchParams);

        if (value === '') params.delete(name);
        else params.set(name, value);

        if (name === 'brand') params.delete('model');
        params.delete('page');

        setSearchParams(params, { replace: true });
    }

    function updateModels(selectedModels) {
        const params = new URLSearchParams(searchParams);

        params.delete('model');
        selectedModels.forEach((model) => params.append('model', model));
        params.delete('page');

        setSearchParams(params, { replace: true });
    }

    function clearFilters() {
        setSearchParams(new URLSearchParams(), { replace: true });
    }

    function removeFilter(filter) {
        const params = new URLSearchParams(searchParams);

        if (filter.key === 'model') {
            const remaining = params.getAll('model').filter((model) => model !== filter.value);

            params.delete('model');
            remaining.forEach((model) => params.append('model', model));
        } else {
            params.delete(filter.key);
            if (filter.key === 'brand') params.delete('model');
        }

        params.delete('page');
        setSearchParams(params, { replace: true });
    }

    function updateSort(value) {
        const params = new URLSearchParams(searchParams);
        params.set('sort', value);
        params.delete('page');
        setSearchParams(params, { replace: true });
    }

    function changePage(nextPage) {
        if (nextPage < 1 || nextPage > totalPages || isLoading) return;

        const params = new URLSearchParams(searchParams);
        if (nextPage === 1) params.delete('page');
        else params.set('page', String(nextPage));

        setSearchParams(params);
    }

    const activeFilters = [];

    if (filters.brand) activeFilters.push({ key: 'brand', label: filters.brand });

    filters.models.forEach((model) => {
        activeFilters.push({ key: 'model', value: model, label: model });
    });

    if (filters.minPrice) activeFilters.push({ key: 'minPrice', label: `From ${priceSymbol}${filters.minPrice}` });
    if (filters.maxPrice) activeFilters.push({ key: 'maxPrice', label: `To ${priceSymbol}${filters.maxPrice}` });
    if (filters.yearFrom) activeFilters.push({ key: 'yearFrom', label: `From ${filters.yearFrom}` });
    if (filters.yearTo) activeFilters.push({ key: 'yearTo', label: `To ${filters.yearTo}` });
    if (filters.vehicleType) activeFilters.push({ key: 'vehicleType', label: filters.vehicleType });
    if (filters.fuel) activeFilters.push({ key: 'fuel', label: filters.fuel });
    if (filters.transmission) activeFilters.push({ key: 'transmission', label: filters.transmission });

    return (
        <main className="catalog">
            <div className="catalog__inner">
                <CatalogFilters
                    isOpen={isFiltersOpen}
                    onClose={() => setIsFiltersOpen(false)}
                    filters={filters}
                    priceCurrency={currency}
                    onFilterChange={updateFilter}
                    onModelsChange={updateModels}
                    onClear={clearFilters}
                    resultsCount={total}
                    rangeErrors={rangeErrors}
                />

                <section className="catalog__content" aria-labelledby="catalog-title">
                    <div className="catalog__top">
                        <div className="catalog__title-block">
                            <h1 id="catalog-title" className="catalog__title">
                                Browse Cars
                            </h1>
                            <p className="catalog__results">
                                {rangeError
                                    ? 'Please check your filters'
                                    : isLoading
                                      ? 'Loading listings...'
                                      : error
                                        ? 'Unable to load listings'
                                        : `${total} listings found`}
                            </p>
                        </div>

                        <div className="catalog__toolbar">
                            <button
                                type="button"
                                className="catalog__mobile-filter"
                                onClick={() => setIsFiltersOpen(true)}
                                aria-expanded={isFiltersOpen}
                                aria-controls="catalog-sidebar">
                                <SlidersHorizontal size={17} />
                                Filters
                                {activeFilters.length > 0 && (
                                    <span className="catalog__filter-count">{activeFilters.length}</span>
                                )}
                            </button>

                            <CatalogDropdown
                                label="Sort by:"
                                value={sortBy}
                                options={sortOptions}
                                onApply={updateSort}
                                instant
                                sort
                            />

                            <div className="catalog__view-switch" role="group" aria-label="Catalog view">
                                <button
                                    className="catalog__view-button"
                                    type="button"
                                    aria-label="Grid view"
                                    title="Grid view"
                                    aria-pressed={isGridView}
                                    onClick={() => setIsGridView(true)}>
                                    <LayoutGrid size={18} aria-hidden="true" />
                                </button>
                                <button
                                    className="catalog__view-button"
                                    type="button"
                                    aria-label="List view"
                                    title="List view"
                                    aria-pressed={!isGridView}
                                    onClick={() => setIsGridView(false)}>
                                    <List size={18} aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {activeFilters.length > 0 && (
                        <div className="catalog__applied">
                            <div className="catalog__chips">
                                {activeFilters.map((filter) => (
                                    <button
                                        type="button"
                                        className="catalog__chip"
                                        key={`${filter.key}-${filter.value || filter.label}`}
                                        onClick={() => removeFilter(filter)}>
                                        {filter.label}
                                        <X size={14} />
                                    </button>
                                ))}
                            </div>

                            <button type="button" className="catalog__clear-all" onClick={clearFilters}>
                                Clear all
                            </button>
                        </div>
                    )}

                    {rangeError ? (
                        <div className="catalog__empty" role="alert">
                            <h2 className="catalog__empty-title">Check your filters</h2>
                            <p className="catalog__empty-description">{rangeError}</p>
                            <div className="catalog__validation-actions">
                                <button
                                    type="button"
                                    className="catalog__edit-filters"
                                    onClick={() => setIsFiltersOpen(true)}>
                                    Edit filters
                                </button>
                                <button type="button" className="catalog__empty-button" onClick={clearFilters}>
                                    Reset all filters
                                </button>
                            </div>
                        </div>
                    ) : isLoading ? (
                        <div className="catalog__empty" role="status" aria-live="polite">
                            <p className="catalog__empty-description">Loading vehicles...</p>
                        </div>
                    ) : error ? (
                        <div className="catalog__empty" role="alert">
                            <h2 className="catalog__empty-title">Could not load vehicles</h2>
                            <p className="catalog__empty-description">{error}</p>
                        </div>
                    ) : cars.length > 0 ? (
                        <div className={isGridView ? 'catalog__list catalog__list--grid' : 'catalog__list'}>
                            {cars.map((car) => (
                                <CatalogCarCard key={car._id} car={car} isGridView={isGridView} />
                            ))}
                        </div>
                    ) : (
                        <div className="catalog__empty">
                            <Search size={34} />
                            <h2 className="catalog__empty-title">No cars found</h2>
                            <p className="catalog__empty-description">Try changing your filters to find more cars.</p>
                            <button type="button" className="catalog__empty-button" onClick={clearFilters}>
                                Reset all filters
                            </button>
                        </div>
                    )}

                    {!rangeError && !isLoading && !error && totalPages > 1 && (
                        <nav className="catalog__pagination" aria-label="Catalog pages">
                            <button
                                type="button"
                                className="catalog__page-button"
                                disabled={page <= 1}
                                onClick={() => changePage(page - 1)}>
                                Previous
                            </button>
                            <span className="catalog__page-status">
                                Page {page} of {totalPages}
                            </span>
                            <button
                                type="button"
                                className="catalog__page-button"
                                disabled={page >= totalPages}
                                onClick={() => changePage(page + 1)}>
                                Next
                            </button>
                        </nav>
                    )}
                </section>
            </div>
        </main>
    );
}

export default CatalogPage;

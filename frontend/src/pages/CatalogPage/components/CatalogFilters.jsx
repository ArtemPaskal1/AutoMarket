//@ts-nocheck
import { X, SlidersHorizontal, RotateCcw } from 'lucide-react';
import CatalogDropdown from './CatalogDropdown';
import CatalogRange from './CatalogRange';
import { carBrands, bodyTypes, fuelTypes, transmissions } from '../../../data/carOptions';

function CatalogFilters({
    isOpen,
    onClose,
    filters,
    priceCurrency = 'EUR',
    onFilterChange,
    onModelsChange,
    onClear,
    resultsCount,
    rangeErrors = {}
}) {
    const brands = Object.keys(carBrands);
    const models = filters.brand
        ? Object.hasOwn(carBrands, filters.brand)
            ? carBrands[filters.brand]
            : []
        : [...new Set(Object.values(carBrands).flat())].sort((a, b) => a.localeCompare(b));

    return (
        <>
            {isOpen && (
                <button
                    type="button"
                    className="catalog__overlay"
                    onClick={() => onClose()}
                    aria-label="Close filters"></button>
            )}

            <aside
                id="catalog-sidebar"
                className={`catalog__sidebar ${isOpen ? 'catalog__sidebar--open' : ''}`}
                aria-label="Car filters">
                <div className="catalog__sidebar-header">
                    <div className="catalog__sidebar-heading">
                        <SlidersHorizontal size={19} />
                        <h2 className="catalog__sidebar-title">Filters</h2>
                    </div>

                    <button
                        type="button"
                        className="catalog__close"
                        onClick={() => onClose()}
                        aria-label="Close filters">
                        <X size={21} />
                    </button>
                </div>

                <div className="catalog__sidebar-body">
                    <CatalogDropdown
                        label="Brand"
                        value={filters.brand}
                        options={brands}
                        onApply={(value) => onFilterChange('brand', value)}
                        placeholder="All brands"
                        searchable
                    />

                    <CatalogDropdown
                        key={filters.brand}
                        label="Model"
                        value={filters.models}
                        options={models}
                        onApply={onModelsChange}
                        placeholder="All models"
                        multiple
                        searchable
                    />

                    <CatalogRange
                        label={`Price (${priceCurrency === 'USD' ? '$' : '€'})`}
                        from={filters.minPrice}
                        to={filters.maxPrice}
                        fromName="minPrice"
                        toName="maxPrice"
                        min={0}
                        max={100000000}
                        step="any"
                        fromError={rangeErrors.minPrice}
                        toError={rangeErrors.maxPrice}
                        onChange={onFilterChange}
                    />

                    <CatalogRange
                        label="Year"
                        from={filters.yearFrom}
                        to={filters.yearTo}
                        fromName="yearFrom"
                        toName="yearTo"
                        min={1900}
                        max={2100}
                        step={1}
                        fromError={rangeErrors.yearFrom}
                        toError={rangeErrors.yearTo}
                        onChange={onFilterChange}
                    />

                    <CatalogDropdown
                        label="Vehicle type"
                        value={filters.vehicleType}
                        options={bodyTypes}
                        onApply={(value) => onFilterChange('vehicleType', value)}
                        placeholder="All types"
                    />

                    <CatalogDropdown
                        label="Fuel type"
                        value={filters.fuel}
                        options={fuelTypes}
                        onApply={(value) => onFilterChange('fuel', value)}
                        placeholder="All fuel types"
                    />

                    <CatalogDropdown
                        label="Transmission"
                        value={filters.transmission}
                        options={transmissions}
                        onApply={(value) => onFilterChange('transmission', value)}
                        placeholder="All transmissions"
                    />
                </div>

                <div className="catalog__sidebar-footer">
                    <button type="button" className="catalog__reset" onClick={onClear}>
                        <RotateCcw size={16} />
                        Reset filters
                    </button>

                    <button type="button" className="catalog__show" onClick={() => onClose()}>
                        {Object.keys(rangeErrors).length > 0 ? 'Check filters' : `Show ${resultsCount} results`}
                    </button>
                </div>
            </aside>
        </>
    );
}

export default CatalogFilters;

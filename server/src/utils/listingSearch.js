export class InvalidListingSearchError extends Error {}

const sorting = {
    newest: { createdAt: -1, _id: -1 },
    'price-low': { price: 1, createdAt: -1, _id: -1 },
    'price-high': { price: -1, createdAt: -1, _id: -1 },
    mileage: { mileage: 1, createdAt: -1, _id: -1 }
};

function optionalText(query, field, maxLength = 100) {
    const raw = query[field];
    if (raw === undefined || raw === '') return '';
    if (typeof raw !== 'string' || !raw.trim() || raw.trim().length > maxLength) {
        throw new InvalidListingSearchError(`Invalid ${field} filter.`);
    }
    return raw.trim();
}

function optionalNumber(query, field, min, max, integer = false) {
    const labels = {
        minPrice: 'Minimum price',
        maxPrice: 'Maximum price',
        yearFrom: 'Starting year',
        yearTo: 'Ending year'
    };
    const label = labels[field] || 'Value';
    const raw = query[field];
    if (raw === undefined || raw === '') return undefined;
    if (typeof raw !== 'string' || !raw.trim() || raw.length > 30) {
        throw new InvalidListingSearchError(`Enter a valid ${label.toLowerCase()}.`);
    }
    const value = Number(raw);
    if (!Number.isFinite(value)) {
        throw new InvalidListingSearchError(`Enter a valid ${label.toLowerCase()}.`);
    }
    if (integer && (!Number.isInteger(value) || value < min || value > max)) {
        throw new InvalidListingSearchError(`${label} must be a whole number between ${min} and ${max}.`);
    }
    if (value < min) {
        throw new InvalidListingSearchError(`${label} cannot be negative.`);
    }
    if (value > max) {
        throw new InvalidListingSearchError(`${label} cannot exceed ${max.toLocaleString('en-US')}.`);
    }
    return value;
}

function optionalModels(query) {
    const raw = query.model;
    if (raw === undefined) return [];

    const values = Array.isArray(raw) ? raw : [raw];
    if (values.length > 20 || values.length === 0) {
        throw new InvalidListingSearchError('Too many models selected.');
    }

    return [
        ...new Set(
            values.map((value) => {
                if (typeof value !== 'string' || !value.trim() || value.trim().length > 100) {
                    throw new InvalidListingSearchError('Invalid model filter.');
                }
                return value.trim();
            })
        )
    ];
}

function getPage(raw) {
    if (raw === undefined) return 1;
    if (typeof raw !== 'string' || !/^\d{1,5}$/.test(raw)) {
        throw new InvalidListingSearchError('Invalid page number.');
    }
    const page = Number(raw);
    if (page < 1 || page > 10000) {
        throw new InvalidListingSearchError('Page must be between 1 and 10000.');
    }
    return page;
}

function addRange(filter, field, min, max) {
    if (min === undefined && max === undefined) return;
    if (min !== undefined && max !== undefined && min > max) {
        throw new InvalidListingSearchError(
            field === 'year'
                ? 'The starting year cannot be later than the ending year.'
                : 'Minimum price cannot be higher than maximum price.'
        );
    }
    const range = {};
    if (min !== undefined) range.$gte = min;
    if (max !== undefined) range.$lte = max;
    filter[field] = range;
}

export function parseListingSearch(query) {
    const filter = { status: 'active' };
    const brand = optionalText(query, 'brand', 80);
    const models = optionalModels(query);
    const vehicleType = optionalText(query, 'vehicleType', 80);
    const fuel = optionalText(query, 'fuel', 80);
    const transmission = optionalText(query, 'transmission', 80);
    const currency = optionalText(query, 'currency', 3);
    const sortName = optionalText(query, 'sort', 30) || 'newest';

    if (currency && !['EUR', 'USD'].includes(currency)) {
        throw new InvalidListingSearchError('Currency must be EUR or USD.');
    }
    if (!Object.hasOwn(sorting, sortName)) {
        throw new InvalidListingSearchError('Invalid sorting option.');
    }

    if (brand) filter.brand = brand;
    if (models.length > 0) filter.model = { $in: models };
    if (vehicleType) filter.bodyType = vehicleType;
    if (fuel) filter.fuelType = fuel;
    if (transmission) filter.transmission = transmission;

    const yearFrom = optionalNumber(query, 'yearFrom', 1900, 2100, true);
    const yearTo = optionalNumber(query, 'yearTo', 1900, 2100, true);
    addRange(filter, 'year', yearFrom, yearTo);

    const minPrice = optionalNumber(query, 'minPrice', 0, 100000000);
    const maxPrice = optionalNumber(query, 'maxPrice', 0, 100000000);
    addRange(filter, 'price', minPrice, maxPrice);

    // Prices are stored as native amounts: EUR and USD must not be mixed in range comparisons.
    // The existing Catalog UI labels its price fields in EUR; HomePage sends its selected currency.
    if (currency || minPrice !== undefined || maxPrice !== undefined) {
        filter.currency = currency || 'EUR';
    }

    return {
        filter,
        sort: sorting[sortName],
        page: getPage(query.page)
    };
}

export function parseOptionsBrand(query) {
    return optionalText(query, 'brand', 80);
}

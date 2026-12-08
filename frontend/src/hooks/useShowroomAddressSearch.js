import { useRef, useState } from 'react';

const addressNotFound = 'Address not found. You can enter it manually and keep the pin.';
const searchEndpoint = import.meta.env.VITE_PHOTON_SEARCH_URL || 'https://photon.komoot.io/api/';
const reverseEndpoint = import.meta.env.VITE_PHOTON_REVERSE_URL || 'https://photon.komoot.io/reverse';
const addressLookupTimeoutMs = 12000;

function getText(value) {
    return typeof value === 'string' ? value.trim() : '';
}

export default function useShowroomAddressSearch(address, onLocate) {
    const [addressMatch, setAddressMatch] = useState(null);
    const [addressSearchError, setAddressSearchError] = useState('');
    const [searchMode, setSearchMode] = useState('');
    const [pinAddress, setPinAddress] = useState(null);
    const addressSearchRequest = useRef(0);

    const addressParts = ['street', 'city', 'country'].map((field) => getText((pinAddress ?? address)?.[field]));
    const hasShowroomAddress = addressParts.every(Boolean);
    const isSearchingAddress = Boolean(searchMode);
    const isLookingUpPin = searchMode === 'reverse';

    function clearLookup() {
        addressSearchRequest.current += 1;
        setSearchMode('');
        setAddressSearchError('');
        setAddressMatch(null);
    }

    function resetAddressSearch() {
        clearLookup();
        setPinAddress(null);
    }

    function updatePinAddress(name, value) {
        clearLookup();
        setPinAddress((prev) => ({ ...prev, [name]: value }));
    }

    async function searchAddress(mode, params) {
        const isReverse = mode === 'reverse';
        const endpoint = isReverse ? reverseEndpoint : searchEndpoint;
        const requestId = ++addressSearchRequest.current;
        setAddressMatch(null);
        setAddressSearchError('');
        setSearchMode(mode);

        try {
            const url = new URL(endpoint, window.location.href);
            for (const [key, value] of Object.entries(params)) {
                url.searchParams.set(key, value);
            }

            const response = await fetch(url, { signal: AbortSignal.timeout?.(addressLookupTimeoutMs) });
            if (!response.ok) throw new Error('Address search failed.');

            const data = await response.json();
            if (requestId !== addressSearchRequest.current) return;

            if (isReverse) {
                const results = data.features?.map((feature) => feature?.properties) ?? [];
                const properties =
                    results.find((result) => getText(result?.street)) ??
                    results.find((result) => result?.type === 'street' && getText(result.name));

                if (!properties) {
                    setAddressSearchError(addressNotFound);
                    return;
                }

                const street = getText(properties.street) || getText(properties.name);
                const number = getText(properties.housenumber);
                const city = getText(properties.city) || getText(properties.locality);
                const country = getText(properties.country);
                const streetLine = [street, number].filter(Boolean).join(' ');
                setPinAddress((prev) => ({
                    ...prev,
                    street: streetLine,
                    ...(city ? { city } : {}),
                    ...(country ? { country } : {})
                }));
                setAddressMatch({ label: [streetLine, city, country].filter(Boolean).join(', '), hasHouseNumber: Boolean(number) });
                return;
            }

            const result = data.features?.[0];
            const [lng, lat] = result?.geometry?.coordinates ?? [];

            if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lng) || Math.abs(lng) > 180) {
                setAddressSearchError('Address not found. You can still place the pin on the map.');
                return;
            }

            const { name, street, housenumber, city, country } = result.properties ?? {};
            const streetLabel = [street || name, housenumber].filter(Boolean).join(' ');
            const label = [...new Set([streetLabel, city, country].filter(Boolean))].join(', ');
            const position = { lat, lng };
            setAddressMatch({ position, label, hasHouseNumber: Boolean(housenumber) });
            onLocate(position);
        } catch (error) {
            if (requestId !== addressSearchRequest.current) return;

            if (error?.name === 'TimeoutError') {
                setAddressSearchError('The address lookup timed out. Try again or enter the address manually.');
            } else {
                setAddressSearchError(
                    isReverse
                        ? 'Could not look up this pin. You can enter the address manually.'
                        : 'Address search is unavailable. Place the pin on the map or try again.'
                );
            }
        } finally {
            if (requestId === addressSearchRequest.current) {
                setSearchMode('');
            }
        }
    }

    function handleFindAddress() {
        if (!hasShowroomAddress || isSearchingAddress) return;

        return searchAddress('forward', { q: addressParts.join(', '), limit: '1' });
    }

    function handleFindPinAddress({ lat, lng }) {
        setPinAddress(address ?? {});
        return searchAddress('reverse', { lat, lon: lng, radius: '0.15', limit: '3' });
    }

    return {
        addressMatch, addressSearchError, isSearchingAddress, isLookingUpPin, hasShowroomAddress,
        pinAddress, updatePinAddress, handleFindAddress, handleFindPinAddress, resetAddressSearch
    };
}

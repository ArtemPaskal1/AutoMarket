const addressLimits = { country: 100, city: 100, street: 200 };

export function isValidShowroomLocation(location) {
    return (
        location !== null &&
        typeof location === "object" &&
        !Array.isArray(location) &&
        Number.isFinite(location.lat) &&
        location.lat >= -90 &&
        location.lat <= 90 &&
        Number.isFinite(location.lng) &&
        location.lng >= -180 &&
        location.lng <= 180
    );
}

export function readShowroomSettings(input, saved = {}) {
    const address = input.showroomAddress === undefined ? (saved.showroomAddress ?? {}) : input.showroomAddress;
    const showPublicAddress = input.showPublicAddress === undefined
        ? saved.showPublicAddress === true
        : input.showPublicAddress;

    if (typeof showPublicAddress !== "boolean") {
        return { error: "Show address in listings must be true or false." };
    }

    if (!address || typeof address !== "object" || Array.isArray(address)) {
        return { error: "Please provide a valid showroom address." };
    }

    const showroomAddress = {};
    for (const [name, limit] of Object.entries(addressLimits)) {
        const value = address[name] === undefined ? "" : address[name];

        if (typeof value !== "string" || value.trim().length > limit) {
            return { error: "Showroom " + name + " must be text up to " + limit + " characters." };
        }

        showroomAddress[name] = value.trim();
    }

    if (showPublicAddress && Object.values(showroomAddress).some(value => !value)) {
        return { error: "Enter the country, city and street to show your showroom address in listings." };
    }

    const addressChanged = input.showroomAddress !== undefined && Object.keys(addressLimits).some(name => {
        const savedValue = saved.showroomAddress?.[name];
        return showroomAddress[name] !== (typeof savedValue === "string" ? savedValue.trim() : "");
    });

    const location = input.showroomLocation;

    if (location !== undefined && location !== null && !isValidShowroomLocation(location)) {
        return { error: "Enter a valid map location. Latitude must be between -90 and 90, and longitude between -180 and 180." };
    }

    const selectedLocation = location === undefined
        ? (addressChanged ? null : saved.showroomLocation)
        : location;
    const showroomLocation = isValidShowroomLocation(selectedLocation)
        ? { lat: selectedLocation.lat, lng: selectedLocation.lng }
        : null;

    return { showroomAddress, showPublicAddress, showroomLocation };
}

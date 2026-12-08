//@ts-nocheck
import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';

import ShowroomMap from '../../components/ShowroomMap/ShowroomMap.jsx';
import useShowroomAddressSearch from '../../hooks/useShowroomAddressSearch.js';
import './MyProfilePage.scss';

function MyProfilePage() {
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [saveError, setSaveError] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isMapOpen, setIsMapOpen] = useState(false);
    const [draftLocation, setDraftLocation] = useState(null);
    const {
        addressMatch, addressSearchError, isSearchingAddress, isLookingUpPin, hasShowroomAddress,
        pinAddress, updatePinAddress, handleFindAddress, handleFindPinAddress, resetAddressSearch
    } = useShowroomAddressSearch(formData?.showroomAddress, setDraftLocation);
    const showroomAddress = pinAddress ?? formData?.showroomAddress;

    useEffect(() => {
        setIsLoading(true);
        setUser(null);
        setError('');
        setFormData(null);

        async function fetchUser() {
            try {
                const response = await fetch('/api/auth/me', {
                    method: 'GET',
                    credentials: 'include'
                });
                const data = await response.json();
                if (!response.ok) {
                    setError(data.message || 'Failed to get user data.');
                    return;
                }
                setUser(data.user);
                setFormData(data.profile);
            } catch (error) {
                setError(error.message || 'Failed to connect with the server. Please try again later.');
            } finally {
                setIsLoading(false);
            }
        }
        fetchUser();
    }, []);

    function handleChange(event) {
        const { name, value } = event.target;

        setIsSuccess(false);

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    }

    function handleLegalAddressChange(event) {
        const { name, value } = event.target;

        setIsSuccess(false);

        setFormData((prev) => ({
            ...prev,
            legalAddress: {
                ...prev.legalAddress,
                [name]: value
            }
        }));
    }

    function handleShowroomChange(event) {
        const { name, value, checked, type } = event.target;

        setIsSuccess(false);

        if (type === 'checkbox') {
            setFormData((prev) => ({ ...prev, showPublicAddress: checked }));
            return;
        }

        if (pinAddress) {
            updatePinAddress(name, value);
            return;
        }

        const addressChanged = (formData.showroomAddress?.[name] ?? '').trim() !== value.trim();

        if (addressChanged) {
            resetAddressSearch();
            setDraftLocation(null);
        }

        setFormData((prev) => ({
            ...prev,
            showroomAddress: { ...prev.showroomAddress, [name]: value },
            showroomLocation: addressChanged ? null : prev.showroomLocation
        }));
    }

    function handleOpenMap() {
        resetAddressSearch();
        setDraftLocation(formData.showroomLocation ?? null);
        setIsMapOpen(true);
    }

    function handleCloseMap() {
        resetAddressSearch();
        setDraftLocation(null);
        setIsMapOpen(false);
    }

    function handlePickLocation(location) {
        setDraftLocation(location);
        handleFindPinAddress(location);
    }

    function handleConfirmPin() {
        if (!draftLocation || isSearchingAddress) return;

        setFormData((prev) => ({
            ...prev,
            showroomAddress: pinAddress ?? prev.showroomAddress,
            showroomLocation: draftLocation
        }));
        setIsSuccess(false);
        handleCloseMap();
    }

    function handleRemovePin() {
        setFormData((prev) => ({ ...prev, showroomLocation: null }));
        setIsSuccess(false);
        handleCloseMap();
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (isMapOpen || isSaving) return;

        setIsSaving(true);
        setSaveError('');
        setIsSuccess(false);

        try {
            let payload;
            if (user.accountType === 'private') {
                payload = {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    phone: formData.phone
                };
            } else if (user.accountType === 'business') {
                payload = {
                    companyName: formData.companyName,
                    contactPhone: formData.contactPhone,
                    registrationNumber: formData.registrationNumber,
                    legalAddress: formData.legalAddress,
                    showroomAddress: formData.showroomAddress ?? { country: '', city: '', street: '' },
                    showPublicAddress: formData.showPublicAddress ?? false,
                    showroomLocation: formData.showroomLocation ?? null
                };
            }

            const response = await fetch('/api/auth/me', {
                method: 'PATCH',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            const data = await response.json();

            if (!response.ok) {
                setSaveError(data.message || 'Failed to update profile data.');
                return;
            }

            setFormData(data.profile);
            setIsSuccess(true);
        } catch (error) {
            setSaveError(error.message || 'Failed to connect with the server. Please try again later.');
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <main className="my-profile">
            <div className="my-profile__inner">
                <div className="my-profile__header">
                    <h1 className="my-profile__title">My Profile</h1>
                    <p className="my-profile__description">Manage your personal information and contact details.</p>
                </div>

                {isLoading ? (
                    <div className="my-profile__state" role="status">
                        <p className="my-profile__state-text">Loading your profile...</p>
                    </div>
                ) : error ? (
                    <div className="my-profile__state" role="alert">
                        <h2 className="my-profile__state-title">Could not load your profile</h2>
                        <p className="my-profile__state-text">{error}</p>
                    </div>
                ) : !user || !formData ? (
                    <div className="my-profile__state">
                        <h2 className="my-profile__state-title">Profile not found</h2>
                        <p className="my-profile__state-text">Your profile information is currently unavailable.</p>
                    </div>
                ) : (
                    <div className="my-profile__content">
                        <section className="my-profile__card" aria-labelledby="profile-account-title">
                            <div className="my-profile__card-header">
                                <h2 className="my-profile__section-title" id="profile-account-title">
                                    Account information
                                </h2>
                                <span className="my-profile__account-type">
                                    {user.accountType === 'business' ? 'Dealer / Business' : 'Private seller'}
                                </span>
                            </div>

                            <div className="my-profile__field">
                                <label className="my-profile__label" htmlFor="profile-email">
                                    Email address
                                </label>
                                <input
                                    className="my-profile__input my-profile__input--readonly"
                                    id="profile-email"
                                    name="email"
                                    type="email"
                                    value={user.email || ''}
                                    autoComplete="email"
                                    readOnly
                                />
                                <p className="my-profile__hint">This email is used to sign in to your account.</p>
                            </div>
                        </section>

                        <section className="my-profile__card" aria-labelledby="profile-details-title">
                            <div className="my-profile__card-header">
                                <h2 className="my-profile__section-title" id="profile-details-title">
                                    {user.accountType === 'business' ? 'Business details' : 'Personal details'}
                                </h2>
                            </div>

                            <form className="my-profile__form" onSubmit={handleSubmit}>
                                {user.accountType === 'private' ? (
                                    <div className="my-profile__fields">
                                        <div className="my-profile__field">
                                            <label className="my-profile__label" htmlFor="profile-first-name">
                                                First name
                                            </label>
                                            <input
                                                className="my-profile__input"
                                                id="profile-first-name"
                                                name="firstName"
                                                type="text"
                                                value={formData.firstName || ''}
                                                onChange={handleChange}
                                                placeholder="Enter your first name"
                                                autoComplete="given-name"
                                                maxLength={80}
                                                required
                                            />
                                        </div>

                                        <div className="my-profile__field">
                                            <label className="my-profile__label" htmlFor="profile-last-name">
                                                Last name
                                            </label>
                                            <input
                                                className="my-profile__input"
                                                id="profile-last-name"
                                                name="lastName"
                                                type="text"
                                                value={formData.lastName || ''}
                                                onChange={handleChange}
                                                placeholder="Enter your last name"
                                                autoComplete="family-name"
                                                maxLength={80}
                                                required
                                            />
                                        </div>

                                        <div className="my-profile__field my-profile__field--full">
                                            <label className="my-profile__label" htmlFor="profile-phone">
                                                Phone number
                                            </label>
                                            <input
                                                className="my-profile__input"
                                                id="profile-phone"
                                                name="phone"
                                                type="tel"
                                                value={formData.phone || ''}
                                                onChange={handleChange}
                                                placeholder="Enter your phone number"
                                                autoComplete="tel"
                                                maxLength={40}
                                            />
                                            <p className="my-profile__hint">
                                                Include your country code, for example +359.
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="my-profile__fields">
                                        <div className="my-profile__field my-profile__field--full">
                                            <label className="my-profile__label" htmlFor="profile-company-name">
                                                Company name
                                            </label>
                                            <input
                                                className="my-profile__input"
                                                id="profile-company-name"
                                                name="companyName"
                                                type="text"
                                                value={formData.companyName || ''}
                                                onChange={handleChange}
                                                placeholder="Enter your company name"
                                                autoComplete="organization"
                                                maxLength={150}
                                                required
                                            />
                                        </div>

                                        <div className="my-profile__field my-profile__field--full">
                                            <label className="my-profile__label" htmlFor="profile-contact-phone">
                                                Contact phone
                                            </label>
                                            <input
                                                className="my-profile__input"
                                                id="profile-contact-phone"
                                                name="contactPhone"
                                                type="tel"
                                                value={formData.contactPhone || ''}
                                                onChange={handleChange}
                                                placeholder="Enter your business phone number"
                                                autoComplete="tel"
                                                maxLength={40}
                                            />
                                            <p className="my-profile__hint">
                                                Include your country code, for example +359.
                                            </p>
                                        </div>

                                        <div className="my-profile__field my-profile__field--full">
                                            <label className="my-profile__label" htmlFor="profile-registration-number">
                                                Registration Number
                                            </label>
                                            <input
                                                className="my-profile__input"
                                                id="profile-registration-number"
                                                name="registrationNumber"
                                                type="text"
                                                value={formData.registrationNumber || ''}
                                                onChange={handleChange}
                                                placeholder="Enter your business registration number"
                                                maxLength={50}
                                            />
                                            <label className="my-profile__label" htmlFor="profile-legal-country">
                                                Country
                                            </label>
                                            <input
                                                className="my-profile__input"
                                                id="profile-legal-country"
                                                name="country"
                                                type="text"
                                                value={formData.legalAddress?.country ?? ''}
                                                onChange={handleLegalAddressChange}
                                                maxLength={100}
                                            />
                                            <label className="my-profile__label" htmlFor="profile-legal-city">
                                                City
                                            </label>
                                            <input
                                                className="my-profile__input"
                                                id="profile-legal-city"
                                                name="city"
                                                type="text"
                                                value={formData.legalAddress?.city ?? ''}
                                                onChange={handleLegalAddressChange}
                                                maxLength={100}
                                            />
                                            <label className="my-profile__label" htmlFor="profile-legal-street">
                                                Street
                                            </label>
                                            <input
                                                className="my-profile__input"
                                                id="profile-legal-street"
                                                name="street"
                                                type="text"
                                                value={formData.legalAddress?.street ?? ''}
                                                onChange={handleLegalAddressChange}
                                                maxLength={200}
                                            />
                                            <p className="my-profile__hint">
                                                Use the registration number and legal address from your company’s
                                                official records.
                                            </p>
                                        </div>

                                        <section
                                            className="my-profile__showroom"
                                            aria-labelledby="profile-showroom-title">
                                            <h3 className="my-profile__showroom-title" id="profile-showroom-title">
                                                Showroom address
                                            </h3>
                                            <div className="my-profile__showroom-fields">
                                                <div className="my-profile__field">
                                                    <label
                                                        className="my-profile__label"
                                                        htmlFor="profile-showroom-country">
                                                        Country
                                                    </label>
                                                    <input
                                                        className="my-profile__input"
                                                        id="profile-showroom-country"
                                                        name="country"
                                                        type="text"
                                                        value={showroomAddress?.country ?? ''}
                                                        onChange={handleShowroomChange}
                                                        autoComplete="section-showroom country-name"
                                                        maxLength={100}
                                                        required={formData.showPublicAddress === true}
                                                    />
                                                </div>
                                                <div className="my-profile__field">
                                                    <label
                                                        className="my-profile__label"
                                                        htmlFor="profile-showroom-city">
                                                        City
                                                    </label>
                                                    <input
                                                        className="my-profile__input"
                                                        id="profile-showroom-city"
                                                        name="city"
                                                        type="text"
                                                        value={showroomAddress?.city ?? ''}
                                                        onChange={handleShowroomChange}
                                                        autoComplete="section-showroom address-level2"
                                                        maxLength={100}
                                                        required={formData.showPublicAddress === true}
                                                    />
                                                </div>
                                                <div className="my-profile__field">
                                                    <label
                                                        className="my-profile__label"
                                                        htmlFor="profile-showroom-street">
                                                        Street
                                                    </label>
                                                    <input
                                                        className="my-profile__input"
                                                        id="profile-showroom-street"
                                                        name="street"
                                                        type="text"
                                                        value={showroomAddress?.street ?? ''}
                                                        onChange={handleShowroomChange}
                                                        autoComplete="section-showroom street-address"
                                                        maxLength={200}
                                                        required={formData.showPublicAddress === true}
                                                    />
                                                </div>
                                            </div>
                                            <div className="my-profile__map-actions">
                                                <button
                                                    type="button"
                                                    className="my-profile__map-button"
                                                    onClick={handleOpenMap}
                                                    aria-expanded={isMapOpen}
                                                    disabled={isMapOpen || isSaving}>
                                                    {formData.showroomLocation ? 'Edit pin on map' : 'Set pin on map'}
                                                </button>
                                                {formData.showroomLocation && !isMapOpen && (
                                                    <button
                                                        type="button"
                                                        className="my-profile__map-button"
                                                        onClick={handleRemovePin}
                                                        disabled={isSaving}>
                                                        Remove pin
                                                    </button>
                                                )}
                                            </div>

                                            {isMapOpen && (
                                                <div className="my-profile__map-editor">
                                                    <div className="my-profile__map-actions">
                                                        <button
                                                            type="button"
                                                            className="my-profile__map-button"
                                                            onClick={handleFindAddress}
                                                            disabled={isSearchingAddress || !hasShowroomAddress}>
                                                            {isLookingUpPin ? 'Looking up pin...' : isSearchingAddress ? 'Finding address...' : 'Find showroom address'}
                                                        </button>
                                                    </div>
                                                    {!hasShowroomAddress && (
                                                        <p className="my-profile__map-message">
                                                            Enter the street and number, city and country to search.
                                                        </p>
                                                    )}
                                                    {addressSearchError && (
                                                        <p className="my-profile__map-message my-profile__map-message--error" role="status">
                                                            {addressSearchError}
                                                        </p>
                                                    )}
                                                    {addressMatch && (
                                                        <p className="my-profile__map-message" role="status">
                                                            {addressMatch.label && <strong>{addressMatch.label}. </strong>}
                                                            {addressMatch.hasHouseNumber
                                                                ? 'Check the suggested pin before confirming.'
                                                                : 'Approximate match. Move the pin to the showroom entrance if needed.'}
                                                        </p>
                                                    )}
                                                    <ShowroomMap
                                                        position={draftLocation}
                                                        focusPosition={addressMatch?.position}
                                                        onPick={handlePickLocation}
                                                    />
                                                    <p className="my-profile__map-message">
                                                        Click or tap the map to place or move the pin.
                                                    </p>
                                                    <div className="my-profile__map-actions">
                                                        <button
                                                            type="button"
                                                            className="my-profile__map-button my-profile__map-button--primary"
                                                            onClick={handleConfirmPin}
                                                            disabled={!draftLocation || isSearchingAddress}>
                                                            Confirm pin
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="my-profile__map-button"
                                                            onClick={handleCloseMap}>
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                            <label
                                                className="my-profile__showroom-checkbox"
                                                htmlFor="profile-show-public-address">
                                                <input
                                                    id="profile-show-public-address"
                                                    name="showPublicAddress"
                                                    type="checkbox"
                                                    checked={formData.showPublicAddress ?? false}
                                                    onChange={handleShowroomChange}
                                                    aria-describedby="profile-showroom-hint"
                                                />
                                                <Check
                                                    className="my-profile__showroom-check"
                                                    size={14}
                                                    strokeWidth={2.8}
                                                    aria-hidden="true"
                                                />
                                                <span>Show address in listings</span>
                                            </label>
                                            <p className="my-profile__hint" id="profile-showroom-hint">
                                                When enabled, the showroom address and any saved pin appear on your listings.
                                            </p>
                                        </section>
                                    </div>
                                )}

                                <div className="my-profile__form-actions">
                                    {saveError && (
                                        <p className="my-profile__error-message" role="alert">
                                            {saveError}
                                        </p>
                                    )}
                                    {isSuccess && (
                                        <p className="my-profile__success-message" role="status">
                                            Profile successfully updated!
                                        </p>
                                    )}
                                    <button type="submit" className="my-profile__submit-btn" disabled={isSaving || isMapOpen}>
                                        {isSaving ? 'Saving...' : 'Save changes'}
                                    </button>
                                </div>
                            </form>
                        </section>
                    </div>
                )}
            </div>
        </main>
    );
}

export default MyProfilePage;

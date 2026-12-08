//@ts-nocheck
import { NavLink } from 'react-router-dom';
import {
    UserRound,
    Building2,
    Check,
    CarFront,
    ShieldCheck,
    ArrowRight,
    ArrowLeft,
    Eye,
    EyeOff,
    AlertCircle,
    CheckCircle2
} from 'lucide-react';
import { useState } from 'react';
import ShowroomMap from '../../components/ShowroomMap/ShowroomMap.jsx';
import useShowroomAddressSearch from '../../hooks/useShowroomAddressSearch.js';
import './Register.scss';

function Register() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const [accountType, setAccountType] = useState('private');
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        companyName: '',
        registrationNumber: '',
        country: '',
        city: '',
        street: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        showroomAddress: { country: '', city: '', street: '' },
        showroomLocation: null,
        showPublicAddress: false
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [errorSequence, setErrorSequence] = useState(0);
    const [success, setSuccess] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isMapOpen, setIsMapOpen] = useState(false);
    const [draftLocation, setDraftLocation] = useState(null);
    const {
        addressMatch, addressSearchError, isSearchingAddress, isLookingUpPin, hasShowroomAddress,
        pinAddress, updatePinAddress, handleFindAddress, handleFindPinAddress, resetAddressSearch
    } = useShowroomAddressSearch(formData?.showroomAddress, setDraftLocation);
    const showroomAddress = pinAddress ?? formData?.showroomAddress;

    function handleChange(event) {
        const { name, value } = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    }

    function handleShowroomChange(event) {
        const { name, value, checked, type } = event.target;

        if (type === 'checkbox') {
            setFormData((prev) => ({ ...prev, showPublicAddress: checked }));
            return;
        }

        if (pinAddress) {
            updatePinAddress(name, value);
            return;
        }

        const addressChanged = formData.showroomAddress[name].trim() !== value.trim();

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
        setDraftLocation(formData.showroomLocation);
        setIsMapOpen(true);
    }

    function handleCloseMap() {
        resetAddressSearch();
        setIsMapOpen(false);
        setDraftLocation(null);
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
        handleCloseMap();
    }

    function handleRemovePin() {
        setFormData((prev) => ({ ...prev, showroomLocation: null }));
    }

    function handleBack() {
        handleCloseMap();
        setStep(1);
    }

    function showError(message) {
        setError(message);
        setErrorSequence((prev) => prev + 1);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (isMapOpen || isSubmitting) return;

        setError('');
        if (accountType === 'private') {
            if (!formData.firstName.trim() || !formData.lastName.trim()) {
                showError('Please enter your first and last name.');
                return;
            }
        } else if (accountType === 'business') {
            if (
                !formData.companyName.trim() ||
                !formData.registrationNumber.trim() ||
                !formData.country.trim() ||
                !formData.city.trim() ||
                !formData.street.trim()
            ) {
                showError('Please complete all company details.');
                return;
            }

            const { country, city, street } = formData.showroomAddress;

            if (formData.showPublicAddress && (!country.trim() || !city.trim() || !street.trim())) {
                showError('Enter the country, city and street to show your showroom address in listings.');
                return;
            }
        }
        if (!emailRegex.test(formData.email.trim())) {
            showError('Please enter a valid email address.');
            return;
        }
        if (formData.password.length < 8 || formData.confirmPassword.length < 8) {
            showError('Passwords must contain at least 8 symbols.');
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            showError('Passwords do not match.');
            return;
        }

        const normalizedPhone = formData.phone.replace(/[\s()-]/g, '');

        if (!formData.phone) {
            showError('Please enter a phone number.');
            return;
        }

        if (!/^\+?\d{7,15}$/.test(normalizedPhone)) {
            showError('Enter a valid phone number.');
            return;
        }

        console.log('Validation passed');
        let payload;
        if (accountType === 'private') {
            payload = {
                accountType: 'private',
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                email: formData.email.trim(),
                phone: normalizedPhone,
                password: formData.password
            };
        } else if (accountType === 'business') {
            payload = {
                accountType: 'business',
                companyName: formData.companyName.trim(),
                registrationNumber: formData.registrationNumber.trim(),
                legalAddress: {
                    country: formData.country.trim(),
                    city: formData.city.trim(),
                    street: formData.street.trim()
                },
                showroomAddress: formData.showroomAddress,
                showroomLocation: formData.showroomLocation,
                showPublicAddress: formData.showPublicAddress,
                email: formData.email.trim(),
                contactPhone: normalizedPhone,
                password: formData.password
            };
        }
        setIsSubmitting(true);
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            const data = await response.json();
            if (!response.ok) {
                showError(data.message || 'Registration failed.');
                return;
            }
            setSuccess(true);
        } catch (error) {
            console.error('Registration error:', error);
            showError('Unable to connect to the server. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="register">
            <div className="register__inner">
                <aside className="register__visual">
                    <div className="register__visual-content">
                        <h2 className="register__visual-title">Find your next car. Drive your future.</h2>
                        <ul className="register__features">
                            <li className="register__feature">
                                <CarFront size={20} aria-hidden="true" />
                                <span>Explore thousands of vehicles</span>
                            </li>
                            <li className="register__feature">
                                <ShieldCheck size={20} aria-hidden="true" />
                                <span>Connect with trusted sellers</span>
                            </li>
                            <li className="register__feature">
                                <CheckCircle2 size={20} aria-hidden="true" />
                                <span>Buy and sell with confidence</span>
                            </li>
                        </ul>
                    </div>
                </aside>
                <section className="register__content" aria-labelledby="register-heading">
                    <ol className="register__progress" aria-label="Registration progress">
                        <li
                            className={`register__progress-step ${step === 1 ? 'register__progress-step--active' : 'register__progress-step--completed'}`}
                            aria-current={step === 1 ? 'step' : undefined}>
                            <span className="register__progress-number">{step === 2 ? <Check size={16} /> : '1'}</span>
                            <span className="register__progress-label">Account type</span>
                        </li>
                        <li
                            className={`register__progress-step ${step === 2 ? 'register__progress-step--active' : ''}`}
                            aria-current={step === 2 ? 'step' : undefined}>
                            <span className="register__progress-number">2</span>
                            <span className="register__progress-label">Details</span>
                        </li>
                    </ol>
                    <div className="register__header">
                        <h1 id="register-heading" className="register__heading">
                            Create an account
                        </h1>
                        <p className="register__description">
                            {step === 1
                                ? 'Choose your account type to continue.'
                                : accountType === 'private'
                                  ? 'Enter your personal details.'
                                  : 'Enter your company details.'}
                        </p>
                    </div>
                    {step === 1 ? (
                        <div className="register__step-one">
                            <div className="register__options" role="group" aria-label="Account type">
                                <button
                                    type="button"
                                    className={`register__option ${accountType === 'private' ? 'register__option--active' : ''}`}
                                    aria-pressed={accountType === 'private'}
                                    onClick={() => setAccountType('private')}>
                                    <span className="register__option-icon">
                                        <UserRound size={28} aria-hidden="true" />
                                    </span>
                                    <span className="register__option-title">Private seller</span>
                                    <span className="register__option-description">
                                        Buy or sell vehicles as an individual.
                                    </span>
                                    <span className="register__option-check">
                                        <Check size={15} aria-hidden="true" />
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    className={`register__option ${accountType === 'business' ? 'register__option--active' : ''}`}
                                    aria-pressed={accountType === 'business'}
                                    onClick={() => setAccountType('business')}>
                                    <span className="register__option-icon">
                                        <Building2 size={28} aria-hidden="true" />
                                    </span>
                                    <span className="register__option-title">Business / Dealer</span>
                                    <span className="register__option-description">
                                        Manage vehicle listings on behalf of your company.
                                    </span>
                                    <span className="register__option-check">
                                        <Check size={15} aria-hidden="true" />
                                    </span>
                                </button>
                            </div>
                            <button type="button" className="register__continue" onClick={() => setStep(2)}>
                                <span>Continue</span>
                                <ArrowRight size={18} aria-hidden="true" />
                            </button>
                        </div>
                    ) : success ? (
                        <div className="register__success" role="status">
                            <span className="register__success-icon">
                                <svg
                                    className="register__success-icon-svg"
                                    viewBox="0 0 80 80"
                                    aria-hidden="true"
                                    focusable="false">
                                    <circle className="register__success-icon-bg" cx="40" cy="40" r="32" />
                                    <circle className="register__success-icon-ring" cx="40" cy="40" r="32" />
                                    <path className="register__success-icon-check" d="M27 41.5 L36 50.5 L53 33" />
                                </svg>
                            </span>
                            <h2 className="register__success-title">Account created successfully!</h2>
                            <p className="register__success-description">
                                Your AutoMarket account is ready. You can now sign in.
                            </p>
                            <NavLink to="/login" className="register__continue">
                                Go to login
                            </NavLink>
                        </div>
                    ) : (
                        <form className="register__form" onSubmit={handleSubmit} noValidate>
                            <div className="register__form-fields">
                                {accountType === 'private' ? (
                                    <>
                                        <div className="register__field">
                                            <label htmlFor="firstName" className="register__label">
                                                First name *
                                            </label>
                                            <input
                                                id="firstName"
                                                name="firstName"
                                                type="text"
                                                className="register__input"
                                                value={formData.firstName}
                                                onChange={handleChange}
                                                placeholder="Enter your first name"
                                                autoComplete="given-name"
                                                required
                                            />
                                        </div>

                                        <div className="register__field">
                                            <label htmlFor="lastName" className="register__label">
                                                Last name *
                                            </label>
                                            <input
                                                id="lastName"
                                                name="lastName"
                                                type="text"
                                                className="register__input"
                                                value={formData.lastName}
                                                onChange={handleChange}
                                                placeholder="Enter your last name"
                                                autoComplete="family-name"
                                                required
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="register__field">
                                            <label htmlFor="companyName" className="register__label">
                                                Company name *
                                            </label>
                                            <input
                                                id="companyName"
                                                name="companyName"
                                                type="text"
                                                className="register__input"
                                                value={formData.companyName}
                                                onChange={handleChange}
                                                placeholder="Enter company name"
                                                autoComplete="organization"
                                                required
                                            />
                                        </div>
                                        <div className="register__field">
                                            <label htmlFor="registrationNumber" className="register__label">
                                                Registration number *
                                            </label>
                                            <input
                                                id="registrationNumber"
                                                name="registrationNumber"
                                                type="text"
                                                className="register__input"
                                                value={formData.registrationNumber}
                                                onChange={handleChange}
                                                placeholder="Registration number"
                                                required
                                            />
                                        </div>

                                        <div className="register__field register__field--legal">
                                            <label htmlFor="country" className="register__label">
                                                Country *
                                            </label>
                                            <input
                                                id="country"
                                                name="country"
                                                type="text"
                                                className="register__input"
                                                value={formData.country}
                                                onChange={handleChange}
                                                placeholder="Bulgaria"
                                                autoComplete="country-name"
                                                required
                                            />
                                        </div>

                                        <div className="register__field register__field--legal">
                                            <label htmlFor="city" className="register__label">
                                                City *
                                            </label>
                                            <input
                                                id="city"
                                                name="city"
                                                type="text"
                                                className="register__input"
                                                value={formData.city}
                                                onChange={handleChange}
                                                placeholder="Varna"
                                                autoComplete="address-level2"
                                                required
                                            />
                                        </div>

                                        <div className="register__field register__field--full register__field--legal">
                                            <label htmlFor="street" className="register__label">
                                                Legal address *
                                            </label>
                                            <input
                                                id="street"
                                                name="street"
                                                type="text"
                                                className="register__input"
                                                value={formData.street}
                                                onChange={handleChange}
                                                placeholder="Street and number"
                                                autoComplete="street-address"
                                                required
                                            />
                                        </div>

                                        <section className="register__showroom" aria-labelledby="showroom-title">
                                            <h2 className="register__showroom-title" id="showroom-title">
                                                Showroom address
                                            </h2>
                                            <div className="register__showroom-fields">
                                                <div className="register__field">
                                                    <label htmlFor="showroom-country" className="register__label">
                                                        Country
                                                    </label>
                                                    <input
                                                        id="showroom-country"
                                                        name="country"
                                                        type="text"
                                                        className="register__input"
                                                        value={showroomAddress?.country ?? ''}
                                                        onChange={handleShowroomChange}
                                                        placeholder="Showroom country"
                                                        autoComplete="section-showroom country-name"
                                                        maxLength={100}
                                                        required={formData.showPublicAddress}
                                                    />
                                                </div>

                                                <div className="register__field">
                                                    <label htmlFor="showroom-city" className="register__label">
                                                        City
                                                    </label>
                                                    <input
                                                        id="showroom-city"
                                                        name="city"
                                                        type="text"
                                                        className="register__input"
                                                        value={showroomAddress?.city ?? ''}
                                                        onChange={handleShowroomChange}
                                                        placeholder="Showroom city"
                                                        autoComplete="section-showroom address-level2"
                                                        maxLength={100}
                                                        required={formData.showPublicAddress}
                                                    />
                                                </div>

                                                <div className="register__field register__field--full">
                                                    <label htmlFor="showroom-street" className="register__label">
                                                        Street
                                                    </label>
                                                    <input
                                                        id="showroom-street"
                                                        name="street"
                                                        type="text"
                                                        className="register__input"
                                                        value={showroomAddress?.street ?? ''}
                                                        onChange={handleShowroomChange}
                                                        placeholder="Street and number"
                                                        autoComplete="section-showroom street-address"
                                                        maxLength={200}
                                                        required={formData.showPublicAddress}
                                                    />
                                                </div>
                                            </div>
                                            <div className="register__showroom-map">
                                                {isMapOpen ? (
                                                    <>
                                                        <div className="register__showroom-map-actions">
                                                            <button
                                                                type="button"
                                                                className="register__showroom-map-button"
                                                                onClick={handleFindAddress}
                                                                disabled={!hasShowroomAddress || isSearchingAddress}>
                                                                {isLookingUpPin ? 'Looking up pin...' : isSearchingAddress ? 'Finding address...' : 'Find showroom address'}
                                                            </button>
                                                        </div>
                                                        {!hasShowroomAddress && (
                                                            <p className="register__showroom-map-hint">
                                                                Enter the street and number, city and country to search.
                                                            </p>
                                                        )}
                                                        {addressSearchError && (
                                                            <p className="register__showroom-map-hint register__showroom-map-hint--error" role="status">
                                                                {addressSearchError}
                                                            </p>
                                                        )}
                                                        {addressMatch && (
                                                            <p className="register__showroom-map-hint" role="status">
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
                                                        <p className="register__showroom-map-hint">Click or tap the map to place the pin at your showroom.</p>
                                                        <div className="register__showroom-map-actions">
                                                            <button
                                                                type="button"
                                                                className="register__showroom-map-button register__showroom-map-button--primary"
                                                                onClick={handleConfirmPin}
                                                                disabled={!draftLocation || isSearchingAddress}>
                                                                Confirm pin
                                                            </button>
                                                            <button type="button" className="register__showroom-map-button" onClick={handleCloseMap}>Cancel</button>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="register__showroom-map-actions">
                                                        <button type="button" className="register__showroom-map-button" onClick={handleOpenMap}>
                                                            {formData.showroomLocation ? 'Edit pin on map' : 'Set pin on map'}
                                                        </button>
                                                        {formData.showroomLocation && (
                                                            <button type="button" className="register__showroom-map-button" onClick={handleRemovePin}>Remove pin</button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="register__showroom-visibility">
                                                <label
                                                    className="register__showroom-checkbox"
                                                    htmlFor="show-public-address">
                                                    <input
                                                        id="show-public-address"
                                                        name="showPublicAddress"
                                                        type="checkbox"
                                                        checked={formData.showPublicAddress ?? false}
                                                        onChange={handleShowroomChange}
                                                        aria-describedby="show-public-address-hint"
                                                    />
                                                    <Check
                                                        className="register__showroom-check"
                                                        size={14}
                                                        strokeWidth={2.8}
                                                        aria-hidden="true"
                                                    />
                                                    <span>Show address in listings</span>
                                                </label>
                                                <p className="register__showroom-hint" id="show-public-address-hint">
                                                    When enabled, this address appears on your listings.
                                                </p>
                                            </div>
                                        </section>
                                    </>
                                )}
                                <div className="register__field register__field--full register__field--email">
                                    <label htmlFor="email" className="register__label">
                                        Email address *
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        className="register__input"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                                <div className="register__field register__field--full register__field--phone">
                                    <label htmlFor="phone" className="register__label">
                                        Phone number *
                                    </label>
                                    <input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        className="register__input"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="+359(877)xxxxxx"
                                        autoComplete="tel"
                                        maxLength={40}
                                        required
                                    />
                                </div>
                                <div className="register__field register__field--full register__field--password">
                                    <label htmlFor="password" className="register__label">
                                        Password *
                                    </label>
                                    <div className="register__input-wrapper">
                                        <input
                                            id="password"
                                            name="password"
                                            type={showPassword ? 'text' : 'password'}
                                            className="register__input"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="Create a password"
                                            autoComplete="new-password"
                                            minLength={8}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="register__password-toggle"
                                            onClick={() => setShowPassword(!showPassword)}
                                            aria-label={showPassword ? 'Hide password' : 'Show password'}>
                                            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                        </button>
                                    </div>
                                    <span className="register__hint">Minimum 8 characters</span>
                                </div>
                                <div className="register__field register__field--full register__field--password">
                                    <label htmlFor="confirmPassword" className="register__label">
                                        Confirm password *
                                    </label>
                                    <div className="register__input-wrapper">
                                        <input
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            className="register__input"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            placeholder="Repeat password"
                                            autoComplete="new-password"
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="register__password-toggle"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            aria-label={
                                                showConfirmPassword
                                                    ? 'Hide confirmation password'
                                                    : 'Show confirmation password'
                                            }>
                                            {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            {error && (
                                <p className="register__error" role="alert" key={errorSequence}>
                                    <AlertCircle size={18} className="register__error-icon" aria-hidden="true" />
                                    <span className="register__error-text">{error}</span>
                                </p>
                            )}
                            <button type="submit" className="register__continue" disabled={isSubmitting || isMapOpen}>
                                {isSubmitting ? 'Creating account...' : 'Create account'}
                            </button>
                            <button type="button" className="register__back" onClick={handleBack}>
                                <ArrowLeft size={17} aria-hidden="true" />
                                <span>Back</span>
                            </button>
                        </form>
                    )}
                    {!success && (
                        <p className="register__login">
                            Already have an account? <NavLink to="/login">Log in</NavLink>
                        </p>
                    )}
                </section>
            </div>
        </main>
    );
}
export default Register;

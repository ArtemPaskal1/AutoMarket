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
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [errorSequence, setErrorSequence] = useState(0);
    const [success, setSuccess] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    function handleChange(event) {
        const { name, value } = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    }
    function showError(message) {
        setError(message);
        setErrorSequence((prev) => prev + 1);
    }
    async function handleSubmit(event) {
        event.preventDefault();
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
        console.log('Validation passed');
        let payload;
        if (accountType === 'private') {
            payload = {
                accountType: 'private',
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                email: formData.email.trim(),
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
                email: formData.email.trim(),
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
                                        <div className="register__field register__field--full">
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
                                        <div className="register__field register__field--full">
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
                                                placeholder="Enter company registration number"
                                                required
                                            />
                                        </div>
                                        <div className="register__field">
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
                                        <div className="register__field">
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
                                        <div className="register__field register__field--full">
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
                                                placeholder="Street and building number"
                                                autoComplete="street-address"
                                                required
                                            />
                                        </div>
                                    </>
                                )}
                                <div className="register__field register__field--full">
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
                                <div className="register__field register__field--full">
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
                                <div className="register__field register__field--full">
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
                                            placeholder="Repeat your password"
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
                            <button type="submit" className="register__continue" disabled={isSubmitting}>
                                {isSubmitting ? 'Creating account...' : 'Create account'}
                            </button>
                            <button type="button" className="register__back" onClick={() => setStep(1)}>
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

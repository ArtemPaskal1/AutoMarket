//@ts-nocheck
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowLeft, LockKeyhole, CheckCircle2, CarFront, ShieldCheck } from 'lucide-react';
import './ForgotPassword.scss';
function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const trimmedEmail = email.trim();
        if (!trimmedEmail) {
            setError('Please enter your email address.');
            return;
        }
        if (!emailRegex.test(trimmedEmail)) {
            setError('Please enter a valid email address.');
            return;
        }
        const payload = { email: trimmedEmail };
        try {
            setIsSubmitting(true);
            const response = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            if (!response.ok) {
                setError('Something went wrong. Please try again.');
                return;
            }
            setIsSuccess(true);
        } catch (error) {
            console.error('Forgot password request failed:', error);
            setError('Unable to connect to the server. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }
    return (
        <main className="forgot-password">
            <div className="forgot-password__inner">
                <aside className="forgot-password__visual">
                    <div className="forgot-password__visual-content">
                        <span className="forgot-password__eyebrow">YOUR NEXT JOURNEY STARTS HERE</span>
                        <h2 className="forgot-password__visual-title">
                            Find your next car.
                            <br />
                            Drive your future.
                        </h2>
                        <p className="forgot-password__visual-description">
                            Your AutoMarket account keeps your journey moving, from saved favorites to your next
                            listing.
                        </p>
                        <ul className="forgot-password__features">
                            <li className="forgot-password__feature">
                                <CarFront size={20} aria-hidden="true" />
                                <span>Explore thousands of vehicles</span>
                            </li>
                            <li className="forgot-password__feature">
                                <ShieldCheck size={20} aria-hidden="true" />
                                <span>Connect with trusted sellers</span>
                            </li>
                            <li className="forgot-password__feature">
                                <CheckCircle2 size={20} aria-hidden="true" />
                                <span>Buy and sell with confidence</span>
                            </li>
                        </ul>
                    </div>
                </aside>
                <section className="forgot-password__content" aria-labelledby="forgot-password-heading">
                    <NavLink to="/login" className="forgot-password__back">
                        <ArrowLeft className="forgot-password__back-icon" size={18} />
                        <span className="forgot-password__back-text">Back to Sign In</span>
                    </NavLink>
                    {!isSuccess && (
                        <>
                            <div className="forgot-password__header">
                                <div className="forgot-password__icon">
                                    <LockKeyhole size={26} aria-hidden="true" />
                                </div>
                                <h1 className="forgot-password__title" id="forgot-password-heading">
                                    Forgot your password?
                                </h1>
                                <p className="forgot-password__description">
                                    Enter your email address and we'll send you a link to reset your password.
                                </p>
                            </div>
                            <form className="forgot-password__form" onSubmit={handleSubmit} noValidate>
                                <div className="forgot-password__field">
                                    <label className="forgot-password__label" htmlFor="forgot-password-email">
                                        Email address
                                    </label>
                                    <input
                                        className="forgot-password__input"
                                        id="forgot-password-email"
                                        name="email"
                                        type="email"
                                        placeholder="Enter your email address"
                                        autoComplete="email"
                                        value={email}
                                        onChange={(event) => {
                                            setEmail(event.target.value);
                                            setError('');
                                        }}
                                        required
                                    />
                                </div>
                                {error && (
                                    <div className="forgot-password__error" role="alert">
                                        <span className="forgot-password__error-icon">!</span>
                                        <span className="forgot-password__error-text">{error}</span>
                                    </div>
                                )}
                                <button className="forgot-password__submit" type="submit" disabled={isSubmitting}>
                                    <span className="forgot-password__submit-text">
                                        {isSubmitting ? 'Sending...' : 'Send reset link'}
                                    </span>
                                </button>
                            </form>
                        </>
                    )}
                    {isSuccess && (
                        <div className="forgot-password__success" role="status">
                            <div className="forgot-password__success-icon">
                                <CheckCircle2 size={28} aria-hidden="true" />
                            </div>
                            <h1 className="forgot-password__success-title" id="forgot-password-heading">
                                Check your email
                            </h1>
                            <p className="forgot-password__success-description">
                                If an account exists with this email address, you'll receive a password reset link
                                shortly.
                            </p>
                            <p className="forgot-password__success-hint">Please check your inbox and spam folder.</p>
                        </div>
                    )}
                    <div className="forgot-password__footer">
                        <span className="forgot-password__footer-text">Remember your password?</span>
                        <NavLink to="/login" className="forgot-password__login-link">
                            Sign in
                        </NavLink>
                    </div>
                </section>
            </div>
        </main>
    );
}
export default ForgotPassword;

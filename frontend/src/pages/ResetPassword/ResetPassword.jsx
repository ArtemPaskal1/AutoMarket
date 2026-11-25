//@ts-nocheck
import { NavLink, useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { ArrowLeft, LockKeyhole, CheckCircle2, CarFront, ShieldCheck, Eye, EyeOff, AlertCircle } from 'lucide-react';

import './ResetPassword.scss';

function ResetPassword() {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [searchParams] = useSearchParams();

    const token = searchParams.get('token');

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');

        if (!token) {
            setError('Invalid or missing reset link.');
            return;
        }

        if (!password) {
            setError('Please enter a new password.');
            return;
        }

        if (!confirmPassword) {
            setError('Please confirm your password.');
            return;
        }

        if (password.length < 8) {
            setError('Password must contain at least 8 characters.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        const payload = {
            token,
            password
        };

        try {
            setIsSubmitting(true);

            const response = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                setError('Failed to reset password. Please request a new link or try again.');
                return;
            }

            setIsSuccess(true);
        } catch (error) {
            console.error('Reset password error:', error);
            setError('Failed to connect with the server. Please try again later.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="reset-password">
            <div className="reset-password__inner">
                <aside className="reset-password__visual">
                    <div className="reset-password__visual-content">
                        <h2 className="reset-password__visual-title">
                            Find your next car.
                            <br />
                            Drive your future.
                        </h2>

                        <ul className="reset-password__features">
                            <li className="reset-password__feature">
                                <CarFront size={20} aria-hidden="true" />
                                <span>Explore thousands of vehicles</span>
                            </li>

                            <li className="reset-password__feature">
                                <ShieldCheck size={20} aria-hidden="true" />
                                <span>Connect with trusted sellers</span>
                            </li>

                            <li className="reset-password__feature">
                                <CheckCircle2 size={20} aria-hidden="true" />
                                <span>Buy and sell with confidence</span>
                            </li>
                        </ul>
                    </div>
                </aside>

                <section className="reset-password__content">
                    <NavLink to="/login" className="reset-password__back">
                        <ArrowLeft className="reset-password__back-icon" size={18} />
                        <span className="reset-password__back-text">Back to Sign In</span>
                    </NavLink>

                    {!token ? (
                        <div className="reset-password__invalid">
                            <div className="reset-password__invalid-icon">
                                <AlertCircle size={28} aria-hidden="true" />
                            </div>

                            <h1 className="reset-password__invalid-title">Invalid or missing reset link</h1>

                            <p className="reset-password__invalid-description">
                                This password reset link is invalid or has expired. Please request a new one.
                            </p>

                            <NavLink to="/forgot-password" className="reset-password__request-link">
                                Request a new link
                            </NavLink>
                        </div>
                    ) : isSuccess ? (
                        <div className="reset-password__success" role="status">
                            <div className="reset-password__success-icon">
                                <CheckCircle2 size={28} aria-hidden="true" />
                            </div>

                            <h1 className="reset-password__success-title">Password updated!</h1>

                            <p className="reset-password__success-description">
                                Your password has been successfully reset. You can now sign in with your new password.
                            </p>

                            <NavLink to="/login" className="reset-password__success-link">
                                Go to Sign In
                            </NavLink>
                        </div>
                    ) : (
                        <>
                            <div className="reset-password__header">
                                <div className="reset-password__icon">
                                    <LockKeyhole size={26} aria-hidden="true" />
                                </div>

                                <h1 className="reset-password__title">Create a new password</h1>

                                <p className="reset-password__description">
                                    Enter a new password below to regain access to your AutoMarket account.
                                </p>
                            </div>

                            <form className="reset-password__form" noValidate onSubmit={handleSubmit}>
                                <div className="reset-password__field">
                                    <label className="reset-password__label" htmlFor="reset-password-new">
                                        New password
                                    </label>

                                    <div className="reset-password__input-wrapper">
                                        <input
                                            className="reset-password__input"
                                            id="reset-password-new"
                                            name="password"
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="Enter your new password"
                                            autoComplete="new-password"
                                            minLength={8}
                                            value={password}
                                            onChange={(event) => {
                                                setPassword(event.target.value);
                                                setError('');
                                            }}
                                            required
                                        />

                                        <button
                                            className="reset-password__password-toggle"
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                                            aria-pressed={showPassword}>
                                            {showPassword ? (
                                                <EyeOff size={19} aria-hidden="true" />
                                            ) : (
                                                <Eye size={19} aria-hidden="true" />
                                            )}
                                        </button>
                                    </div>

                                    <span className="reset-password__hint">Minimum 8 characters</span>
                                </div>

                                <div className="reset-password__field">
                                    <label className="reset-password__label" htmlFor="reset-password-confirm">
                                        Confirm password
                                    </label>

                                    <div className="reset-password__input-wrapper">
                                        <input
                                            className="reset-password__input"
                                            id="reset-password-confirm"
                                            name="confirmPassword"
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            placeholder="Repeat your new password"
                                            autoComplete="new-password"
                                            value={confirmPassword}
                                            onChange={(event) => {
                                                setConfirmPassword(event.target.value);
                                                setError('');
                                            }}
                                            required
                                        />

                                        <button
                                            className="reset-password__password-toggle"
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            aria-label={
                                                showConfirmPassword
                                                    ? 'Hide confirmation password'
                                                    : 'Show confirmation password'
                                            }
                                            aria-pressed={showConfirmPassword}>
                                            {showConfirmPassword ? (
                                                <EyeOff size={19} aria-hidden="true" />
                                            ) : (
                                                <Eye size={19} aria-hidden="true" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {error && (
                                    <div className="reset-password__error" role="alert">
                                        <AlertCircle
                                            className="reset-password__error-icon"
                                            size={18}
                                            aria-hidden="true"
                                        />

                                        <span className="reset-password__error-text">{error}</span>
                                    </div>
                                )}

                                <button className="reset-password__submit" type="submit" disabled={isSubmitting}>
                                    <span className="reset-password__submit-text">
                                        {isSubmitting ? 'Resetting...' : 'Reset password'}
                                    </span>
                                </button>
                            </form>
                        </>
                    )}

                    <div className="reset-password__footer">
                        <span className="reset-password__footer-text">Remember your password?</span>

                        <NavLink to="/login" className="reset-password__login-link">
                            Sign in
                        </NavLink>
                    </div>
                </section>
            </div>
        </main>
    );
}

export default ResetPassword;

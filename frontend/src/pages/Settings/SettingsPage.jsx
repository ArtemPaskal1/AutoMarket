//@ts-nocheck

import { useContext, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext.jsx';
import './SettingsPage.scss';

function SettingsPage() {
    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [errorAttempt, setErrorAttempt] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const { user, isLoading, loginUser } = useContext(AuthContext);

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
        setError('');
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setErrorAttempt((prev) => prev + 1);
        setError('');
        setIsSuccess(false);

        if (!formData.currentPassword || !formData.newPassword || !formData.confirmPassword) {
            setError('Please fill in all fields.');
            return;
        }

        const currentPasswordLength = new TextEncoder().encode(formData.currentPassword).length;
        const newPasswordLength = new TextEncoder().encode(formData.newPassword).length;

        if (newPasswordLength < 8) {
            setError('The new password is too short. Please add more characters.');
            return;
        }

        if (newPasswordLength > 72) {
            setError('The new password is too long. Please choose a shorter password.');
            return;
        }

        if (currentPasswordLength > 72) {
            setError('The current password is too long. Please check that you entered it correctly.');
            return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (formData.newPassword === formData.currentPassword) {
            setError('New password must be different from your current password.');
            return;
        }

        const payload = {
            currentPassword: formData.currentPassword,
            newPassword: formData.newPassword
        };

        try {
            setIsSubmitting(true);

            const response = await fetch('/api/auth/change-password', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || 'Failed to change password.');
                return;
            }

            setFormData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
            setIsSuccess(true);
            loginUser(null);
        } catch (error) {
            setError('Failed to connect with the server. Please try again later.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="settings">
            <div className="settings__inner">
                <div className="settings__header">
                    <h1 className="settings__title">Settings</h1>
                    <p className="settings__description">Manage your account security and preferences.</p>
                </div>

                {isLoading ? (
                    <div className="settings__state" role="status">
                        <p className="settings__state-text">Loading your account...</p>
                    </div>
                ) : isSuccess ? (
                    <div className="settings__state">
                        <div className="settings__success" role="status">
                            <span className="settings__success-icon">
                                <svg
                                    className="settings__success-icon-svg"
                                    viewBox="0 0 80 80"
                                    aria-hidden="true"
                                    focusable="false">
                                    <circle className="settings__success-icon-bg" cx="40" cy="40" r="32" />
                                    <circle className="settings__success-icon-ring" cx="40" cy="40" r="32" />
                                    <path className="settings__success-icon-check" d="M27 41.5 L36 50.5 L53 33" />
                                </svg>
                            </span>
                            <h2 className="settings__state-title">Password changed</h2>
                            <p className="settings__state-text">
                                Your password has been updated. Please sign in again with your new password.
                            </p>
                        </div>
                        <NavLink to="/login" className="settings__login-link">
                            Sign in
                        </NavLink>
                    </div>
                ) : !user ? (
                    <div className="settings__state">
                        <h2 className="settings__state-title">Sign in to continue</h2>
                        <p className="settings__state-text">Please sign in to manage your account settings.</p>
                        <NavLink to="/login" className="settings__login-link">
                            Sign in
                        </NavLink>
                    </div>
                ) : (
                    <section className="settings__card" aria-labelledby="settings-password-title">
                        <div className="settings__card-header">
                            <h2 className="settings__section-title" id="settings-password-title">
                                Change password
                            </h2>
                            <p className="settings__section-description">
                                Enter your current password and choose a new one.
                            </p>
                        </div>

                        <form className="settings__form" onSubmit={handleSubmit} noValidate>
                            <div className="settings__field">
                                <label className="settings__label" htmlFor="settings-current-password">
                                    Current password
                                </label>
                                <input
                                    className="settings__input"
                                    id="settings-current-password"
                                    name="currentPassword"
                                    type="password"
                                    autoComplete="current-password"
                                    placeholder="Enter your current password"
                                    value={formData.currentPassword}
                                    onChange={handleChange}
                                    disabled={isSubmitting}
                                    required
                                />
                            </div>

                            <div className="settings__field">
                                <label className="settings__label" htmlFor="settings-new-password">
                                    New password
                                </label>
                                <input
                                    className="settings__input"
                                    id="settings-new-password"
                                    name="newPassword"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="Enter your new password"
                                    value={formData.newPassword}
                                    onChange={handleChange}
                                    disabled={isSubmitting}
                                    required
                                />
                            </div>

                            <div className="settings__field">
                                <label className="settings__label" htmlFor="settings-confirm-password">
                                    Confirm new password
                                </label>
                                <input
                                    className="settings__input"
                                    id="settings-confirm-password"
                                    name="confirmPassword"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="Repeat your new password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    disabled={isSubmitting}
                                    required
                                />
                            </div>

                            <p className="settings__notice">
                                After changing your password, you will need to sign in again on all devices.
                            </p>

                            {error ? (
                                <div className="settings__error" role="alert" key={errorAttempt}>
                                    <span className="settings__error-icon" aria-hidden="true">
                                        !
                                    </span>
                                    <p className="settings__error-text">{error}</p>
                                </div>
                            ) : null}

                            <div className="settings__form-actions">
                                <button className="settings__submit" type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? 'Saving...' : 'Change password'}
                                </button>
                            </div>
                        </form>
                    </section>
                )}
            </div>
        </main>
    );
}

export default SettingsPage;

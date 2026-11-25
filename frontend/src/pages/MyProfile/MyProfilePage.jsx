//@ts-nocheck
import './MyProfilePage.scss';
import { useEffect, useState } from 'react';

function MyProfilePage() {
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(''); // Ошибка загрузки профиля
    const [saveError, setSaveError] = useState(''); // Отдельная ошибка сохранения
    const [isSaving, setIsSaving] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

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

        // Сбрасываем статус успешного сохранения при изменении полей
        setIsSuccess(false);

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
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
                    contactPhone: formData.contactPhone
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
                                    <button type="submit" className="my-profile__submit-btn" disabled={isSaving}>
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

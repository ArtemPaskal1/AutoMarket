import { Link } from 'react-router-dom';

function PriceContactStep({
    formData,
    setFormData,
    errors,
    isDealer,
    profilePhone,
    contactLoadError,
    showroomAddress
}) {
    const phoneError = isDealer || formData.showPhone ? errors.phone : '';
    const missingPhoneHint = contactLoadError || (
        <>
            Add a valid phone number in <Link to="/profile">My Profile</Link> to show it on your listing.
        </>
    );

    return (
        <section className="price-contact">
            <h2 className="price-contact__title">Price & Contact</h2>
            <p className="price-contact__description">
                Set your asking price and provide contact details so potential buyers can reach you.
            </p>

            <div className="price-contact__fields">
                <div className="price-contact__field">
                    <label htmlFor="price">Asking Price *</label>
                    <input
                        id="price"
                        type="number"
                        min={1}
                        placeholder="e.g. 24500"
                        value={formData.price}
                        aria-invalid={Boolean(errors.price)}
                        aria-describedby={errors.price ? 'price-error' : undefined}
                        onChange={(event) =>
                            setFormData((prev) => ({
                                ...prev,
                                price: event.target.value
                            }))
                        }
                    />
                    {errors.price && (
                        <span id="price-error" className="price-contact__error" role="alert">
                            {errors.price}
                        </span>
                    )}
                </div>

                <div className="price-contact__field">
                    <label htmlFor="currency">Currency *</label>
                    <select
                        id="currency"
                        value={formData.currency}
                        aria-invalid={Boolean(errors.currency)}
                        aria-describedby={errors.currency ? 'currency-error' : undefined}
                        onChange={(event) =>
                            setFormData((prev) => ({
                                ...prev,
                                currency: event.target.value
                            }))
                        }>
                        <option value="EUR">EUR (€)</option>
                        <option value="USD">USD ($)</option>
                    </select>
                    {errors.currency && (
                        <span id="currency-error" className="price-contact__error" role="alert">
                            {errors.currency}
                        </span>
                    )}
                </div>

                <div className="price-contact__field price-contact__field--checkbox">
                    <label htmlFor="negotiable" className="price-contact__checkbox">
                        <input
                            id="negotiable"
                            type="checkbox"
                            checked={formData.isNegotiable}
                            onChange={(event) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    isNegotiable: event.target.checked
                                }))
                            }
                        />
                        <span className="price-contact__checkbox-text">Price is negotiable</span>
                    </label>
                </div>

                <div className="price-contact__field">
                    <label htmlFor="city">City *</label>
                    <input
                        id="city"
                        type="text"
                        placeholder="e.g. Varna"
                        value={formData.city}
                        aria-invalid={Boolean(errors.city)}
                        aria-describedby={errors.city ? 'city-error' : undefined}
                        onChange={(event) =>
                            setFormData((prev) => ({
                                ...prev,
                                city: event.target.value
                            }))
                        }
                    />
                    {errors.city && (
                        <span id="city-error" className="price-contact__error" role="alert">
                            {errors.city}
                        </span>
                    )}
                </div>

                {isDealer ? (
                    <div className="price-contact__showroom">
                        <strong>Business phone number</strong>
                        {profilePhone && <p>{profilePhone}</p>}
                        <p
                            className={phoneError ? 'price-contact__error' : 'price-contact__hint'}
                            role={phoneError ? 'alert' : undefined}>
                            {profilePhone ? (
                                <>
                                    This number appears on your listing. You can change it in{' '}
                                    <Link to="/profile">My Profile</Link>.
                                </>
                            ) : (
                                missingPhoneHint
                            )}
                        </p>
                    </div>
                ) : (
                    <div className="price-contact__field price-contact__field--checkbox">
                        <label htmlFor="showPhone" className="price-contact__checkbox">
                            <input
                                id="showPhone"
                                type="checkbox"
                                checked={formData.showPhone}
                                disabled={!profilePhone && !formData.showPhone}
                                aria-invalid={Boolean(phoneError)}
                                aria-describedby="show-phone-hint"
                                onChange={(event) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        showPhone: event.target.checked
                                    }))
                                }
                            />
                            <span className="price-contact__checkbox-text">Show my phone number to buyers</span>
                        </label>
                        <p
                            id="show-phone-hint"
                            className={phoneError ? 'price-contact__error' : 'price-contact__hint'}
                            role={phoneError ? 'alert' : undefined}>
                            {profilePhone
                                ? 'Buyers can also contact you through AutoMarket messages.'
                                : missingPhoneHint}
                        </p>
                    </div>
                )}
                {showroomAddress && (
                    <div className="price-contact__showroom">
                        <strong>Showroom address</strong>
                        <p>{showroomAddress}</p>
                        <span className="price-contact__hint">You can edit this address in My Profile.</span>
                    </div>
                )}
            </div>
        </section>
    );
}

export default PriceContactStep;

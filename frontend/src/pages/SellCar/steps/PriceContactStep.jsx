//@ts-nocheck
function PriceContactStep({ formData, setFormData, errors }) {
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

                <div className="price-contact__field">
                    <label htmlFor="phone">Phone Number {formData.showPhone && '*'}</label>
                    <input
                        id="phone"
                        type="tel"
                        placeholder="e.g. +359 888 123 456"
                        value={formData.phone}
                        aria-invalid={Boolean(formData.showPhone && errors.phone)}
                        aria-describedby={formData.showPhone && errors.phone ? 'phone-error' : undefined}
                        onChange={(event) =>
                            setFormData((prev) => ({
                                ...prev,
                                phone: event.target.value
                            }))
                        }
                    />
                    {formData.showPhone && errors.phone && (
                        <span id="phone-error" className="price-contact__error" role="alert">
                            {errors.phone}
                        </span>
                    )}
                    <p className="price-contact__hint">
                        Your phone number will only be visible if you choose to share it.
                    </p>
                </div>

                <div className="price-contact__field price-contact__field--checkbox">
                    <label htmlFor="showPhone" className="price-contact__checkbox">
                        <input
                            id="showPhone"
                            type="checkbox"
                            checked={formData.showPhone}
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
                    <p id="show-phone-hint" className="price-contact__hint">
                        Buyers can also contact you through AutoMarket messages.
                    </p>
                </div>
            </div>
        </section>
    );
}

export default PriceContactStep;

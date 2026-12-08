//@ts-nocheck
import { useState, useEffect } from 'react';
import { formatListingPrice } from '../../../utils/formatListingPrice.js';
function ReviewPublishStep({ formData, isEditing = false, isDealer, profilePhone }) {
    const [previews, setPreviews] = useState([]);

    const vehicleDetails = [
        { label: 'Brand', value: formData.brand },
        { label: 'Model', value: formData.model },
        { label: 'Year', value: formData.year },
        { label: 'Mileage', value: `${Number(formData.mileage).toLocaleString('en-US')} km` },
        { label: 'Fuel Type', value: formData.fuelType },
        { label: 'Transmission', value: formData.transmission },
        { label: 'Body Type', value: formData.bodyType },
        { label: 'Engine Displacement', value: formData.engineDisplacement ? `${formData.engineDisplacement} L` : '' },
        { label: 'Engine Power', value: formData.enginePower ? `${formData.enginePower} hp` : '' },
        { label: 'Drivetrain', value: formData.drivetrain },
        { label: 'Exterior Color', value: formData.exteriorColor },
        { label: 'Doors', value: formData.doors },
        { label: 'Seats', value: formData.seats },
        { label: 'Emission Standard', value: formData.emissionStandard }
    ];

    const vehicleHistory = [
        { label: 'Condition', value: formData.condition },
        { label: 'Accident History', value: formData.accidentHistory },
        { label: 'Service History', value: formData.serviceHistory },
        { label: 'Previous Owners', value: formData.previousOwners },
        { label: 'Warranty', value: formData.warranty },
        { label: 'Country of Origin', value: formData.originCountry }
    ];

    useEffect(() => {
        const newPreviews = formData.photos.map((photo) => ({
            id: photo.id,
            url: photo.file ? URL.createObjectURL(photo.file) : photo.url,
            isLocal: Boolean(photo.file)
        }));

        setPreviews(newPreviews);

        return () => {
            newPreviews.forEach((preview) => {
                if (preview.isLocal) URL.revokeObjectURL(preview.url);
            });
        };
    }, [formData.photos]);
    return (
        <section className="review-publish">
            <h2 className="review-publish__title">{isEditing ? 'Review & Save' : 'Review & Publish'}</h2>
            <p className="review-publish__description">
                {isEditing
                    ? 'Review your changes before saving the listing.'
                    : 'Review your listing details before publishing your vehicle.'}
            </p>

            <div className="review-publish__overview">
                <div className="review-publish__gallery">
                    {previews.length > 0 && (
                        <img className="review-publish__main-photo" src={previews[0].url} alt="Main vehicle photo" />
                    )}
                    <div className="review-publish__thumbnails">
                        {previews.slice(1, 5).map((preview, index) => (
                            <img
                                className="review-publish__thumbnail"
                                src={preview.url}
                                key={preview.id}
                                alt={`Vehicle photo ${index + 2}`}
                            />
                        ))}
                    </div>
                </div>
                <div className="review-publish__summary">
                    <h3>
                        {formData.brand} {formData.model} · {formData.year}
                    </h3>
                    <p>{formData.city}</p>
                    <p className="review-publish__price">
                        {formatListingPrice(Number(formData.price), formData.currency)}
                    </p>
                    {formData.isNegotiable && <p className="review-publish__negotiable">Negotiable</p>}
                </div>
            </div>

            <div className="review-publish__content">
                <div className="review-publish__main">
                    <section className="review-publish__vehicle">
                        <h3>Vehicle Details</h3>
                        <div className="review-publish__details">
                            {vehicleDetails
                                .filter((detail) => detail.value !== '')
                                .map((detail) => (
                                    <div className="review-publish__detail" key={detail.label}>
                                        <span>{detail.label}</span>
                                        <p>{detail.value}</p>
                                    </div>
                                ))}
                        </div>
                    </section>
                    <section className="review-publish__history">
                        <h3>Condition & History</h3>
                        <div className="review-publish__details">
                            {vehicleHistory
                                .filter((detail) => detail.value)
                                .map((detail) => (
                                    <div className="review-publish__detail" key={detail.label}>
                                        <span>{detail.label}</span>
                                        <p>{detail.value}</p>
                                    </div>
                                ))}
                        </div>
                    </section>

                    <section className="review-publish__about">
                        <h3>Vehicle Description</h3>
                        <p>{formData.description}</p>
                    </section>
                </div>
                <aside className="review-publish__sidebar">
                    <section className="review-publish__contact">
                        <h3>Seller Contact</h3>
                        <p>{formData.city}</p>
                        <p>{isDealer || formData.showPhone ? profilePhone : 'Phone number hidden'}</p>
                    </section>
                </aside>
            </div>
        </section>
    );
}
export default ReviewPublishStep;

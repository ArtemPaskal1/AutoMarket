//@ts-nocheck
import { useState, useEffect } from 'react';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';

function PhotosDescriptionStep({ formData, setFormData, errors }) {
    const [previews, setPreviews] = useState([]);

    function handlePhotosChange(event) {
        const selectedFiles = Array.from(event.target.files);

        const filteredFiles = selectedFiles
            .filter((file) => file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp')
            .filter((file) => file.size <= 10 * 1024 * 1024)
            .map((file) => ({
                id: crypto.randomUUID(),
                file: file
            }));

        setFormData((prev) => ({
            ...prev,
            photos: [...prev.photos, ...filteredFiles].slice(0, 10)
        }));

        event.target.value = '';
    }

    function handleRemovePhoto(id) {
        setFormData((prev) => ({
            ...prev,
            photos: prev.photos.filter((photo) => photo.id !== id)
        }));
    }

    function handleMovePhoto(index, direction) {
        setFormData((prev) => {
            const updatedPhotos = [...prev.photos];
            const target = index + direction;

            if (target < 0 || target >= updatedPhotos.length) {
                return prev;
            }

            const backup = updatedPhotos[index];

            updatedPhotos[index] = updatedPhotos[target];
            updatedPhotos[target] = backup;

            return {
                ...prev,
                photos: updatedPhotos
            };
        });
    }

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
        <section className="photos-description">
            <h2 className="photos-description__title">Photos & Description</h2>
            <p className="photos-description__description">
                Upload clear photos and provide a detailed description of your vehicle.
            </p>

            <div className="photos-description__upload">
                <label htmlFor="photos" className="photos-description__upload-label">
                    Vehicle Photos *
                </label>

                <input
                    id="photos"
                    className="photos-description__input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    aria-invalid={Boolean(errors.photos)}
                    onChange={handlePhotosChange}
                />

                <p className="photos-description__hint">
                    Upload up to 10 photos (JPG, PNG or WebP). Maximum 10 MB per photo.
                </p>

                {errors.photos && (
                    <span className="photos-description__error" role="alert">
                        {errors.photos}
                    </span>
                )}
            </div>

            {previews.length > 0 && (
                <div className="photos-description__gallery">
                    {previews.map((preview, index) => {
                        return (
                            <div className="photos-description__photo" key={preview.id}>
                                <img src={preview.url} alt={`Vehicle photo ${index + 1}`} />

                                {index === 0 && <span className="photos-description__cover">Cover Photo</span>}

                                <button
                                    type="button"
                                    className="photos-description__remove"
                                    aria-label={`Remove photo ${index + 1}`}
                                    onClick={() => handleRemovePhoto(preview.id)}>
                                    <X size={18} strokeWidth={2.5} />
                                </button>

                                <div className="photos-description__controls">
                                    <button
                                        type="button"
                                        className="photos-description__move-left"
                                        aria-label={`Move photo ${index + 1} left`}
                                        disabled={index === 0}
                                        onClick={() => handleMovePhoto(index, -1)}>
                                        <ArrowLeft size={17} strokeWidth={2.25} />
                                    </button>

                                    <button
                                        type="button"
                                        className="photos-description__move-right"
                                        aria-label={`Move photo ${index + 1} right`}
                                        disabled={index === previews.length - 1}
                                        onClick={() => handleMovePhoto(index, 1)}>
                                        <ArrowRight size={17} strokeWidth={2.25} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <p className="photos-description__count">{formData.photos.length} / 10 photos</p>

            <div className="photos-description__field">
                <label htmlFor="car-description">Vehicle Description *</label>

                <textarea
                    id="car-description"
                    value={formData.description}
                    aria-invalid={Boolean(errors.description)}
                    maxLength={2000}
                    placeholder="Describe your vehicle's condition, equipment, maintenance history and any additional details buyers should know..."
                    onChange={(event) => {
                        setFormData((prev) => ({
                            ...prev,
                            description: event.target.value
                        }));
                    }}
                />

                {errors.description && (
                    <span className="photos-description__error" role="alert">
                        {errors.description}
                    </span>
                )}

                <span className="photos-description__counter">{formData.description.length} / 2000</span>
            </div>
        </section>
    );
}

export default PhotosDescriptionStep;

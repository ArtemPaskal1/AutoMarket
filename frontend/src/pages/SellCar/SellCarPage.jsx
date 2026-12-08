//@ts-nocheck
import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

import VehicleDetailsStep from './steps/VehicleDetailsStep';
import SellCarProgress from './components/SellCarProgress';
import FormNavigation from './components/FormNavigation';
import ConditionHistoryStep from './steps/ConditionHistoryStep';
import PhotosDescriptionStep from './steps/PhotosDescriptionStep';
import PriceContactStep from './steps/PriceContactStep';
import ReviewPublishStep from './steps/ReviewPublishStep';

import './SellCarPage.scss';
const EMPTY_FORM = {
    brand: '',
    model: '',
    year: '',
    bodyType: '',
    mileage: '',
    fuelType: '',
    transmission: '',
    engineDisplacement: '',
    enginePower: '',
    drivetrain: '',
    exteriorColor: '',
    doors: '',
    seats: '',
    emissionStandard: '',
    condition: '',
    accidentHistory: '',
    serviceHistory: '',
    previousOwners: '',
    warranty: '',
    originCountry: '',
    photos: [],
    description: '',
    price: '',
    currency: 'EUR',
    isNegotiable: false,
    city: '',
    showPhone: false
};

function SellCarPage() {
    const navigate = useNavigate();
    const { id: editListingId } = useParams();
    const isEditing = Boolean(editListingId);
    const { user, isLoading: isAuthLoading } = useContext(AuthContext);
    const userId = user?.id;
    const isDealer = user?.accountType === 'business';
    const [sellerContact, setSellerContact] = useState(null);
    const currentContact = sellerContact?.userId === userId ? sellerContact : null;
    const profilePhone = currentContact?.phone ?? '';
    const contactLoadError = currentContact?.loadError ?? '';
    const isLoadingContact = isAuthLoading || Boolean(userId && !currentContact);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [isLoadingListing, setIsLoadingListing] = useState(isEditing);
    const [loadError, setLoadError] = useState('');
    const [originalUpdatedAt, setOriginalUpdatedAt] = useState(null);
    const [cleanupWarning, setCleanupWarning] = useState('');
    const [currentStep, setCurrentStep] = useState(1);
    const [errors, setErrors] = useState({});
    const [isPublishing, setIsPublishing] = useState(false);
    const [publishError, setPublishError] = useState('');
    const [publishedListingId, setPublishedListingId] = useState(null);

    useEffect(() => {
        if (!isEditing) return;

        const controller = new AbortController();

        async function loadListing() {
            setIsLoadingListing(true);
            setLoadError('');

            try {
                const response = await fetch(`/api/listings/mine/${editListingId}`, {
                    method: 'GET',
                    credentials: 'include',
                    signal: controller.signal
                });

                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.message || 'Could not load listing.');
                }

                const listing = data.listing;
                const details = {};

                for (const key of Object.keys(EMPTY_FORM)) {
                    if (key !== 'photos') {
                        details[key] = listing[key] ?? EMPTY_FORM[key];
                    }
                }

                setFormData({
                    ...details,
                    photos: listing.photos.map((photo) => ({
                        id: photo.publicId,
                        publicId: photo.publicId,
                        url: photo.url
                    }))
                });
                setOriginalUpdatedAt(listing.updatedAt);
            } catch (error) {
                if (error.name !== 'AbortError') {
                    setLoadError(error.message || 'Could not load listing.');
                }
            } finally {
                if (!controller.signal.aborted) setIsLoadingListing(false);
            }
        }

        loadListing();
        return () => controller.abort();
    }, [editListingId, isEditing]);

    useEffect(() => {
        if (!userId) return;

        let active = true;

        async function loadSellerContact() {
            try {
                const response = await fetch('/api/auth/me', { credentials: 'include' });
                if (!response.ok) throw new Error();

                const data = await response.json();
                if (!active) return;
                if (data.user?.id !== userId) throw new Error();

                const profile = data.profile;
                const rawPhone = isDealer ? (profile?.contactPhone ?? '') : (profile?.phone ?? '');
                const normalizedPhone = rawPhone.replace(/[\s()-]/g, '');
                const phone = rawPhone.length <= 40 && /^\+?\d{7,15}$/.test(normalizedPhone) ? normalizedPhone : '';
                const showroom = isDealer ? profile?.showroomAddress : null;
                const publicAddress =
                    profile?.showPublicAddress === true && showroom?.street && showroom.city && showroom.country
                        ? [showroom.street, showroom.city, showroom.country].join(', ')
                        : '';

                if (!isEditing && showroom?.city) {
                    setFormData((prev) => (prev.city ? prev : { ...prev, city: showroom.city }));
                }

                setSellerContact({ userId, phone, publicAddress, loadError: '' });
            } catch {
                if (active) {
                    setSellerContact({
                        userId,
                        phone: '',
                        publicAddress: '',
                        loadError: 'Could not load your profile phone number. Reload the page and try again.'
                    });
                }
            }
        }

        loadSellerContact();
        return () => {
            active = false;
        };
    }, [userId, isDealer, isEditing]);

    useEffect(() => {
        if (!publishedListingId || !isEditing) return;

        const redirectTimeout = setTimeout(() => {
            navigate('/listings', { replace: true });
        }, 2200);

        return () => clearTimeout(redirectTimeout);
    }, [publishedListingId, isEditing, navigate]);

    function validateVehicleDetails() {
        const newErrors = {};
        if (!formData.brand) {
            newErrors.brand = 'Please select a brand.';
        }

        if (!formData.model) {
            newErrors.model = 'Please select a model.';
        }

        if (!formData.year) {
            newErrors.year = 'Please select a year of manufacture.';
        }

        if (!formData.bodyType) {
            newErrors.bodyType = 'Please select a Body Type.';
        }

        if (formData.mileage === '') {
            newErrors.mileage = 'Please enter mileage.';
        } else if (Number(formData.mileage) < 0) {
            newErrors.mileage = "Mileage can't be less than 0.";
        }

        if (!formData.fuelType) {
            newErrors.fuelType = 'Please select a Fuel Type.';
        }

        if (!formData.transmission) {
            newErrors.transmission = 'Please select a transmission';
        }

        if (formData.enginePower === '') {
            newErrors.enginePower = 'Please enter engine power.';
        } else if (Number(formData.enginePower) <= 0) {
            newErrors.enginePower = 'Engine power must be greater than 0.';
        }

        if (!formData.drivetrain) {
            newErrors.drivetrain = 'Please select a drivetrain.';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    function validateConditionHistory() {
        const newErrors = {};
        if (!formData.condition) {
            newErrors.condition = 'Please select a condition.';
        }

        if (!formData.accidentHistory) {
            newErrors.accidentHistory = 'Please select an accident history.';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    function validatePhotosDescription() {
        const newErrors = {};

        if (formData.photos.length < 1) {
            newErrors.photos = 'Please upload at least one photo.';
        }

        if (formData.description.trim() === '') {
            newErrors.description = 'Please enter a vehicle description.';
        } else if (formData.description.trim().length < 50) {
            newErrors.description = 'Description must contain at least 50 characters.';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    function validatePriceContact() {
        const newErrors = {};

        if (formData.price === '') {
            newErrors.price = 'Please enter an asking price.';
        } else if (Number(formData.price) < 1) {
            newErrors.price = 'Asking price must be greater than 0.';
        }

        if (!formData.currency) {
            newErrors.currency = 'Please select a currency.';
        }

        if (!formData.city.trim()) {
            newErrors.city = 'Please enter a city.';
        }

        if ((isDealer || formData.showPhone) && !profilePhone) {
            newErrors.phone = contactLoadError || 'Add a valid phone number in My Profile.';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    function handleNext() {
        if (currentStep === 1 && !validateVehicleDetails()) {
            return;
        }

        if (currentStep === 2 && !validateConditionHistory()) {
            return;
        }

        if (currentStep === 3 && !validatePhotosDescription()) {
            return;
        }

        if (currentStep === 4 && !validatePriceContact()) {
            return;
        }

        if (currentStep < 5) {
            setCurrentStep((prev) => prev + 1);
        }
    }

    async function handlePublish() {
        if (currentStep !== 5 || isPublishing || (isEditing && !originalUpdatedAt)) {
            return;
        }

        if (!validateVehicleDetails()) {
            setCurrentStep(1);
            return;
        }

        if (!validateConditionHistory()) {
            setCurrentStep(2);
            return;
        }

        if (!validatePhotosDescription()) {
            setCurrentStep(3);
            return;
        }

        if (!validatePriceContact()) {
            setCurrentStep(4);
            return;
        }

        setPublishError('');
        setIsPublishing(true);

        const { photos, ...details } = formData;
        const listingDetails = { ...details, showPhone: isDealer || details.showPhone };
        const payload = new FormData();

        if (isEditing) {
            let newFileIndex = 0;
            const photoOrder = photos.map((photo) =>
                photo.file ? { type: 'new', index: newFileIndex++ } : { type: 'existing', publicId: photo.publicId }
            );

            payload.append(
                'listing',
                JSON.stringify({
                    ...listingDetails,
                    photoOrder,
                    expectedUpdatedAt: originalUpdatedAt
                })
            );
        } else {
            payload.append('listing', JSON.stringify(listingDetails));
        }

        photos
            .filter((photo) => photo.file)
            .forEach((photo) => {
                payload.append('photos', photo.file, photo.file.name);
            });

        try {
            const response = await fetch(isEditing ? `/api/listings/${editListingId}` : '/api/listings', {
                method: isEditing ? 'PATCH' : 'POST',
                credentials: 'include',
                body: payload
            });

            const result = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Please sign in to save your listing. Your form is still here.');
                }

                throw new Error(result.message || 'Could not save your listing. Please try again.');
            }

            setCleanupWarning(result.photosCleanupComplete === false ? result.message : '');
            setPublishedListingId(result.listing.id);
        } catch (error) {
            console.error('Saving listing failed:', error);
            setPublishError(error.message || 'Could not save your listing.');
        } finally {
            setIsPublishing(false);
        }
    }

    return (
        <main className="sell-car">
            <h1 className="sell-car__title">{isEditing ? 'Edit Listing' : 'Sell a car'}</h1>
            <p className="sell-car__description">
                {isEditing
                    ? 'Update your vehicle details and save your changes.'
                    : 'Create a detailed listing and reach thousands of buyers.'}
            </p>

            {isLoadingListing || isLoadingContact ? (
                <p className="sell-car__description" role="status">
                    {isLoadingContact ? 'Loading contact details...' : 'Loading listing...'}
                </p>
            ) : loadError ? (
                <p className="sell-car__publish-error" role="alert">
                    {loadError}
                </p>
            ) : publishedListingId ? (
                <section className="sell-car__placeholder" role="status">
                    <span className="sell-car__success-icon">
                        <svg
                            className="sell-car__success-icon-svg"
                            viewBox="0 0 80 80"
                            aria-hidden="true"
                            focusable="false">
                            <circle className="sell-car__success-icon-bg" cx="40" cy="40" r="32" />
                            <circle className="sell-car__success-icon-ring" cx="40" cy="40" r="32" />
                            <path className="sell-car__success-icon-check" d="M27 41.5 L36 50.5 L53 33" />
                        </svg>
                    </span>
                    <h2>{isEditing ? 'Changes Saved Successfully!' : 'Listing Published Successfully!'}</h2>
                    <p className="sell-car__success-text">
                        {isEditing ? 'Your listing has been updated.' : 'Your vehicle is now published on AutoMarket.'}
                    </p>
                    {cleanupWarning && (
                        <p className="sell-car__publish-error" role="alert">
                            {cleanupWarning}
                        </p>
                    )}
                    <p className="sell-car__success-id">Listing ID: {publishedListingId}</p>
                    {isEditing && <p className="sell-car__success-redirect">Returning to My Listings...</p>}
                    <Link className="sell-car__success-link" to={isEditing ? '/listings' : '/'}>
                        {isEditing ? 'Back to My Listings' : 'Back to Home'}
                    </Link>
                </section>
            ) : (
                <>
                    <SellCarProgress currentStep={currentStep} isEditing={isEditing} />
                    {currentStep === 1 ? (
                        <VehicleDetailsStep formData={formData} setFormData={setFormData} errors={errors} />
                    ) : currentStep === 2 ? (
                        <ConditionHistoryStep formData={formData} setFormData={setFormData} errors={errors} />
                    ) : currentStep === 3 ? (
                        <PhotosDescriptionStep formData={formData} setFormData={setFormData} errors={errors} />
                    ) : currentStep === 4 ? (
                        <PriceContactStep
                            formData={formData}
                            setFormData={setFormData}
                            errors={errors}
                            isDealer={isDealer}
                            profilePhone={profilePhone}
                            contactLoadError={contactLoadError}
                            showroomAddress={currentContact?.publicAddress}
                        />
                    ) : (
                        <ReviewPublishStep
                            formData={formData}
                            isEditing={isEditing}
                            isDealer={isDealer}
                            profilePhone={profilePhone}
                        />
                    )}

                    {publishError && (
                        <p className="sell-car__publish-error" role="alert">
                            {publishError}
                        </p>
                    )}

                    <FormNavigation
                        currentStep={currentStep}
                        setCurrentStep={setCurrentStep}
                        onNext={handleNext}
                        onPublish={handlePublish}
                        isPublishing={isPublishing}
                        isEditing={isEditing}
                    />
                </>
            )}
        </main>
    );
}

export default SellCarPage;

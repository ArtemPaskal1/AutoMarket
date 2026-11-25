//@ts-nocheck
function FormNavigation({ currentStep, setCurrentStep, onNext, onPublish, isPublishing = false, isEditing = false }) {
    return (
        <div className="form-navigation">
            <button
                type="button"
                className="form-navigation__back"
                disabled={currentStep === 1 || isPublishing}
                onClick={() => setCurrentStep((prev) => prev - 1)}>
                Back
            </button>

            <div className="form-navigation__actions">
                <button type="button" className="form-navigation__save" disabled>
                    Save Draft
                </button>

                <button
                    type="button"
                    className="form-navigation__next"
                    disabled={isPublishing}
                    onClick={currentStep === 5 ? onPublish : onNext}>
                    {currentStep === 5 ? (isPublishing ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Listing') : 'Next Step'}
                </button>
            </div>
        </div>
    );
}

export default FormNavigation;

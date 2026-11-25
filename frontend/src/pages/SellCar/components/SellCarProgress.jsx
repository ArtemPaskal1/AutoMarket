//@ts-nocheck
function SellCarProgress({ currentStep, isEditing = false }) {
    const steps = [
        'Vehicle Details',
        'Condition & History',
        'Photos & Description',
        'Price & Contact',
        isEditing ? 'Review & Save' : 'Review & Publish'
    ];

    return (
        <section className="sell-car-progress" aria-label="Listing progress">
            <ol className="sell-car-progress__list">
                {steps.map((step, index) => {
                    const stepNumber = index + 1;

                    const isActive = stepNumber === currentStep;
                    const isCompleted = stepNumber < currentStep;

                    return (
                        <li
                            key={step}
                            className={`sell-car-progress__item ${
                                isActive
                                    ? 'sell-car-progress__item--active'
                                    : isCompleted
                                      ? 'sell-car-progress__item--completed'
                                      : ''
                            }`}
                            aria-current={isActive ? 'step' : undefined}>
                            <span className="sell-car-progress__number">{stepNumber}</span>

                            <span className="sell-car-progress__label">{step}</span>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}

export default SellCarProgress;

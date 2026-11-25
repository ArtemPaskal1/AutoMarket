//@ts-nocheck
import {
    carBrands,
    years,
    bodyTypes,
    fuelTypes,
    transmissions,
    drivetrains,
    registrationMonths,
    exteriorColors,
    doorOptions,
    seatOptions,
    emissionStandards
} from '../../../data/carOptions';

function VehicleDetailsStep({ formData, setFormData, errors = {} }) {
    return (
        <section className="vehicle-details">
            <h2 className="vehicle-details__title">Vehicle Details</h2>
            <p className="vehicle-details__description">Enter the main information about your car.</p>

            <div className="vehicle-details__fields">
                <div className="vehicle-details__field">
                    <label htmlFor="car-brand">Brand *</label>
                    <select
                        id="car-brand"
                        value={formData.brand}
                        aria-invalid={Boolean(errors.brand)}
                        aria-describedby={errors.brand ? 'car-brand-error' : undefined}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                brand: event.target.value,
                                model: ''
                            }));
                        }}>
                        <option value="">Select brand</option>

                        {Object.keys(carBrands).map((brand) => {
                            return (
                                <option key={brand} value={brand}>
                                    {brand}
                                </option>
                            );
                        })}
                    </select>

                    {errors.brand && (
                        <span id="car-brand-error" className="vehicle-details__error" role="alert">
                            {errors.brand}
                        </span>
                    )}
                </div>

                <div className="vehicle-details__field">
                    <label htmlFor="car-model">Model *</label>
                    <select
                        id="car-model"
                        value={formData.model}
                        disabled={!formData.brand}
                        aria-invalid={Boolean(errors.model)}
                        aria-describedby={errors.model ? 'car-model-error' : undefined}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                model: event.target.value
                            }));
                        }}>
                        <option value="">Select model</option>

                        {(carBrands[formData.brand] || []).map((model) => {
                            return (
                                <option key={model} value={model}>
                                    {model}
                                </option>
                            );
                        })}
                    </select>

                    {errors.model && (
                        <span id="car-model-error" className="vehicle-details__error" role="alert">
                            {errors.model}
                        </span>
                    )}
                </div>

                <div className="vehicle-details__field">
                    <label htmlFor="car-year">Year *</label>
                    <select
                        id="car-year"
                        value={formData.year}
                        aria-invalid={Boolean(errors.year)}
                        aria-describedby={errors.year ? 'car-year-error' : undefined}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                year: event.target.value
                            }));
                        }}>
                        <option value="">Select year</option>

                        {years.map((year) => {
                            return (
                                <option key={year} value={year}>
                                    {year}
                                </option>
                            );
                        })}
                    </select>

                    {errors.year && (
                        <span id="car-year-error" className="vehicle-details__error" role="alert">
                            {errors.year}
                        </span>
                    )}
                </div>

                <div className="vehicle-details__field">
                    <label htmlFor="car-bodyType">Body Type *</label>
                    <select
                        id="car-bodyType"
                        value={formData.bodyType}
                        aria-invalid={Boolean(errors.bodyType)}
                        aria-describedby={errors.bodyType ? 'car-bodyType-error' : undefined}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                bodyType: event.target.value
                            }));
                        }}>
                        <option value="">Select Body Type</option>

                        {bodyTypes.map((bodyType) => {
                            return (
                                <option key={bodyType} value={bodyType}>
                                    {bodyType}
                                </option>
                            );
                        })}
                    </select>

                    {errors.bodyType && (
                        <span id="car-bodyType-error" className="vehicle-details__error" role="alert">
                            {errors.bodyType}
                        </span>
                    )}
                </div>

                <div className="vehicle-details__field">
                    <label htmlFor="car-mileage">Mileage (km) *</label>
                    <input
                        id="car-mileage"
                        type="number"
                        min={0}
                        placeholder="e.g. 65000"
                        value={formData.mileage}
                        aria-invalid={Boolean(errors.mileage)}
                        aria-describedby={errors.mileage ? 'car-mileage-error' : undefined}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                mileage: event.target.value
                            }));
                        }}
                    />

                    {errors.mileage && (
                        <span id="car-mileage-error" className="vehicle-details__error" role="alert">
                            {errors.mileage}
                        </span>
                    )}
                </div>

                <div className="vehicle-details__field">
                    <label htmlFor="car-fuelType">Fuel Type *</label>
                    <select
                        id="car-fuelType"
                        value={formData.fuelType}
                        aria-invalid={Boolean(errors.fuelType)}
                        aria-describedby={errors.fuelType ? 'car-fuelType-error' : undefined}
                        onChange={(event) => {
                            const selectedFuelType = event.target.value;

                            setFormData((prev) => ({
                                ...prev,
                                fuelType: selectedFuelType,
                                engineDisplacement: selectedFuelType === 'Electric' ? '' : prev.engineDisplacement,
                                emissionStandard: selectedFuelType === 'Electric' ? '' : prev.emissionStandard
                            }));
                        }}>
                        <option value="">Select Fuel Type</option>

                        {fuelTypes.map((fuelType) => {
                            return (
                                <option key={fuelType} value={fuelType}>
                                    {fuelType}
                                </option>
                            );
                        })}
                    </select>

                    {errors.fuelType && (
                        <span id="car-fuelType-error" className="vehicle-details__error" role="alert">
                            {errors.fuelType}
                        </span>
                    )}
                </div>

                <div className="vehicle-details__field">
                    <label htmlFor="car-transmission">Transmission *</label>
                    <select
                        id="car-transmission"
                        value={formData.transmission}
                        aria-invalid={Boolean(errors.transmission)}
                        aria-describedby={errors.transmission ? 'car-transmission-error' : undefined}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                transmission: event.target.value
                            }));
                        }}>
                        <option value="">Select Transmission</option>

                        {transmissions.map((transmission) => {
                            return (
                                <option key={transmission} value={transmission}>
                                    {transmission}
                                </option>
                            );
                        })}
                    </select>

                    {errors.transmission && (
                        <span id="car-transmission-error" className="vehicle-details__error" role="alert">
                            {errors.transmission}
                        </span>
                    )}
                </div>

                <div className="vehicle-details__field">
                    <label htmlFor="car-enginePower">Engine Power (hp) *</label>
                    <input
                        id="car-enginePower"
                        type="number"
                        min={1}
                        placeholder="e.g. 184"
                        value={formData.enginePower}
                        aria-invalid={Boolean(errors.enginePower)}
                        aria-describedby={errors.enginePower ? 'car-enginePower-error' : undefined}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                enginePower: event.target.value
                            }));
                        }}
                    />

                    {errors.enginePower && (
                        <span id="car-enginePower-error" className="vehicle-details__error" role="alert">
                            {errors.enginePower}
                        </span>
                    )}
                </div>

                <div className="vehicle-details__field">
                    <label htmlFor="car-drivetrain">Drivetrain *</label>
                    <select
                        id="car-drivetrain"
                        value={formData.drivetrain}
                        aria-invalid={Boolean(errors.drivetrain)}
                        aria-describedby={errors.drivetrain ? 'car-drivetrain-error' : undefined}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                drivetrain: event.target.value
                            }));
                        }}>
                        <option value="">Select Drivetrain</option>

                        {drivetrains.map((drivetrain) => {
                            return (
                                <option key={drivetrain} value={drivetrain}>
                                    {drivetrain}
                                </option>
                            );
                        })}
                    </select>

                    {errors.drivetrain && (
                        <span id="car-drivetrain-error" className="vehicle-details__error" role="alert">
                            {errors.drivetrain}
                        </span>
                    )}
                </div>

                {formData.fuelType !== 'Electric' && (
                    <div className="vehicle-details__field">
                        <label htmlFor="car-engineDisplacement">Engine Displacement (cc)</label>
                        <input
                            id="car-engineDisplacement"
                            type="number"
                            min={1}
                            placeholder="e.g. 1998"
                            value={formData.engineDisplacement}
                            onChange={(event) => {
                                setFormData((prev) => ({
                                    ...prev,
                                    engineDisplacement: event.target.value
                                }));
                            }}
                        />
                    </div>
                )}

                <div className="vehicle-details__field">
                    <label htmlFor="car-exteriorColor">Exterior Color</label>
                    <select
                        id="car-exteriorColor"
                        value={formData.exteriorColor}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                exteriorColor: event.target.value
                            }));
                        }}>
                        <option value="">Select Exterior Color</option>

                        {exteriorColors.map((exteriorColor) => {
                            return (
                                <option key={exteriorColor} value={exteriorColor}>
                                    {exteriorColor}
                                </option>
                            );
                        })}
                    </select>
                </div>

                <div className="vehicle-details__field">
                    <label htmlFor="car-doors">Doors</label>
                    <select
                        id="car-doors"
                        value={formData.doors}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                doors: event.target.value
                            }));
                        }}>
                        <option value="">Select Doors</option>

                        {doorOptions.map((doorOption) => {
                            return (
                                <option key={doorOption} value={doorOption}>
                                    {doorOption}
                                </option>
                            );
                        })}
                    </select>
                </div>

                <div className="vehicle-details__field">
                    <label htmlFor="car-seats">Seats</label>
                    <select
                        id="car-seats"
                        value={formData.seats}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                seats: event.target.value
                            }));
                        }}>
                        <option value="">Select Seats</option>

                        {seatOptions.map((seatOption) => {
                            return (
                                <option key={seatOption} value={seatOption}>
                                    {seatOption}
                                </option>
                            );
                        })}
                    </select>
                </div>

                {formData.fuelType !== 'Electric' && (
                    <div className="vehicle-details__field">
                        <label htmlFor="car-emissionStandard">Emission Standard</label>
                        <select
                            id="car-emissionStandard"
                            value={formData.emissionStandard}
                            onChange={(event) => {
                                setFormData((prev) => ({
                                    ...prev,
                                    emissionStandard: event.target.value
                                }));
                            }}>
                            <option value="">Select Emission Standard</option>

                            {emissionStandards.map((emissionStandard) => {
                                return (
                                    <option key={emissionStandard} value={emissionStandard}>
                                        {emissionStandard}
                                    </option>
                                );
                            })}
                        </select>
                    </div>
                )}
            </div>
        </section>
    );
}

export default VehicleDetailsStep;

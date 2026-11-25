//@ts-nocheck

import {
    vehicleConditions,
    accidentHistoryOptions,
    serviceHistoryOptions,
    previousOwnerOptions,
    warrantyOptions,
    originCountries
} from '../../../data/carOptions';

function ConditionHistoryStep({ formData, setFormData, errors }) {
    return (
        <section className="condition-history">
            <h2 className="condition-history__title">Condition & History</h2>
            <p className="condition-history__description">Your car's history.</p>
            <div className="condition-history__fields">
                <div className="condition-history__field">
                    <label htmlFor="vehicleCondition">Vehicle Condition *</label>
                    <select
                        id="vehicleCondition"
                        aria-invalid={Boolean(errors.condition)}
                        aria-describedby={errors.condition ? 'condition-error' : undefined}
                        value={formData.condition}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                condition: event.target.value
                            }));
                        }}>
                        <option value="">Select condition</option>
                        {vehicleConditions.map((vehicleCondition) => {
                            return (
                                <option key={vehicleCondition} value={vehicleCondition}>
                                    {vehicleCondition}
                                </option>
                            );
                        })}
                    </select>
                    {errors.condition && (
                        <span id="condition-error" className="condition-history__error" role="alert">
                            {errors.condition}
                        </span>
                    )}
                </div>

                <div className="condition-history__field">
                    <label htmlFor="accidentHistory">Accident History *</label>
                    <select
                        id="accidentHistory"
                        aria-invalid={Boolean(errors.accidentHistory)}
                        aria-describedby={errors.accidentHistory ? 'accidentHistory-error' : undefined}
                        value={formData.accidentHistory}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                accidentHistory: event.target.value
                            }));
                        }}>
                        <option value="">Select accident history</option>
                        {accidentHistoryOptions.map((accidentHistory) => {
                            return (
                                <option key={accidentHistory} value={accidentHistory}>
                                    {accidentHistory}
                                </option>
                            );
                        })}
                    </select>
                    {errors.accidentHistory && (
                        <span id="accidentHistory-error" className="condition-history__error" role="alert">
                            {errors.accidentHistory}
                        </span>
                    )}
                </div>

                <div className="condition-history__field">
                    <label htmlFor="serviceHistory">Service History</label>
                    <select
                        id="serviceHistory"
                        value={formData.serviceHistory}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                serviceHistory: event.target.value
                            }));
                        }}>
                        <option value="">Select service history</option>
                        {serviceHistoryOptions.map((serviceHistoryOption) => {
                            return (
                                <option key={serviceHistoryOption} value={serviceHistoryOption}>
                                    {serviceHistoryOption}
                                </option>
                            );
                        })}
                    </select>
                </div>

                <div className="condition-history__field">
                    <label htmlFor="previousOwners">Previous Owners</label>
                    <select
                        id="previousOwners"
                        value={formData.previousOwners}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                previousOwners: event.target.value
                            }));
                        }}>
                        <option value="">Select previous owners</option>
                        {previousOwnerOptions.map((previousOwnerOption) => {
                            return (
                                <option key={previousOwnerOption} value={previousOwnerOption}>
                                    {previousOwnerOption}
                                </option>
                            );
                        })}
                    </select>
                </div>

                <div className="condition-history__field">
                    <label htmlFor="warranty">Warranty</label>
                    <select
                        id="warranty"
                        value={formData.warranty}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                warranty: event.target.value
                            }));
                        }}>
                        <option value="">Select warranty</option>
                        {warrantyOptions.map((warrantyOption) => {
                            return (
                                <option key={warrantyOption} value={warrantyOption}>
                                    {warrantyOption}
                                </option>
                            );
                        })}
                    </select>
                </div>

                <div className="condition-history__field">
                    <label htmlFor="originCountry">Country of Origin</label>
                    <select
                        id="originCountry"
                        value={formData.originCountry}
                        onChange={(event) => {
                            setFormData((prev) => ({
                                ...prev,
                                originCountry: event.target.value
                            }));
                        }}>
                        <option value="">Select country</option>
                        {originCountries.map((originCountry) => {
                            return (
                                <option key={originCountry} value={originCountry}>
                                    {originCountry}
                                </option>
                            );
                        })}
                    </select>
                </div>
            </div>
        </section>
    );
}

export default ConditionHistoryStep;

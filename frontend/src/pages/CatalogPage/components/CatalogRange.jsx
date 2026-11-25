//@ts-nocheck
function CatalogRange({ label, from, to, fromName, toName, onChange, min, max, step, fromError, toError }) {
    return (
        <fieldset className="catalog__field catalog__field--range">
            <legend className="catalog__label">{label}</legend>

            <div className="catalog__range">
                <input
                    type="number"
                    min={min}
                    max={max}
                    step={step}
                    className="catalog__input"
                    placeholder="From"
                    aria-label={`${label} from`}
                    aria-invalid={Boolean(fromError)}
                    aria-describedby={fromError ? `${fromName}-error` : undefined}
                    value={from}
                    onChange={(event) => onChange(fromName, event.target.value)}
                />

                <span className="catalog__range-separator">—</span>

                <input
                    type="number"
                    min={min}
                    max={max}
                    step={step}
                    className="catalog__input"
                    placeholder="To"
                    aria-label={`${label} to`}
                    aria-invalid={Boolean(toError)}
                    aria-describedby={toError ? `${toName}-error` : undefined}
                    value={to}
                    onChange={(event) => onChange(toName, event.target.value)}
                />
            </div>

            {fromError ? (
                <p className="catalog__range-error" id={`${fromName}-error`}>
                    {fromError}
                </p>
            ) : null}
            {toError ? (
                <p className="catalog__range-error" id={`${toName}-error`}>
                    {toError}
                </p>
            ) : null}
        </fieldset>
    );
}

export default CatalogRange;

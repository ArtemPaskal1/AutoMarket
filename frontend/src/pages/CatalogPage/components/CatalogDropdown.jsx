//@ts-nocheck
import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Check, Search } from 'lucide-react';

function CatalogDropdown({
    label,
    value,
    options,
    onApply,
    placeholder = 'Any',
    multiple = false,
    searchable = false,
    instant = false,
    sort = false
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [tempValue, setTempValue] = useState(value);
    const [search, setSearch] = useState('');

    const dropdownRef = useRef(null);
    const dropdownId = useId();

    useEffect(() => {
        if (!isOpen) return;

        function handlePointerDown(event) {
            if (!dropdownRef.current?.contains(event.target)) setIsOpen(false);
        }

        function handleKeyDown(event) {
            if (event.key === 'Escape') setIsOpen(false);
        }

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    const normalizedOptions = options.map((option) =>
        typeof option === 'string' ? { value: option, label: option } : option
    );

    const filteredOptions = normalizedOptions.filter((option) =>
        option.label.toLowerCase().includes(search.toLowerCase())
    );

    const currentValue = isOpen ? tempValue : value;

    const displayValue = multiple
        ? currentValue.length > 0
            ? currentValue.join(', ')
            : placeholder
        : normalizedOptions.find((option) => option.value === currentValue)?.label || placeholder;

    function toggleDropdown() {
        if (isOpen) {
            setIsOpen(false);
            return;
        }

        setTempValue(Array.isArray(value) ? [...value] : value);
        setSearch('');
        setIsOpen(true);
    }

    function selectOption(optionValue) {
        if (instant) {
            onApply(optionValue);
            setIsOpen(false);
            return;
        }

        if (multiple) {
            setTempValue((previous) =>
                previous.includes(optionValue)
                    ? previous.filter((item) => item !== optionValue)
                    : [...previous, optionValue]
            );
        } else {
            setTempValue(optionValue);
        }
    }

    function applySelection() {
        onApply(tempValue);
        setIsOpen(false);
    }

    return (
        <div
            className={`catalog__field ${sort ? 'catalog__field--sort' : ''} ${isOpen ? 'catalog__field--open' : ''}`}
            ref={dropdownRef}>
            <span className="catalog__label">{label}</span>

            <button
                type="button"
                className="catalog__trigger"
                onClick={toggleDropdown}
                aria-expanded={isOpen}
                aria-controls={dropdownId}>
                <span className="catalog__trigger-value">{displayValue}</span>
                <ChevronDown size={17} className="catalog__chevron" />
            </button>

            {isOpen && (
                <div className="catalog__dropdown" id={dropdownId}>
                    {searchable && (
                        <div className="catalog__dropdown-search">
                            <Search size={17} />
                            <input
                                type="search"
                                placeholder={`Search ${label.toLowerCase()}...`}
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                autoFocus
                            />
                        </div>
                    )}

                    <div className="catalog__dropdown-options" role="group" aria-label={`${label} options`}>
                        {filteredOptions.map((option) => {
                            const selected = multiple ? tempValue.includes(option.value) : tempValue === option.value;

                            return (
                                <button
                                    type="button"
                                    key={option.value}
                                    className={`catalog__dropdown-option ${selected ? 'catalog__dropdown-option--selected' : ''}`}
                                    onClick={() => selectOption(option.value)}
                                    aria-pressed={selected}>
                                    <span>{option.label}</span>
                                    {selected && <Check size={16} />}
                                </button>
                            );
                        })}

                        {filteredOptions.length === 0 && <p className="catalog__dropdown-empty">No options found</p>}
                    </div>

                    {!instant && (
                        <div className="catalog__dropdown-actions">
                            <button
                                type="button"
                                className="catalog__dropdown-clear"
                                onClick={() => setTempValue(multiple ? [] : '')}>
                                Clear
                            </button>

                            <button type="button" className="catalog__dropdown-apply" onClick={applySelection}>
                                Done
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default CatalogDropdown;

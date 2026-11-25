//@ts-nocheck
import { useId, useState, useRef, useEffect } from 'react';
import { Check, ChevronDown, ChevronLeft, Search } from 'lucide-react';
import { carBrands } from '../../../data/carBrands';
import { carModels } from '../../../data/carModels';
import './BrandModelFilter.scss';

function BrandModelFilter({ selectedBrand, setSelectedBrand, selectedModels, setSelectedModels }) {
    const [isOpen, setIsOpen] = useState(false);
    const [step, setStep] = useState('brand');
    const [search, setSearch] = useState('');

    const [tempSelectedBrand, setTempSelectedBrand] = useState(selectedBrand);
    const [tempSelectedModels, setTempSelectedModels] = useState(selectedModels);

    const dropdownId = useId();
    const filterRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event) => {
            if (filterRef.current && !filterRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('pointerdown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('pointerdown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    const displayedBrand = isOpen ? tempSelectedBrand : selectedBrand;
    const displayedModels = isOpen ? tempSelectedModels : selectedModels;

    const hasSelection = Boolean(displayedBrand);

    const displayedValue = !displayedBrand
        ? ''
        : displayedModels.length
          ? `${displayedBrand}: ${displayedModels.join(', ')}`
          : displayedBrand;

    const normalizedSearch = search.trim().toLowerCase();

    const filteredOptions =
        step === 'brand'
            ? carBrands.filter((brand) => brand.toLowerCase().includes(normalizedSearch))
            : (carModels[tempSelectedBrand] || []).filter((model) => model.toLowerCase().includes(normalizedSearch));

    const handleToggle = () => {
        if (isOpen) {
            setIsOpen(false);
            return;
        }

        setTempSelectedBrand(selectedBrand);
        setTempSelectedModels([...selectedModels]);
        setStep(selectedBrand ? 'models' : 'brand');
        setSearch('');
        setIsOpen(true);
    };

    const handleBrandSelect = (brand) => {
        if (brand !== tempSelectedBrand) {
            setTempSelectedModels([]);
        }

        setTempSelectedBrand(brand);
        setStep('models');
        setSearch('');
    };

    const handleModelSelect = (model) => {
        setTempSelectedModels((prev) =>
            prev.includes(model) ? prev.filter((item) => item !== model) : [...prev, model]
        );
    };

    const handleBack = () => {
        setStep('brand');
        setSearch('');
    };

    const handleClear = () => {
        setTempSelectedBrand('');
        setTempSelectedModels([]);
        setStep('brand');
        setSearch('');
    };

    const handleDone = () => {
        setSelectedBrand(tempSelectedBrand);
        setSelectedModels([...tempSelectedModels]);
        setSearch('');
        setIsOpen(false);
    };

    return (
        <div className="brand-model-filter" ref={filterRef}>
            <button
                type="button"
                className={`brand-model-filter__trigger ${isOpen ? 'brand-model-filter__trigger--active' : ''}`}
                onClick={handleToggle}
                aria-expanded={isOpen}
                aria-controls={dropdownId}>
                <span className="brand-model-filter__content">
                    <span
                        className={`brand-model-filter__label ${
                            hasSelection ? 'brand-model-filter__label--floating' : ''
                        }`}>
                        Brand, Models
                    </span>

                    {hasSelection && (
                        <span className="brand-model-filter__value" title={displayedValue}>
                            {displayedValue}
                        </span>
                    )}
                </span>

                <ChevronDown
                    size={18}
                    className={`brand-model-filter__chevron ${isOpen ? 'brand-model-filter__chevron--active' : ''}`}
                />
            </button>

            {isOpen && (
                <div id={dropdownId} className="brand-model-filter__dropdown">
                    <div className="brand-model-filter__header">
                        {step === 'models' && (
                            <button type="button" className="brand-model-filter__back" onClick={handleBack}>
                                <ChevronLeft size={17} />
                                <span>{tempSelectedBrand}</span>
                            </button>
                        )}

                        <div className="brand-model-filter__search">
                            <Search size={17} />

                            <input
                                type="text"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder={step === 'brand' ? 'Search brand...' : 'Search model...'}
                                aria-label={step === 'brand' ? 'Search brand' : 'Search model'}
                            />
                        </div>
                    </div>

                    <div
                        className="brand-model-filter__options"
                        role="group"
                        aria-label={step === 'brand' ? 'Brands' : 'Models'}>
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option) => {
                                const isSelected =
                                    step === 'brand'
                                        ? tempSelectedBrand === option
                                        : tempSelectedModels.includes(option);

                                return (
                                    <button
                                        key={option}
                                        type="button"
                                        className={`brand-model-filter__option ${
                                            isSelected ? 'brand-model-filter__option--selected' : ''
                                        }`}
                                        aria-pressed={isSelected}
                                        onClick={() =>
                                            step === 'brand' ? handleBrandSelect(option) : handleModelSelect(option)
                                        }>
                                        <span>{option}</span>
                                        {isSelected && <Check size={17} />}
                                    </button>
                                );
                            })
                        ) : (
                            <p className="brand-model-filter__empty">No results found</p>
                        )}
                    </div>

                    <div className="brand-model-filter__actions">
                        <button type="button" className="brand-model-filter__clear" onClick={handleClear}>
                            Clear
                        </button>

                        <button type="button" className="brand-model-filter__done" onClick={handleDone}>
                            Done
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default BrandModelFilter;

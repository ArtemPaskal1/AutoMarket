//@ts-nocheck
import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import './YearFilter.scss';

function YearFilter({ yearFrom, setYearFrom, yearTo, setYearTo }) {
    const [isOpen, setIsOpen] = useState(false);
    const [tempYearFrom, setTempYearFrom] = useState(yearFrom);
    const [tempYearTo, setTempYearTo] = useState(yearTo);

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

    const currentYear = new Date().getFullYear();

    const isInvalidRange = tempYearFrom !== '' && tempYearTo !== '' && Number(tempYearFrom) > Number(tempYearTo);

    const years = Array.from({ length: currentYear - 1900 + 1 }, (_, index) => currentYear - index);

    const displayedYearFrom = isOpen ? tempYearFrom : yearFrom;
    const displayedYearTo = isOpen ? tempYearTo : yearTo;

    const hasDisplayedYear = displayedYearFrom !== '' || displayedYearTo !== '';

    const handleToggle = () => {
        if (isOpen) {
            setIsOpen(false);
            return;
        }

        setTempYearFrom(yearFrom);
        setTempYearTo(yearTo);
        setIsOpen(true);
    };

    const handleApply = () => {
        if (isInvalidRange) return;

        setYearFrom(tempYearFrom);
        setYearTo(tempYearTo);
        setIsOpen(false);
    };

    return (
        <div className="year-filter" ref={filterRef}>
            <button type="button" className="year-filter__trigger" aria-expanded={isOpen} onClick={handleToggle}>
                <span className="year-filter__content">
                    {hasDisplayedYear && <span className="year-filter__label">Year of manufacture</span>}

                    <span className="year-filter__value">
                        {hasDisplayedYear
                            ? `${displayedYearFrom || 'Any'} – ${displayedYearTo || 'Any'}`
                            : 'Year of manufacture'}
                    </span>
                </span>

                <ChevronDown size={18} />
            </button>

            {isOpen && (
                <div className="year-filter__dropdown">
                    <div className="year-filter__columns">
                        <div className="year-filter__column">
                            <h3>From</h3>

                            <div className="year-filter__list">
                                {years.map((year) => (
                                    <button
                                        key={year}
                                        type="button"
                                        className={`year-filter__option ${
                                            tempYearFrom === String(year) ? 'year-filter__option--selected' : ''
                                        }`}
                                        onClick={() => setTempYearFrom(String(year))}>
                                        {year}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="year-filter__column">
                            <h3>To</h3>

                            <div className="year-filter__list">
                                {years.map((year) => (
                                    <button
                                        key={year}
                                        type="button"
                                        className={`year-filter__option ${
                                            tempYearTo === String(year) ? 'year-filter__option--selected' : ''
                                        }`}
                                        onClick={() => setTempYearTo(String(year))}>
                                        {year}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {isInvalidRange && (
                        <p className="year-filter__error">The starting year cannot be greater than the ending year.</p>
                    )}

                    <div className="year-filter__actions">
                        <button
                            type="button"
                            className="year-filter__clear"
                            onClick={() => {
                                setTempYearFrom('');
                                setTempYearTo('');
                            }}>
                            Clear
                        </button>

                        <button
                            type="button"
                            className="year-filter__apply"
                            disabled={isInvalidRange}
                            onClick={handleApply}>
                            Apply
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default YearFilter;

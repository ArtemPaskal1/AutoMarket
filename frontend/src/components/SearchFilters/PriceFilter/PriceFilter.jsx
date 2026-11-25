//@ts-nocheck
import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import './PriceFilter.scss';

function PriceFilter({ minPrice, maxPrice, currency, setMinPrice, setMaxPrice, setCurrency }) {
    const [isOpen, setIsOpen] = useState(false);

    const [tempMinPrice, setTempMinPrice] = useState(minPrice);
    const [tempMaxPrice, setTempMaxPrice] = useState(maxPrice);
    const [tempCurrency, setTempCurrency] = useState(currency);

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

    const displayedMinPrice = isOpen ? tempMinPrice : minPrice;
    const displayedMaxPrice = isOpen ? tempMaxPrice : maxPrice;
    const displayedCurrency = isOpen ? tempCurrency : currency;

    const hasDisplayedPrice = displayedMinPrice !== '' || displayedMaxPrice !== '';

    const currencySymbol = displayedCurrency === 'EUR' ? '€' : '$';

    const hasBothPrices = tempMinPrice !== '' && tempMaxPrice !== '';

    const reversedRange = hasBothPrices && Number(tempMinPrice) > Number(tempMaxPrice);

    const hasNegativePrice = Number(tempMinPrice) < 0 || Number(tempMaxPrice) < 0;

    const isInvalidRange = reversedRange || hasNegativePrice;

    const handleToggle = () => {
        if (isOpen) {
            setIsOpen(false);
            return;
        }

        setTempMinPrice(minPrice);
        setTempMaxPrice(maxPrice);
        setTempCurrency(currency);
        setIsOpen(true);
    };

    const handleApply = () => {
        if (isInvalidRange) return;

        setMinPrice(tempMinPrice);
        setMaxPrice(tempMaxPrice);
        setCurrency(tempCurrency);
        setIsOpen(false);
    };

    return (
        <div className="price-filter" ref={filterRef}>
            <button type="button" className="price-filter__trigger" aria-expanded={isOpen} onClick={handleToggle}>
                <span className="price-filter__content">
                    {hasDisplayedPrice && <span className="price-filter__label">Price range</span>}

                    <span className="price-filter__value">
                        {hasDisplayedPrice
                            ? `${currencySymbol} ${displayedMinPrice || 'Any'} – ${displayedMaxPrice || 'Any'}`
                            : 'Price'}
                    </span>
                </span>

                <ChevronDown size={18} />
            </button>

            {isOpen && (
                <div className="price-filter__dropdown">
                    <div
                        className={`price-filter__currencies ${
                            tempCurrency === 'USD' ? 'price-filter__currencies--usd' : ''
                        }`}>
                        <button
                            type="button"
                            className={`price-filter__currency ${
                                tempCurrency === 'EUR' ? 'price-filter__currency--active' : ''
                            }`}
                            onClick={() => setTempCurrency('EUR')}>
                            € EUR
                        </button>

                        <button
                            type="button"
                            className={`price-filter__currency ${
                                tempCurrency === 'USD' ? 'price-filter__currency--active' : ''
                            }`}
                            onClick={() => setTempCurrency('USD')}>
                            $ USD
                        </button>
                    </div>

                    <div className="price-filter__fields">
                        <div className="price-filter__field">
                            <input
                                type="number"
                                className="price-filter__input"
                                min="0"
                                aria-label="Minimum price"
                                placeholder="From"
                                value={tempMinPrice}
                                onChange={(event) => setTempMinPrice(event.target.value)}
                            />
                        </div>

                        <div className="price-filter__field">
                            <input
                                type="number"
                                className="price-filter__input"
                                min="0"
                                aria-label="Maximum price"
                                placeholder="To"
                                value={tempMaxPrice}
                                onChange={(event) => setTempMaxPrice(event.target.value)}
                            />
                        </div>
                    </div>

                    {isInvalidRange && <p className="price-filter__error">Invalid price range</p>}

                    <div className="price-filter__actions">
                        <button
                            type="button"
                            className="price-filter__clear"
                            onClick={() => {
                                setTempMinPrice('');
                                setTempMaxPrice('');
                            }}>
                            Clear
                        </button>

                        <button
                            type="button"
                            className="price-filter__apply"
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

export default PriceFilter;

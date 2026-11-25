//@ts-nocheck
import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import './VehicleTypeFilter.scss';

function VehicleTypeFilter({ vehicleType, setVehicleType }) {
    const [isOpen, setIsOpen] = useState(false);
    const [tempVehicleType, setTempVehicleType] = useState(vehicleType);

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

    const displayedType = isOpen ? tempVehicleType : vehicleType;

    const vehicleTypes = ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Wagon', 'Convertible', 'Pickup', 'Van'];

    const handleToggle = () => {
        if (isOpen) {
            setIsOpen(false);
            return;
        }

        setTempVehicleType(vehicleType);
        setIsOpen(true);
    };

    const handleApply = () => {
        setVehicleType(tempVehicleType);
        setIsOpen(false);
    };

    return (
        <div className="vehicle-type-filter" ref={filterRef}>
            <button
                type="button"
                className="vehicle-type-filter__trigger"
                aria-expanded={isOpen}
                onClick={handleToggle}>
                <span className="vehicle-type-filter__content">
                    {displayedType && <span className="vehicle-type-filter__label">Vehicle type</span>}

                    <span className="vehicle-type-filter__value">{displayedType || 'Vehicle type'}</span>
                </span>

                <ChevronDown size={18} />
            </button>

            {isOpen && (
                <div className="vehicle-type-filter__dropdown">
                    <div className="vehicle-type-filter__options">
                        {vehicleTypes.map((type) => (
                            <button
                                type="button"
                                key={type}
                                className={`vehicle-type-filter__option ${
                                    tempVehicleType === type ? 'vehicle-type-filter__option--selected' : ''
                                }`}
                                onClick={() => setTempVehicleType(type)}>
                                {type}
                            </button>
                        ))}
                    </div>

                    <div className="vehicle-type-filter__actions">
                        <button
                            type="button"
                            className="vehicle-type-filter__clear"
                            onClick={() => setTempVehicleType('')}>
                            Clear
                        </button>

                        <button type="button" className="vehicle-type-filter__apply" onClick={handleApply}>
                            Apply
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default VehicleTypeFilter;

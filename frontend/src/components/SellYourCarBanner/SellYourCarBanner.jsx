//@ts-nocheck
import { NavLink } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './SellYourCarBanner.scss';

function SellYourCarBanner() {
    return (
        <section className="sell-your-car">
            <div className="sell-your-car__inner">
                <div className="sell-your-car__banner">
                    <div className="sell-your-car__content">
                        <h2 className="sell-your-car__title">Ready to sell your car?</h2>

                        <p className="sell-your-car__description">
                            Get the best price for your vehicle. Create your listing in just a few easy steps.
                        </p>

                        <NavLink to="/sell" className="sell-your-car__button">
                            Sell your car
                            <ArrowRight size={20} />
                        </NavLink>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default SellYourCarBanner;

//@ts-nocheck
import { BadgeCheck, ShieldCheck, Percent, Headset } from "lucide-react";
import "./Advantages.scss";

const advantages = [
    {
        id: 1,
        icon: BadgeCheck,
        title: "Trusted sellers",
        description: "Verified dealers and private sellers"
    },
    {
        id: 2,
        icon: ShieldCheck,
        title: "Wide selection",
        description: "Thousands of cars in one place"
    },
    {
        id: 3,
        icon: Percent,
        title: "Best prices",
        description: "Great deals and no hidden fees"
    },
    {
        id: 4,
        icon: Headset,
        title: "24/7 support",
        description: "We're here to help"
    }
];

function Advantages() {
    return (
        <section className="advantages">
            <div className="advantages__inner">
                <div className="advantages__list">
                    {advantages.map((advantage) => {
                        const Icon = advantage.icon;

                        return (
                            <div
                                className="advantages__item"
                                key={advantage.id}>
                                <div className="advantages__icon">
                                    <Icon size={24}/>
                                </div>

                                <div className="advantages__content">
                                    <h3 className="advantages__title">
                                        {advantage.title}
                                    </h3>

                                    <p className="advantages__description">
                                        {advantage.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default Advantages;

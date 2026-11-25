
//@ts-nocheck
import { NavLink } from "react-router-dom";
import "./BodyTypeCategories.scss";

const categories = [
        {
            id: 1,
            name: "SUV",
            image: "/images/body-types/suv-rav4.webp",
            alt: "Toyota RAV4",
            count: 8420
        },
        {
            id: 2,
            name: "Sedan",
            image: "/images/body-types/sedan-toyota.webp",
            alt: "Toyota Camry",
            count: 6120
        },
        {
            id: 3,
            name: "Hatchback",
            image: "/images/body-types/hatchback-vw-golf.webp",
            alt: "Volkswagen Golf",
            count: 4980
        },
        {
            id: 4,
            name: "Wagon",
            image: "/images/body-types/wagon-volvo.webp",
            alt: "Volvo V60",
            count: 3120
        },
        {
            id: 5,
            name: "Coupe",
            image: "/images/body-types/coupe-bmw.webp",
            alt: "BMW 4 Series Coupe",
            count: 1420
        },
        {
            id: 6,
            name: "Pickup",
            image: "/images/body-types/pickup-fordRanger.webp",
            alt: "Ford Ranger",
            count: 980
        },
        {
            id: 7,
            name: "Van",
            image: "/images/body-types/van-mercedes.webp",
            alt: "Mercedes-Benz V-Class",
            count: 1860
        },
        {
            id: 8,
            name: "Convertible",
            image: "/images/body-types/convertible-ford-mustang.webp",
            alt: "Ford Mustang Convertible",
            count: 570
        }
    ];

function BodyTypeCategories() {

    return (
        <section className="body-type-categories">
            <div className="body-type-categories__inner">
                <div className="body-type-categories__header">
                    <h2 className="body-type-categories__title">
                        Browse by body type
                    </h2>

                    <NavLink
                        to="/catalog"
                        className="body-type-categories__view-all"
                    >
                        View all
                    </NavLink>
                </div>

                <div className="body-type-categories__grid">

                    {categories.map((category) => {
                        return (
                            <NavLink
                                key={category.id}
                                to={`/catalog?vehicleType=${category.name}`}
                                className="body-type-categories__card">
                                <div className="body-type-categories__image-wrapper">
                                    <img
                                        className="body-type-categories__image"
                                        src={category.image}
                                        alt={category.alt}
                                        loading="lazy"/>
                                </div>
                                <div className="body-type-categories__info">
                                    <h3 className="body-type-categories__name">
                                        {category.name}
                                    </h3>
                                    <p className="body-type-categories__count">
                                        {category.count.toLocaleString("en-US")} cars
                                    </p>
                                </div>
                            </NavLink>
                        )
                    })}
                </div>
            </div>
        </section>
    );
}

export default BodyTypeCategories;

// @ts-nocheck
import "./Home.scss"

import { Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import BrandModelFilter from "../../components/SearchFilters/BrandModelFilter/BrandModelFilter";
import YearFilter from "../../components/SearchFilters/YearFilter/YearFilter";
import PriceFilter from "../../components/SearchFilters/PriceFilter/PriceFilter";
import VehicleTypeFilter from "../../components/SearchFilters/VehicleTypeFilter/VehicleTypeFilter";
import BodyTypeCategories from "../../components/BodyTypeCategories/BodyTypeCategories";
import RecommendedCars from "../../components/RecommendedCars/RecommendedCars";
import Advantages from "../../components/Advantages/Advantages";
import SellYourCarBanner from "../../components/SellYourCarBanner/SellYourCarBanner";

function HomePage() {
    const [selectedBrand, setSelectedBrand] = useState("");
    const [selectedModels, setSelectedModels] = useState([]);

    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [currency, setCurrency] = useState("EUR")

    const [yearFrom, setYearFrom] = useState("");
    const [yearTo, setYearTo] = useState("");

    const [vehicleType, setVehicleType] = useState("")

    const navigate = useNavigate()

    const handleSearch = (event) => {
        event.preventDefault();
        const params = new URLSearchParams();

        if (selectedBrand) {
            params.set("brand", selectedBrand)
        }

        selectedModels.forEach(model => {
            params.append("model", model);
        });

        if (minPrice) {
            params.set("minPrice", minPrice)
        }

        if (maxPrice) {
            params.set("maxPrice", maxPrice)
        }

        if (minPrice || maxPrice) {
            params.set("currency", currency);
        }

        if (yearFrom) {
            params.set("yearFrom", yearFrom);
        }

        if (yearTo) {
            params.set("yearTo", yearTo);
        }

        if (vehicleType) {
            params.set("vehicleType", vehicleType)
        }

        const query = params.toString();
        navigate(query ? `/catalog?${query}` : "/catalog");
    }
    return (
        <main>
            <section className="hero">
                <div className="hero__inner">
                    <div className="hero__content">
                        <h1 className="hero__title">Find your new car</h1>
                        <p className="hero__subtitle">Explore thousands of cars from trusted sellers</p>
                    </div>

                    <div className="hero__search">
                        <form className="hero__form" onSubmit={handleSearch}>
                            <div className="hero__field">

                                <BrandModelFilter
                                    selectedBrand={selectedBrand}
                                    setSelectedBrand={setSelectedBrand}
                                    selectedModels={selectedModels}
                                    setSelectedModels={setSelectedModels}
                                />

                            </div>
                            
                            <div className="hero__field">

                                <YearFilter
                                    yearFrom={yearFrom}
                                    setYearFrom={setYearFrom}
                                    yearTo={yearTo}
                                    setYearTo={setYearTo}
                                />

                            </div>

                            <div className="hero__field">

                                <PriceFilter
                                    minPrice={minPrice}
                                    maxPrice={maxPrice}
                                    currency={currency}
                                    setMinPrice={setMinPrice}
                                    setMaxPrice={setMaxPrice}
                                    setCurrency={setCurrency}
                                />

                            </div>

                            <div className="hero__field">

                                <VehicleTypeFilter
                                    vehicleType={vehicleType}
                                    setVehicleType={setVehicleType}
                                />

                            </div>


                            <button type="submit" className="hero__submit">
                                <Search size={18} strokeWidth={2} aria-hidden="true" />
                                Search cars
                            </button>
                        </form>
                    </div>
                </div>
            </section>
            <Advantages/>
            <BodyTypeCategories/>
            <RecommendedCars/>
            <SellYourCarBanner/>
        </main>
    )
}

export default HomePage
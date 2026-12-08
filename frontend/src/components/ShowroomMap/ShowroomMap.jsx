//@ts-nocheck
import { useEffect } from 'react';
import { icon } from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/leaflet.css';

import './ShowroomMap.scss';

const cartoKey = import.meta.env.VITE_CARTO_BASEMAP_KEY;
const openStreetMapAttribution = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const cartoAttribution = '© <a href="https://carto.com/attribution/">CARTO</a>';

const showroomPin = icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIconRetina,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

function MapInteraction({ focusPosition, onPick }) {
    const map = useMap();

    useMapEvents({
        click(event) {
            if (!onPick) return;

            const { lat, lng } = event.latlng.wrap();
            onPick({ lat, lng });
        }
    });

    useEffect(() => {
        if (focusPosition) {
            map.setView(focusPosition, 17);
        }
    }, [focusPosition, map]);

    return null;
}

function ShowroomMap({ position, focusPosition, onPick, mapRef, initialView }) {
    const tileUrl = cartoKey
        ? `https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoKey)}`
        : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

    return (
        <MapContainer
            className="showroom-map"
            ref={mapRef}
            center={initialView?.center ?? position ?? [42.7, 25.5]}
            zoom={initialView?.zoom ?? (position ? 17 : 7)}
            scrollWheelZoom>
            <TileLayer
                url={tileUrl}
                maxZoom={20}
                maxNativeZoom={cartoKey ? 18 : 19}
                attribution={cartoKey ? `${openStreetMapAttribution}, ${cartoAttribution}` : openStreetMapAttribution}
            />
            <MapInteraction focusPosition={focusPosition} onPick={onPick} />
            {position && (
                <Marker
                    position={position}
                    icon={showroomPin}
                    alt="Showroom pin"
                    eventHandlers={onPick ? { click: () => onPick(position) } : undefined}
                />
            )}
        </MapContainer>
    );
}

export default ShowroomMap;

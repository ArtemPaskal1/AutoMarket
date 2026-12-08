import { useRef, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import ShowroomMap from '../../components/ShowroomMap/ShowroomMap.jsx';

function ListingShowroomMap({ position }) {
    const previewMapRef = useRef(null);
    const expandedMapRef = useRef(null);
    const dialogRef = useRef(null);
    const expandButtonRef = useRef(null);
    const [expandedView, setExpandedView] = useState(null);

    function handleExpand() {
        const map = previewMapRef.current;
        if (!map) return;

        setExpandedView({ center: map.getCenter(), zoom: map.getZoom() });
        dialogRef.current.showModal();
    }

    function handleClose() {
        const expandedMap = expandedMapRef.current;
        if (expandedMap) {
            previewMapRef.current?.setView(expandedMap.getCenter(), expandedMap.getZoom(), { animate: false });
        }

        setExpandedView(null);
        expandButtonRef.current?.focus({ preventScroll: true });
    }

    return (
        <div className="car-details__seller-map">
            <ShowroomMap position={position} mapRef={previewMapRef} />
            <button
                className="car-details__map-button car-details__map-button--expand"
                ref={expandButtonRef}
                type="button"
                aria-haspopup="dialog"
                aria-controls="showroom-map-dialog"
                onClick={handleExpand}>
                <Maximize2 size={16} aria-hidden="true" />
                Expand map
            </button>

            <dialog
                className="car-details__map-dialog"
                id="showroom-map-dialog"
                ref={dialogRef}
                aria-labelledby="showroom-map-dialog-title"
                onClose={handleClose}
                onClick={(event) => {
                    if (event.target === event.currentTarget) event.currentTarget.close();
                }}>
                <div className="car-details__map-dialog-content">
                    <div className="car-details__map-toolbar">
                        <h2 className="car-details__map-title" id="showroom-map-dialog-title">Showroom map</h2>
                        <button
                            className="car-details__map-button"
                            type="button"
                            aria-label="Close showroom map"
                            onClick={() => dialogRef.current.close()}>
                            <X size={21} aria-hidden="true" />
                        </button>
                    </div>

                    {expandedView && (
                        <ShowroomMap position={position} mapRef={expandedMapRef} initialView={expandedView} />
                    )}
                </div>
            </dialog>
        </div>
    );
}

export default ListingShowroomMap;

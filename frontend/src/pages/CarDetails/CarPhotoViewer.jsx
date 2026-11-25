//@ts-nocheck
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw, X } from 'lucide-react';
import './CarPhotoViewer.scss';

function CarPhotoViewer({ photos, activePhotoIndex, title, onPrevious, onNext, onClose }) {
    const dialogRef = useRef(null);
    const viewportRef = useRef(null);
    const dragRef = useRef(null);
    const [zoomLevel, setZoomLevel] = useState(4);
    const [isDragging, setIsDragging] = useState(false);
    const [loadedPhotoUrl, setLoadedPhotoUrl] = useState('');
    const [failedPhotoUrl, setFailedPhotoUrl] = useState('');

    const photo = photos[activePhotoIndex];
    const isPhotoLoaded = loadedPhotoUrl === photo.url;
    const isPhotoFailed = failedPhotoUrl === photo.url;

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog.showModal();

        return () => {
            if (dialog.open) dialog.close();
        };
    }, []);

    useEffect(() => {
        const viewport = viewportRef.current;

        function handleWheel(event) {
            event.preventDefault();
            if (event.deltaY === 0) return;

            setZoomLevel((previousLevel) => {
                const nextLevel = previousLevel + (event.deltaY < 0 ? 1 : -1);
                return Math.max(4, Math.min(16, nextLevel));
            });
        }

        viewport.addEventListener('wheel', handleWheel, { passive: false });

        return () => viewport.removeEventListener('wheel', handleWheel);
    }, []);

    useEffect(() => {
        setZoomLevel(4);
        setIsDragging(false);
        dragRef.current = null;
    }, [activePhotoIndex]);

    useEffect(() => {
        const viewport = viewportRef.current;

        function centerPhoto() {
            viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
            viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
            dragRef.current = null;
            setIsDragging(false);
        }

        centerPhoto();
        window.addEventListener('resize', centerPhoto);

        return () => window.removeEventListener('resize', centerPhoto);
    }, [zoomLevel, activePhotoIndex]);

    function handleZoomIn() {
        setZoomLevel((previousLevel) => Math.min(16, previousLevel + 2));
    }

    function handleZoomOut() {
        setZoomLevel((previousLevel) => Math.max(4, previousLevel - 2));
    }

    function handleResetZoom() {
        setZoomLevel(4);
    }

    function handlePointerDown(event) {
        if (zoomLevel <= 4 || event.button !== 0 || dragRef.current || isPhotoFailed) return;

        event.preventDefault();
        dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            scrollLeft: event.currentTarget.scrollLeft,
            scrollTop: event.currentTarget.scrollTop
        };

        event.currentTarget.setPointerCapture(event.pointerId);
        setIsDragging(true);
    }

    function handlePointerMove(event) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;

        event.currentTarget.scrollLeft = drag.scrollLeft - (event.clientX - drag.startX);
        event.currentTarget.scrollTop = drag.scrollTop - (event.clientY - drag.startY);
    }

    function handlePointerEnd(event) {
        if (dragRef.current?.pointerId !== event.pointerId) return;

        dragRef.current = null;
        setIsDragging(false);

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    }

    function handleKeyDown(event) {
        if (event.ctrlKey || event.metaKey || event.altKey) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            onClose();
        } else if (event.key === 'ArrowLeft' && photos.length > 1) {
            event.preventDefault();
            onPrevious();
        } else if (event.key === 'ArrowRight' && photos.length > 1) {
            event.preventDefault();
            onNext();
        }
    }

    return (
        <dialog
            className="car-photo-viewer"
            ref={dialogRef}
            aria-label={`Photos of ${title}`}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onKeyDown={handleKeyDown}
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}>
            <div className="car-photo-viewer__content">
                <div className="car-photo-viewer__toolbar">
                    <p className="car-photo-viewer__title">{title}</p>
                    <span className="car-photo-viewer__counter" role="status">
                        {activePhotoIndex + 1} / {photos.length}
                    </span>

                    <div className="car-photo-viewer__tools" role="group" aria-label="Photo controls">
                        <button
                            className="car-photo-viewer__button"
                            type="button"
                            onClick={handleZoomOut}
                            disabled={zoomLevel <= 4 || isPhotoFailed}
                            aria-label="Zoom out">
                            <Minus size={20} aria-hidden="true" />
                        </button>
                        <output className="car-photo-viewer__zoom" aria-label="Zoom level">
                            {zoomLevel * 25}%
                        </output>
                        <button
                            className="car-photo-viewer__button"
                            type="button"
                            onClick={handleZoomIn}
                            disabled={zoomLevel >= 16 || isPhotoFailed}
                            aria-label="Zoom in">
                            <Plus size={20} aria-hidden="true" />
                        </button>
                        <button
                            className="car-photo-viewer__button"
                            type="button"
                            onClick={handleResetZoom}
                            disabled={zoomLevel === 4}
                            aria-label="Reset zoom">
                            <RotateCcw size={19} aria-hidden="true" />
                        </button>
                        <button
                            className="car-photo-viewer__button car-photo-viewer__button--close"
                            type="button"
                            onClick={onClose}
                            aria-label="Close photo viewer"
                            autoFocus>
                            <X size={23} aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <div className="car-photo-viewer__stage">
                    <div
                        className={`car-photo-viewer__viewport${zoomLevel > 4 ? ' car-photo-viewer__viewport--zoomed' : ''}${isDragging ? ' car-photo-viewer__viewport--dragging' : ''}`}
                        ref={viewportRef}
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerEnd}
                        onPointerCancel={handlePointerEnd}
                        onLostPointerCapture={handlePointerEnd}
                        onDoubleClick={() => setZoomLevel((previousLevel) => (previousLevel === 4 ? 8 : 4))}>
                        <div className={`car-photo-viewer__canvas car-photo-viewer__canvas--zoom-${zoomLevel}`}>
                            {isPhotoFailed ? (
                                <p className="car-photo-viewer__message" role="alert">
                                    Could not load this photo.
                                </p>
                            ) : (
                                <img
                                    className={`car-photo-viewer__image${!isPhotoLoaded ? ' car-photo-viewer__image--loading' : ''}`}
                                    key={photo.url}
                                    src={photo.url}
                                    alt={`${title} — photo ${activePhotoIndex + 1}`}
                                    draggable={false}
                                    onLoad={() => setLoadedPhotoUrl(photo.url)}
                                    onError={() => setFailedPhotoUrl(photo.url)}
                                />
                            )}
                        </div>
                    </div>

                    {!isPhotoLoaded && !isPhotoFailed ? (
                        <p className="car-photo-viewer__loading" role="status">
                            Loading photo...
                        </p>
                    ) : null}

                    {photos.length > 1 ? (
                        <>
                            <button
                                className="car-photo-viewer__arrow car-photo-viewer__arrow--previous"
                                type="button"
                                onClick={onPrevious}
                                aria-label="Previous photo">
                                <ChevronLeft size={26} aria-hidden="true" />
                            </button>
                            <button
                                className="car-photo-viewer__arrow car-photo-viewer__arrow--next"
                                type="button"
                                onClick={onNext}
                                aria-label="Next photo">
                                <ChevronRight size={26} aria-hidden="true" />
                            </button>
                        </>
                    ) : null}
                </div>

                <p className="car-photo-viewer__hint">
                    Use + / − or scroll to zoom · Drag to move · Double-click to zoom or reset
                </p>
            </div>
        </dialog>
    );
}

export default CarPhotoViewer;

"use client";

import { Map, MapTileLayer } from "@/components/ui/map";
import { MapPin } from "lucide-react";
import { useEffect } from "react";
import { useMap, useMapEvents } from "react-leaflet";

type StoreMapPickerProps = {
    onLocationChange: (latitude: number, longitude: number) => void;
    latitude?: number;
    longitude?: number;
};

function MapMovementHandler({
    onLocationChange,
    latitude,
    longitude,
}: StoreMapPickerProps) {
    useMapEvents({
        moveend(event) {
            const center = event.target.getCenter();
            const nextLat = Number(center.lat.toFixed(6));
            const nextLng = Number(center.lng.toFixed(6));

            // Ignore moveend triggered by programmatic recenter.
            if (
                typeof latitude === "number" &&
                typeof longitude === "number" &&
                Number.isFinite(latitude) &&
                Number.isFinite(longitude) &&
                Math.abs(center.lat - latitude) < 0.00005 &&
                Math.abs(center.lng - longitude) < 0.00005
            ) {
                return;
            }

            onLocationChange(nextLat, nextLng);
        },
    });

    return null;
}

function RecenterOnChange({
    latitude,
    longitude,
}: {
    latitude?: number;
    longitude?: number;
}) {
    const map = useMap();

    useEffect(() => {
        if (typeof latitude !== "number" || typeof longitude !== "number") return;
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

        const center = map.getCenter();
        if (
            Math.abs(center.lat - latitude) < 0.00005 &&
            Math.abs(center.lng - longitude) < 0.00005
        ) {
            return;
        }

        map.setView([latitude, longitude], Math.max(map.getZoom(), 15), { animate: false });
    }, [latitude, longitude, map]);

    return null;
}

export default function StoreMapPicker({
    onLocationChange,
    latitude,
    longitude,
}: StoreMapPickerProps) {
    const hasCoords =
        typeof latitude === "number" &&
        typeof longitude === "number" &&
        Number.isFinite(latitude) &&
        Number.isFinite(longitude);

    return (
        <div className="flex items-center ">
            <div className="space-y-2">
                <div className="relative max-w-120 h-65 overflow-hidden rounded-xl border">
                    <Map
                        center={[hasCoords ? latitude : 22.5489, hasCoords ? longitude : 88.3579]}
                        zoom={13}
                        className="h-full w-full"
                    >
                        <MapTileLayer
                            url={"https://api.maptiler.com/maps/streets-v4/256/{z}/{x}/{y}.png?key=" + process.env.NEXT_PUBLIC_MAPTILER_API_KEY}
                            attribution='&copy; <a href="https://www.maptiler.com/">MapTiler</a> &copy; OpenStreetMap contributors'
                        />

                        <MapMovementHandler
                            onLocationChange={onLocationChange}
                            latitude={latitude}
                            longitude={longitude}
                        />
                        <RecenterOnChange latitude={latitude} longitude={longitude} />
                    </Map>

                    {/* Fixed centre pin */}
                    <div className="pointer-events-none absolute left-1/2 top-1/2 z-100 -translate-x-1/2 -translate-y-full">
                        <MapPin
                            size={42}
                            className="fill-emerald-600 text-white drop-shadow-md"
                        />
                    </div>
                </div>

                <p className="text-xs text-muted-foreground">
                    Drag the map to position the pin at your store location.
                    Latitude and longitude will update automatically.
                </p>
            </div>
        </div>
    );
}

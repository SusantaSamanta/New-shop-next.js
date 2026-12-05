
"use client";

import { Map, MapTileLayer } from "@/components/ui/map";
import { MapPin } from "lucide-react";
import { useMapEvents } from "react-leaflet";

type StoreMapPickerProps = {
    onLocationChange: (latitude: number, longitude: number) => void;
};

function MapMovementHandler({
    onLocationChange,
}: StoreMapPickerProps) {
    useMapEvents({
        moveend(event) {
            const center = event.target.getCenter();

            onLocationChange(
                Number(center.lat.toFixed(6)),
                Number(center.lng.toFixed(6))
            );
        },
    });

    return null;
}

export default function StoreMapPicker({
    onLocationChange,
}: StoreMapPickerProps) {
    return (
        <div className="flex items-center ">
            <div className="space-y-2">
                <div className="relative max-w-150 h-80 overflow-hidden rounded-xl border">
                    <Map
                        center={[22.5489, 88.3579]}
                        zoom={13}
                        className="h-full w-full"
                    >
                        <MapTileLayer
                            url={`https://api.maptiler.com/maps/streets-v4/256/{z}/{x}/{y}.png?key=${process.env.NEXT_PUBLIC_MAPTILER_API_KEY}`}
                            attribution='&copy; <a href="https://www.maptiler.com/">MapTiler</a> &copy; OpenStreetMap contributors'
                        />

                        <MapMovementHandler
                            onLocationChange={onLocationChange}
                        />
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

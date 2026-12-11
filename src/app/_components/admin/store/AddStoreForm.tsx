
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Store, Save, ArrowLeft } from "lucide-react";
import StoreMapPicker from "./StoreMapPicker";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function AddStoreForm() {
    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const storeData = Object.fromEntries(formData.entries());

        console.log("Store Data:", storeData);
    };

    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");

    const handleMapLocationChange = (lat: number, lng: number) => {
        setLatitude(lat.toString());
        setLongitude(lng.toString());
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">

            {/* Store Information */}
            <div className="rounded-2xl border bg-background p-5 md:p-6 space-y-5">
                <div className="flex items-center gap-3 border-b pb-4">
                    <div className="rounded-lg bg-primary/10 p-2">
                        <Store className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h2 className="font-semibold">Store Information</h2>
                        <p className="text-sm text-muted-foreground">
                            Enter the basic details of your store.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="name">Store Name *</Label>
                        <Input
                            id="name"
                            name="name"
                            placeholder="e.g. Medinipur Main Store"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="slug">Store Slug *</Label>
                        <Input
                            id="slug"
                            name="slug"
                            placeholder="e.g. medinipur-main"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="managerId">Store Manager *</Label>
                        <select
                            id="managerId"
                            name="managerId"
                            required
                            defaultValue=""
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                            <option value="" disabled>
                                Select Store Manager
                            </option>
                            <option value="manager-1">Rahul Das</option>
                            <option value="manager-2">Amit Ghosh</option>
                            <option value="manager-3">Sourav Jana</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Contact Information */}
            <div className="rounded-2xl border bg-background p-5 md:p-6 space-y-5">
                <div>
                    <h2 className="font-semibold">Contact Information</h2>
                    <p className="text-sm text-muted-foreground">
                        Add contact details for this store.
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                            id="phone"
                            name="phone"
                            type="tel"
                            placeholder="Enter phone number"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="store@example.com"
                        />
                    </div>
                </div>
            </div>

            {/* Store Location */}
            <div className="rounded-2xl border bg-background p-5 md:p-6 space-y-5">
                <div>
                    <h2 className="font-semibold">Store Location</h2>
                    <p className="text-sm text-muted-foreground">
                        Enter the physical address of your store.
                    </p>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="address">Full Address *</Label>
                    <Textarea
                        id="address"
                        name="address"
                        placeholder="Enter complete store address"
                        rows={3}
                        required
                    />
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-2">
                        <Label htmlFor="city">City *</Label>
                        <Input
                            id="city"
                            name="city"
                            placeholder="e.g. Midnapore"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="state">State *</Label>
                        <Input
                            id="state"
                            name="state"
                            placeholder="e.g. West Bengal"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="pincode">PIN Code *</Label>
                        <Input
                            id="pincode"
                            name="pincode"
                            placeholder="e.g. 721101"
                            maxLength={6}
                            required
                        />
                    </div>
                </div>
                {/* Latitude and Longitude */}
                <div className="space-y-4 border-t pt-5">

                    <div>
                        <h3 className="text-sm font-semibold">
                            Geographic Coordinates
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Enter coordinates manually or select a location using the map.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">

                        <div className="space-y-2">
                            <Label htmlFor="latitude">Latitude *</Label>
                            <Input
                                id="latitude"
                                name="latitude"
                                type="number"
                                step="any"
                                min="-90"
                                max="90"
                                placeholder="e.g. 22.425000"
                                value={latitude}
                                onChange={(e) => setLatitude(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="longitude">Longitude *</Label>
                            <Input
                                id="longitude"
                                name="longitude"
                                type="number"
                                step="any"
                                min="-180"
                                max="180"
                                placeholder="e.g. 87.319000"
                                value={longitude}
                                onChange={(e) => setLongitude(e.target.value)}
                                required
                            />
                        </div>

                    </div>

                    {/* Map Picker */}
                    <div className="space-y-3">

                        <div className="flex items-center justify-between">
                            <Label>Select on Map</Label>
                            <span className="text-xs text-muted-foreground">
                                MapTiler
                            </span>
                        </div>

                        <StoreMapPicker
                            onLocationChange={handleMapLocationChange}
                        />

                    </div>

                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="serviceRadius">
                            Service Radius (KM) *
                        </Label>
                        <Input
                            id="serviceRadius"
                            name="serviceRadius"
                            type="number"
                            min="1"
                            placeholder="e.g. 5"
                            required
                        />
                        <p className="text-xs text-muted-foreground">
                            Maximum distance this store can serve from its location.
                        </p>
                    </div>

                </div>

            </div>

            {/* Store Status */}
            <div className="rounded-2xl border bg-background p-5 md:p-6 space-y-5">
                <div>
                    <h2 className="font-semibold">Store Status</h2>
                    <p className="text-sm text-muted-foreground">
                        Enter the physical address of your store.
                    </p>
                </div>
                <div className="grid gap-5 md:grid-cols-3">
                    <div className="space-y-2">
                        <Label htmlFor="status">Store Status</Label>
                        <select
                            id="status"
                            name="status"
                            defaultValue="active"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                        <p className="text-xs text-muted-foreground">
                            Inactive stores will not be considered for customer store assignment.
                        </p>
                    </div>
                </div>

            </div>


            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button variant="outline" type="button" asChild>
                    <Link href="/admin/stores">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Cancel
                    </Link>
                </Button>

                <Button type="submit">
                    <Save className="mr-2 h-4 w-4" />
                    Create Store
                </Button>
            </div>
        </form>
    );
}

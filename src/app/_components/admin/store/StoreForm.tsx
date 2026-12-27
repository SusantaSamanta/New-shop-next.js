"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEffect, useState } from "react";
import * as z from "zod";
import { Controller, useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldError, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { toast } from "sonner";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { Loader2, Store } from "lucide-react";
import StoreMapPicker from "./StoreMapPicker";

export default function StoreForm() {
    const { id } = useParams<{ id?: string }>();
    const router = useRouter();
    const [slugErrorMess, setSlugErrorMess] = useState("");
    const [managerIdError, setManagerIdError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoadingPreviousInfo, setIsLoadingPreviousInfo] = useState(Boolean(id));
    const [isInvalidStore, setIsInvalidStore] = useState(false);

    const storeSchema = z.object({
        name: z.string().min(3, "Minimum 3 characters required"),
        slug: z.string().min(3, "Minimum 3 characters required"),
        managerId: z.string(),
        phone: z.string().min(5, "Phone number is required"),
        email: z.union([z.literal(""), z.string().email("Invalid email address")]),
        address: z.string().min(3, "Address is required"),
        city: z.string().min(2, "City is required"),
        state: z.string().min(2, "State is required"),
        pincode: z.string().min(4, "Pincode is required"),
        latitude: z.number({ message: "Latitude is required" }).min(-90, "Latitude must be between -90 and 90").max(90, "Latitude must be between -90 and 90"),
        longitude: z.number({ message: "Longitude is required" }).min(-180, "Longitude must be between -180 and 180").max(180, "Longitude must be between -180 and 180"),
        serviceRadiusKm: z.number({ message: "Service radius is required" }).min(1, "Service radius must be at least 1"),
        isActive: z.boolean(),
    });

    type FormSchema = z.infer<typeof storeSchema>;

    const form = useForm<FormSchema>({
        resolver: zodResolver(storeSchema) as unknown as Resolver<FormSchema>,
        defaultValues: {
            name: "",
            slug: "",
            managerId: "",
            phone: "",
            email: "",
            address: "",
            city: "",
            state: "",
            pincode: "",
            latitude: undefined as unknown as number,
            longitude: undefined as unknown as number,
            serviceRadiusKm: 5,
            isActive: true,
        },
    });

    const watchedLatitude = useWatch({ control: form.control, name: "latitude" });
    const watchedLongitude = useWatch({ control: form.control, name: "longitude" });

    ///// If the form is in edit mode, fetch previous data ////
    useEffect(() => {
        if (!id) return;

        const fetchStore = async () => {
            try {
                const response = await axios.get(`/api/admin/stores/${id}`);
                const store = response.data?.store;
                if (store) {
                    form.reset({
                        name: store.name ?? "",
                        slug: store.slug ?? "",
                        managerId: store.managerId ?? "",
                        phone: store.phone ?? "",
                        email: store.email ?? "",
                        address: store.address ?? "",
                        city: store.city ?? "",
                        state: store.state ?? "",
                        pincode: store.pincode ?? "",
                        latitude: typeof store.latitude === "number" ? store.latitude : (undefined as unknown as number),
                        longitude: typeof store.longitude === "number" ? store.longitude : (undefined as unknown as number),
                        serviceRadiusKm: typeof store.serviceRadiusKm === "number" ? store.serviceRadiusKm : 5,
                        isActive: store.isActive ?? true,
                    });
                }

            } catch (error) {
                const err = error as { response?: { status?: number; data?: { message?: string } } };
                const message = err.response?.data?.message || "Something went wrong.";
                if (err.response?.status === 404) {
                    setIsInvalidStore(true);
                } else {
                    toast.error(message);
                }
            } finally {
                setIsLoadingPreviousInfo(false);
            }
        };

        fetchStore();
    }, [id, form]);

    const handleMapLocationChange = (lat: number, lng: number) => {
        form.setValue("latitude", lat, { shouldValidate: true, shouldDirty: true });
        form.setValue("longitude", lng, { shouldValidate: true, shouldDirty: true });
    };

    ///////////// Create new store or edit ////////////////
    const onSubmit = async (data: FormSchema) => {
        try {
            setIsSubmitting(true);
            setSlugErrorMess("");
            setManagerIdError("")

            const payload = {
                ...data,
                managerId: data.managerId || null,
                email: data.email || null,
            };

            const response = id
                ? await axios.patch(`/api/admin/stores/${id}`, payload)
                : await axios.post("/api/admin/stores", payload);

            toast.success(response.data.message);
            router.back();
            if (id) {
                // router.push("/admin/stores");
            } else {
                router.push("/admin/stores");
                form.reset();
            }
        } catch (error) {
            const err = error as { response?: { data?: { message?: string } } };
            const message = err.response?.data?.message || "Something went wrong.";
            if (message === "Store slug already exists.") {
                setSlugErrorMess(message);
            } else if (message === "Manager not found.") {
                setManagerIdError(message)
            }
            else {
                toast.error(message);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isInvalidStore) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed bg-background p-10 text-center">
                <p className="text-lg font-semibold text-foreground">Invalid Store ID</p>
                <p className="text-sm text-muted-foreground">
                    No store found with the given id. Please check the URL.
                </p>
            </div>
        );
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 relative">
            {isLoadingPreviousInfo && (
                <div className="h-full absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-background/80 backdrop-blur-[3px]">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Loading store...
                    </div>
                </div>
            )}

            <FieldSet>
                <FieldGroup>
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
                                <Controller
                                    name="name"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="name">Store Name *</FieldLabel>
                                            <Input
                                                {...field}
                                                id="name"
                                                placeholder="e.g. Medinipur Main Store"
                                                aria-invalid={fieldState.invalid}
                                                disabled={isLoadingPreviousInfo}
                                            />
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />
                            </div>

                            <div className="space-y-2">
                                <Controller
                                    name="slug"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="slug">Store Slug *</FieldLabel>
                                            <Input
                                                {...field}
                                                id="slug"
                                                placeholder="e.g. medinipur-main"
                                                aria-invalid={fieldState.invalid}
                                                disabled={isLoadingPreviousInfo}
                                                onChange={(e) => {
                                                    setSlugErrorMess("");
                                                    field.onChange(e);
                                                }}
                                            />
                                            {slugErrorMess ? (
                                                <p className="text-[14px] tracking-tight text-red-600">{slugErrorMess}</p>
                                            ) : (
                                                fieldState.invalid && <FieldError errors={[fieldState.error]} />
                                            )}
                                        </Field>
                                    )}
                                />
                            </div>

                            <div className="space-y-2">
                                <Controller
                                    name="managerId"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="managerId">Store Manager</FieldLabel>
                                            <Input
                                                {...field}
                                                id="managerId"
                                                placeholder="Manager user ID (optional)"
                                                aria-invalid={fieldState.invalid}
                                                disabled={isLoadingPreviousInfo}
                                                onChange={(e) => {
                                                    setManagerIdError("");
                                                    field.onChange(e);
                                                }}
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Optional. Enter a valid STORE_MANAGER user id.
                                            </p>
                                            {managerIdError ? (
                                                <p className="text-[14px] tracking-tight text-red-600">{managerIdError}</p>
                                            ) : (
                                                fieldState.invalid && <FieldError errors={[fieldState.error]} />
                                            )}
                                        </Field>
                                    )}
                                />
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
                                <Controller
                                    name="phone"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="phone">Phone Number *</FieldLabel>
                                            <Input
                                                {...field}
                                                id="phone"
                                                type="tel"
                                                placeholder="Enter phone number"
                                                aria-invalid={fieldState.invalid}
                                                disabled={isLoadingPreviousInfo}
                                            />
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />
                            </div>

                            <div className="space-y-2">
                                <Controller
                                    name="email"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="email">Email Address</FieldLabel>
                                            <Input
                                                {...field}
                                                id="email"
                                                type="email"
                                                placeholder="store@example.com"
                                                aria-invalid={fieldState.invalid}
                                                disabled={isLoadingPreviousInfo}
                                            />
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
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
                            <Controller
                                name="address"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor="address">Full Address *</FieldLabel>
                                        <Textarea
                                            {...field}
                                            id="address"
                                            placeholder="Enter complete store address"
                                            rows={3}
                                            aria-invalid={fieldState.invalid}
                                            disabled={isLoadingPreviousInfo}
                                        />
                                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                    </Field>
                                )}
                            />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            <div className="space-y-2">
                                <Controller
                                    name="city"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="city">City *</FieldLabel>
                                            <Input {...field} id="city" placeholder="e.g. Midnapore" aria-invalid={fieldState.invalid} disabled={isLoadingPreviousInfo} />
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />
                            </div>

                            <div className="space-y-2">
                                <Controller
                                    name="state"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="state">State *</FieldLabel>
                                            <Input {...field} id="state" placeholder="e.g. West Bengal" aria-invalid={fieldState.invalid} disabled={isLoadingPreviousInfo} />
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />
                            </div>

                            <div className="space-y-2">
                                <Controller
                                    name="pincode"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="pincode">PIN Code *</FieldLabel>
                                            <Input {...field} id="pincode" placeholder="e.g. 721101" maxLength={6} aria-invalid={fieldState.invalid} disabled={isLoadingPreviousInfo} />
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />
                            </div>
                        </div>

                        {/* Latitude and Longitude */}
                        <div className="space-y-4 border-t pt-5">
                            <div>
                                <h3 className="text-sm font-semibold">Geographic Coordinates</h3>
                                <p className="text-xs text-muted-foreground">
                                    Enter coordinates manually or select a location using the map.
                                </p>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Controller
                                        name="latitude"
                                        control={form.control}
                                        render={({ field, fieldState }) => (
                                            <Field data-invalid={fieldState.invalid}>
                                                <FieldLabel htmlFor="latitude">Latitude *</FieldLabel>
                                                <Input
                                                    {...field}
                                                    id="latitude"
                                                    type="number"
                                                    step="any"
                                                    min="-90"
                                                    max="90"
                                                    placeholder="e.g. 22.425000"
                                                    aria-invalid={fieldState.invalid}
                                                    disabled={isLoadingPreviousInfo}
                                                    value={field.value === undefined || field.value === null || (typeof field.value === "number" && Number.isNaN(field.value)) ? "" : field.value}
                                                    onChange={(e) => field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)}
                                                />
                                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                            </Field>
                                        )}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Controller
                                        name="longitude"
                                        control={form.control}
                                        render={({ field, fieldState }) => (
                                            <Field data-invalid={fieldState.invalid}>
                                                <FieldLabel htmlFor="longitude">Longitude *</FieldLabel>
                                                <Input
                                                    {...field}
                                                    id="longitude"
                                                    type="number"
                                                    step="any"
                                                    min="-180"
                                                    max="180"
                                                    placeholder="e.g. 87.319000"
                                                    aria-invalid={fieldState.invalid}
                                                    disabled={isLoadingPreviousInfo}
                                                    value={field.value === undefined || field.value === null || (typeof field.value === "number" && Number.isNaN(field.value)) ? "" : field.value}
                                                    onChange={(e) => field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)}
                                                />
                                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                            </Field>
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <FieldLabel>Select on Map</FieldLabel>
                                    <span className="text-xs text-muted-foreground">MapTiler</span>
                                </div>
                                <StoreMapPicker
                                    onLocationChange={handleMapLocationChange}
                                    latitude={watchedLatitude}
                                    longitude={watchedLongitude}
                                />
                            </div>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="space-y-2">
                                <Controller
                                    name="serviceRadiusKm"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="serviceRadiusKm">Service Radius (KM) *</FieldLabel>
                                            <Input
                                                {...field}
                                                id="serviceRadiusKm"
                                                type="number"
                                                min="1"
                                                placeholder="e.g. 5"
                                                aria-invalid={fieldState.invalid}
                                                disabled={isLoadingPreviousInfo}
                                                value={field.value ?? ""}
                                                onChange={(e) => field.onChange(e.target.value === "" ? "" : e.target.valueAsNumber)}
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Maximum distance this store can serve from its location.
                                            </p>
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Store Status */}
                    <div className="rounded-2xl border bg-background p-5 md:p-6 space-y-5">
                        <div>
                            <h2 className="font-semibold">Store Status</h2>
                            <p className="text-sm text-muted-foreground">
                                Control whether this store is active.
                            </p>
                        </div>
                        <div className="grid gap-5 md:grid-cols-3">
                            <Controller
                                name="isActive"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="mb-2">Store Status</FieldLabel>
                                        <Select
                                            value={field.value ? "active" : "inactive"}
                                            disabled={isLoadingPreviousInfo}
                                            onValueChange={(value) => field.onChange(value === "active")}
                                        >
                                            <SelectTrigger className="max-w-xs">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent position="popper" sideOffset={4}>
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="inactive">Inactive</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <p className="text-xs text-muted-foreground mt-2">
                                            Inactive stores will not be considered for customer store assignment.
                                        </p>
                                    </Field>
                                )}
                            />
                        </div>
                    </div>
                </FieldGroup>
            </FieldSet>

            {/* Actions */}
            <Field>
                <div className="flex justify-end gap-3">
                    <Button
                        onClick={() => {
                            setSlugErrorMess("");
                            setManagerIdError("");
                            form.reset();
                        }}
                        type="button"
                        variant="outline"
                        className="p-5 cursor-pointer"
                        disabled={isLoadingPreviousInfo}
                    >
                        Reset
                    </Button>

                    <Button
                        type="submit"
                        disabled={isLoadingPreviousInfo || isSubmitting || slugErrorMess.length > 0}
                        className="p-5 cursor-pointer disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? "Saving..." : "Save Store"}
                    </Button>
                </div>
            </Field>
        </form>
    );
}




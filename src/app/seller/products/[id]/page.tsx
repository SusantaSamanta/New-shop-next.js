"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Package } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StockStatusBadge } from "@/components/ui/stock-status-badge";

type MasterProduct = {
    id: string;
    name: string;
    slug: string;
    shortDescription: string | null;
    description: string | null;
    categories: string[];
    subcategories: string[];
    mrp: number;
    sellingPrice: number;
    tax: number;
    weight: string;
    unit: string;
    shelfLife: string;
    country: string;
    thumbnail: string | null;
    galleryImages: string[];
    isActive: boolean;
    numberOfTimesBuy: number;
    totalSold: number;
    totalRevenue: number;
    averageRating: number;
    numberOfReviews: number;
    createdAt: string;
    updatedAt: string;
};

type StoreProduct = {
    id: string;
    sellingPrice: number;
    isActive: boolean;
    stock: number;
    reservedStock: number;
    lowStockLimit: number;
    createdAt: string;
    updatedAt: string;
    masterProduct: MasterProduct;
};

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

export default function SellerProductDetailsPage() {
    const router = useRouter();
    const { id } = useParams<{ id: string }>();

    const [product, setProduct] = useState<StoreProduct | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isInvalidProduct, setIsInvalidProduct] = useState(false);

    useEffect(() => {
        if (!id) return;

        const fetchProduct = async () => {
            try {
                const response = await axios.get(`/api/seller/products/${id}`);
                setProduct(response.data?.product ?? null);
            } catch (error) {
                const err = error as { response?: { status?: number; data?: { message?: string } } };
                if (err.response?.status === 404) {
                    setIsInvalidProduct(true);
                } else {
                    toast.error(err.response?.data?.message || "Failed to load product.");
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    if (isInvalidProduct) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed bg-background p-10 text-center">
                <p className="text-lg font-semibold text-foreground">Product not found</p>
                <p className="text-sm text-muted-foreground">
                    No store product found with the given id.
                </p>
                <Button variant="outline" className="mt-2" onClick={() => router.back()}>
                    <ArrowLeft size={14} /> Back to Products
                </Button>
            </div>
        );
    }

    const mp = product?.masterProduct;
    const available = product ? Math.max(0, product.stock - product.reservedStock) : 0;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>

                    <div>
                        <h1 className="text-xl md:text-2xl font-bold">
                            {mp?.name ?? "Product Details"}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            View your store product information.
                        </p>
                    </div>
                </div>

                {product && (
                    <div className="flex items-center gap-2">
                        <Badge variant={product.isActive ? "default" : "secondary"}>
                            {product.isActive ? "Active in store" : "Inactive in store"}
                        </Badge>
                        {mp && (
                            <Badge variant={mp.isActive ? "outline" : "secondary"}>
                                Master: {mp.isActive ? "Active" : "Inactive"}
                            </Badge>
                        )}
                    </div>
                )}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                {/* Images */}
                <div className="grid grid-cols-4 gap-4 rounded-2xl border p-3 md:p-4 md:block">
                    <div className="col-span-3">
                        {isLoading ? (
                            <Skeleton className="h-72 w-full rounded-xl" />
                        ) : mp?.thumbnail ? (
                            <img
                                src={mp.thumbnail}
                                alt={mp.name}
                                className="aspect-square w-full rounded-xl object-cover"
                            />
                        ) : (
                            <div className="flex aspect-square w-full items-center justify-center rounded-xl bg-muted">
                                <Package className="h-12 w-12 text-muted-foreground" />
                            </div>
                        )}
                    </div>

                    <div className="col-span-1 flex flex-col gap-3 md:mt-4 md:grid md:grid-cols-4">
                        {isLoading
                            ? [1, 2, 3, 4].map((item) => (
                                <Skeleton key={item} className="aspect-square w-full rounded-lg" />
                            ))
                            : mp?.galleryImages?.length
                                ? mp.galleryImages.map((image, index) => (
                                    <img
                                        key={`${image}-${index}`}
                                        src={image}
                                        alt={`${mp.name} gallery`}
                                        className="aspect-square w-full rounded-lg object-cover"
                                    />
                                ))
                                : [1, 2, 3].map((item) => (
                                    <div
                                        key={item}
                                        className="flex aspect-square w-full items-center justify-center rounded-lg bg-muted"
                                    >
                                        <Package className="h-5 w-5 text-muted-foreground" />
                                    </div>
                                ))}
                    </div>
                </div>

                {/* Details */}
                <div className="md:col-span-2 space-y-4">
                    <div className="rounded-2xl border bg-background p-4">
                        {isLoading ? (
                            <Skeleton className="h-8 w-56" />
                        ) : (
                            <h2 className="text-2xl font-bold">{mp?.name}</h2>
                        )}

                        {mp?.shortDescription && (
                            <p className="mt-4 text-muted-foreground">{mp.shortDescription}</p>
                        )}
                        {mp?.description && (
                            <p className="mt-2 text-sm text-muted-foreground">{mp.description}</p>
                        )}
                    </div>

                    {/* Store info (seller-controlled) */}
                    <div className="rounded-2xl border bg-background p-4">
                        <h3 className="mb-4 text-lg font-semibold">Your Store Pricing &amp; Stock</h3>
                        <div className="grid gap-5 grid-cols-2 lg:grid-cols-4">
                            <div>
                                <p className="text-sm text-muted-foreground">Your Selling Price</p>
                                <div className="mt-1 text-xl font-semibold">
                                    {product ? `₹${product.sellingPrice}` : <Skeleton className="h-7 w-20" />}
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Master Price (MRP)</p>
                                <div className="mt-1 text-xl font-semibold text-muted-foreground">
                                    {mp ? `₹${mp.sellingPrice} / ₹${mp.mrp}` : <Skeleton className="h-7 w-24" />}
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Stock</p>
                                <div className="mt-1 text-xl font-semibold">{product?.stock ?? <Skeleton className="h-7 w-12" />}</div>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Reserved / Available</p>
                                <div className="mt-1 text-xl font-semibold">
                                    {product ? (
                                        <span>
                                            {product.reservedStock} /{" "}
                                            <span className={available <= 0 ? "text-red-600" : "text-green-600"}>
                                                {available}
                                            </span>
                                        </span>
                                    ) : (
                                        <Skeleton className="h-7 w-20" />
                                    )}
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Low Stock Limit</p>
                                <p className="font-medium">{product?.lowStockLimit ?? "-"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Stock Status</p>
                                <div className="mt-1">
                                    {product ? (
                                        <StockStatusBadge
                                            stock={product.stock}
                                            lowStockLimit={product.lowStockLimit}
                                        />
                                    ) : (
                                        <Skeleton className="h-6 w-20" />
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Categories */}
                    {mp && (mp.categories.length > 0 || mp.subcategories.length > 0) && (
                        <div className="rounded-2xl border bg-background p-4">
                            <h3 className="mb-4 text-lg font-semibold">Categories</h3>
                            <div className="flex flex-wrap gap-2">
                                {mp.categories.map((category) => (
                                    <span key={category} className="rounded-full border px-2.5 py-1 text-sm font-medium capitalize">
                                        {category.replace(/-/g, " ")}
                                    </span>
                                ))}
                                {mp.subcategories.map((subcategory) => (
                                    <span key={subcategory} className="rounded-full border border-dashed px-2.5 py-1 text-sm text-muted-foreground">
                                        {subcategory}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Product details */}
                    <div className="rounded-2xl border bg-background p-4">
                        <h3 className="mb-5 text-lg font-semibold">Product Details</h3>
                        <div className="grid gap-5 grid-cols-2">
                            <div>
                                <p className="text-sm text-muted-foreground">Weight</p>
                                <p className="font-medium">{mp?.weight ?? "-"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Unit</p>
                                <p className="font-medium">{mp?.unit ?? "-"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Shelf Life</p>
                                <p className="font-medium">{mp?.shelfLife ?? "-"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Country</p>
                                <p className="font-medium">{mp?.country ?? "-"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Tax</p>
                                <p className="font-medium">{mp ? `${mp.tax}%` : "-"}</p>
                            </div>
                        </div>
                    </div>

                    {/* Sales / master stats (read-only) */}
                    <div className="rounded-2xl border bg-background p-4">
                        <h3 className="mb-1 text-lg font-semibold">Product Performance</h3>
                        <p className="mb-5 text-sm text-muted-foreground">Overall product stats (from master catalog).</p>
                        <div className="grid gap-5 grid-cols-2 lg:grid-cols-4">
                            <div>
                                <p className="text-sm text-muted-foreground">Times Bought</p>
                                <p className="font-medium">{mp?.numberOfTimesBuy ?? "-"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Total Sold</p>
                                <p className="font-medium">{mp?.totalSold ?? "-"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Revenue</p>
                                <p className="font-medium">{mp ? `₹${mp.totalRevenue}` : "-"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Rating</p>
                                <p className="font-medium">
                                    {mp?.averageRating ?? "-"}
                                    <span className="ml-1 text-sm text-muted-foreground">({mp?.numberOfReviews ?? 0})</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* IDs / dates */}
                    <div className="rounded-2xl border bg-background p-4">
                        <h3 className="mb-5 text-lg font-semibold">Additional Information</h3>
                        <div className="grid gap-5 grid-cols-2">
                            <div>
                                <p className="text-sm text-muted-foreground">Added to Store</p>
                                <p className="font-medium">{product ? formatDate(product.createdAt) : "-"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Last Updated</p>
                                <p className="font-medium">{product ? formatDate(product.updatedAt) : "-"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Store Product ID</p>
                                <p className="font-medium break-all">{product?.id ?? "-"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Slug</p>
                                <p className="font-medium break-all">{mp?.slug ?? "-"}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

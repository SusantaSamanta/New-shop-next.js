"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";
import { Package } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import MasterProductFilters from "./MasterProductFilters";
import MasterProductPagination from "./MasterProductPagination";

type Product = {
    id: string;
    name: string;
    slug: string;
    categories: string[];
    mrp: number;
    sellingPrice: number;
    weight: string;
    unit: string;
    shelfLife: string;
    totalSold: number;
    thumbnail: string | null;
    isActive: boolean;
    createdAt: string;
};

type Pagination = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
};

export default function MasterProductTable() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const pageParam = parseInt(searchParams.get("page") || "1", 10);
    const page = Number.isNaN(pageParam) || pageParam < 1 ? 1 : pageParam;
    const q = searchParams.get("q") || "";
    const category = searchParams.get("category") || "all";
    const sort = searchParams.get("sort") || "latest";
    const limitParam = parseInt(searchParams.get("limit") || "10", 10);
    const allowedLimits = [10, 20, 50];
    const limit = allowedLimits.includes(limitParam) ? limitParam : 10;

    const [searchInput, setSearchInput] = useState(q);
    const [products, setProducts] = useState<Product[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadPagination, setLoadPagination] = useState(true);

    // Keep the input in sync when URL changes (back/forward/reset)
    useEffect(() => {
        setSearchInput(q);
    }, [q]);

    // Debounce search input into the URL (keeps q in params)
    useEffect(() => {
        const timeout = setTimeout(() => {
            const currentQ = searchParams.get("q") || "";
            if (searchInput === currentQ) return;
            const params = new URLSearchParams(searchParams.toString());
            if (searchInput.trim()) {
                params.set("q", searchInput.trim());
            } else {
                params.delete("q");
            }
            params.delete("page");
            const query = params.toString();
            router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
        }, 400);
        return () => clearTimeout(timeout);
    }, [searchInput, searchParams, pathname, router]);

    const updateParams = (updates: Record<string, string | null>) => {
        const params = new URLSearchParams(searchParams.toString());
        for (const [key, value] of Object.entries(updates)) {
            if (!value || value === "all") {
                params.delete(key);
            } else {
                params.set(key, value);
            }
        }
        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    };

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get("/api/seller/master-products", {
                params: {
                    page,
                    limit,
                    q: q.trim() || undefined,
                    category: category !== "all" ? category : undefined,
                    sort: sort !== "latest" ? sort : undefined,
                },
            });
            setProducts(response.data?.products ?? []);
            setPagination(response.data?.pagination ?? null);
        } catch (error) {
            const err = error as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Failed to load products.");
        } finally {
            setIsLoading(false);
            setLoadPagination(false);
        }
    };

    useEffect(() => {
        fetchProducts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, q, category, sort, limit]);

    const handlePageChange = (newPage: number) => {
        updateParams({ page: newPage > 1 ? String(newPage) : null });
    };

    const handleCategoryChange = (value: string) => {
        if (isLoading) return;
        setLoadPagination(true);
        updateParams({ category: value, page: null });
    };

    const handleSortChange = (value: string) => {
        if (isLoading) return;
        setLoadPagination(true);
        updateParams({ sort: value, page: null });
    };

    const handleClear = () => {
        setSearchInput("");
        router.replace(pathname, { scroll: false });
    };

    const handleRefresh = () => {
        fetchProducts();
    };

    const handleLimitChange = (value: string) => {
        const nextLimit = parseInt(value, 10);
        if (Number.isNaN(nextLimit)) return;
        setLoadPagination(true);
        const params = new URLSearchParams(searchParams.toString());
        if (nextLimit === 10) {
            params.delete("limit");
        } else {
            params.set("limit", String(nextLimit));
        }
        params.delete("page");
        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    };

    return (
        <div className="gap-4 flex flex-col">
            <MasterProductFilters
                q={searchInput}
                category={category}
                sort={sort}
                blockChange={isLoading}
                onSearchChange={setSearchInput}
                onCategoryChange={handleCategoryChange}
                onSortChange={handleSortChange}
                onRefresh={handleRefresh}
                onClear={handleClear}
            />

            <div className="flex items-center justify-end">
                <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Rows per page</span>
                    <Select value={String(limit)} onValueChange={handleLimitChange}>
                        <SelectTrigger className="h-9 w-20">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent position="popper" sideOffset={4}>
                            <SelectItem value="10">10</SelectItem>
                            <SelectItem value="20">20</SelectItem>
                            <SelectItem value="50">50</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {isLoading ? (
                <ProductTableSkeleton row={limit} loadPagination={loadPagination} />
            ) : (
                <div className="overflow-hidden rounded-2xl border bg-background">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-225">
                            <thead className="border-b bg-muted/50">
                                <tr className="text-left">
                                    <th className="px-6 py-4 font-semibold">Image</th>
                                    <th className="px-6 py-4 font-semibold">Product</th>
                                    <th className="px-6 py-4 font-semibold">Category</th>
                                    <th className="px-6 py-4 font-semibold">Price</th>
                                    <th className="px-6 py-4 font-semibold">MRP</th>
                                    <th className="px-6 py-4 font-semibold">Weight</th>
                                    <th className="px-6 py-4 font-semibold">Shelf Life</th>
                                    <th className="px-6 py-4 font-semibold">Total Sold</th>
                                    <th className="px-6 py-4 font-semibold">Created</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="px-6 py-10 text-center text-muted-foreground">
                                            No products found.
                                        </td>
                                    </tr>
                                ) : (
                                    products.map((product) => (
                                        <tr key={product.id} className="border-b last:border-0 hover:bg-muted/40">
                                            <td className="px-6 py-4">
                                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
                                                    {product.thumbnail ? (
                                                        <img
                                                            src={product.thumbnail}
                                                            alt={product.name}
                                                            className="h-12 w-12 rounded-xl object-cover"
                                                        />
                                                    ) : (
                                                        <Package className="h-6 w-6 text-muted-foreground" />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-3">
                                                <p className="font-medium">{product.name}</p>
                                                <p className="text-xs text-muted-foreground">{product.slug}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {product.categories?.length ? (
                                                        product.categories.slice(0, 2).map((cat) => (
                                                            <Badge key={cat} variant="secondary" className="capitalize">
                                                                {cat.replace(/-/g, " ")}
                                                            </Badge>
                                                        ))
                                                    ) : (
                                                        <span className="text-muted-foreground">-</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">₹{product.sellingPrice}</td>
                                            <td className="px-6 py-4 text-muted-foreground line-through">₹{product.mrp}</td>
                                            <td className="px-6 py-4">{product.weight} {product.unit}</td>
                                            <td className="px-6 py-4">{product.shelfLife}</td>
                                            <td className="px-6 py-4">{product.totalSold}</td>
                                            <td className="px-6 py-4 text-muted-foreground">
                                                {new Date(product.createdAt).toLocaleDateString("en-GB", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric",
                                                })}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {!loadPagination && (
                <MasterProductPagination
                    page={pagination?.page ?? page}
                    limit={limit}
                    total={pagination?.total ?? 0}
                    totalPages={pagination?.totalPages ?? 0}
                    hasPrevPage={pagination?.hasPrevPage ?? false}
                    hasNextPage={pagination?.hasNextPage ?? false}
                    onPageChange={handlePageChange}
                />
            )}
        </div>
    );
}

function ProductTableSkeleton({ row, loadPagination }: { row: number; loadPagination: boolean }) {
    return (
        <>
            <div className="overflow-hidden rounded-2xl border bg-background">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-225">
                        <thead className="border-b bg-muted/50">
                            <tr className="text-left">
                                <th className="px-6 py-4 font-semibold">Image</th>
                                <th className="px-6 py-4 font-semibold">Product</th>
                                <th className="px-6 py-4 font-semibold">Category</th>
                                <th className="px-6 py-4 font-semibold">Price</th>
                                <th className="px-6 py-4 font-semibold">MRP</th>
                                <th className="px-6 py-4 font-semibold">Weight</th>
                                <th className="px-6 py-4 font-semibold">Shelf Life</th>
                                <th className="px-6 py-4 font-semibold">Total Sold</th>
                                <th className="px-6 py-4 font-semibold">Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Array.from({ length: row }).map((_, index) => (
                                <tr key={index} className="border-b last:border-0">
                                    <td className="px-6 py-3"><Skeleton className="h-12 w-12 rounded-xl" /></td>
                                    <td className="px-6 py-3">
                                        <div className="space-y-2">
                                            <Skeleton className="h-4 w-32" />
                                            <Skeleton className="h-3 w-24" />
                                        </div>
                                    </td>
                                    <td className="px-6 py-3"><Skeleton className="h-6 w-20 rounded-full" /></td>
                                    <td className="px-6 py-3"><Skeleton className="h-4 w-10" /></td>
                                    <td className="px-6 py-3"><Skeleton className="h-4 w-10" /></td>
                                    <td className="px-6 py-3"><Skeleton className="h-4 w-14" /></td>
                                    <td className="px-6 py-3"><Skeleton className="h-4 w-14" /></td>
                                    <td className="px-6 py-3"><Skeleton className="h-4 w-10" /></td>
                                    <td className="px-6 py-3"><Skeleton className="h-4 w-24" /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {loadPagination && (
                <div className="flex items-center justify-between">
                    <Skeleton className="h-6 w-30" />
                    <div className="flex gap-2">
                        <Skeleton className="h-8 w-8" />
                        <Skeleton className="h-8 w-8" />
                        <Skeleton className="h-8 w-8" />
                        <Skeleton className="h-8 w-8" />
                    </div>
                </div>
            )}
        </>
    );
}

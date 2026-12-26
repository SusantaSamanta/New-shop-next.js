"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";
import { Check, ChevronRight, Copy, FilterX, Loader2, Package, RotateCcw, Search, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { categories } from "../../../../../assets/category icons/category images";
import MasterProductPagination from "./MasterProductPagination";

type StoreProductInfo = {
    id: string;
    sellingPrice: number;
    stock: number;
    lowStockLimit: number;
    isActive: boolean;
};

type Product = {
    id: string;
    name: string;
    slug: string;
    thumbnail: string | null;
    categories: string[];
    mrp: number;
    sellingPrice: number;
    weight: string;
    unit: string;
    shelfLife: string;
    totalSold: number;
    createdAt: string;
    storeProduct: StoreProductInfo | null;
};

type Pagination = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
};

type Draft = {
    sellingPrice: string;
    stock: string;
    lowStockLimit: string;
};

export default function OnboardingTable() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const pageParam = parseInt(searchParams.get("page") || "1", 10);
    const page = Number.isNaN(pageParam) || pageParam < 1 ? 1 : pageParam;
    const q = searchParams.get("q") || "";
    const category = searchParams.get("category") || "all";
    const sort = searchParams.get("sort") || "latest";
    const copyStatus = searchParams.get("copyStatus") || "all";
    const limitParam = parseInt(searchParams.get("limit") || "10", 10);
    const allowedLimits = [10, 20, 50];
    const limit = allowedLimits.includes(limitParam) ? limitParam : 10;

    const [searchInput, setSearchInput] = useState(q);
    const [products, setProducts] = useState<Product[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadPagination, setLoadPagination] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Per-row editing state
    const [editingIds, setEditingIds] = useState<Set<string>>(new Set());
    const [drafts, setDrafts] = useState<Record<string, Draft>>({});
    // original values (for "copied but not yet edited this session" rows) so we can detect changes
    const [originals, setOriginals] = useState<Record<string, Draft>>({});

    useEffect(() => {
        setSearchInput(q);
    }, [q]);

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
            const response = await axios.get("/api/seller/master-products/onboarding", {
                params: {
                    page,
                    limit,
                    q: q.trim() || undefined,
                    category: category !== "all" ? category : undefined,
                    sort: sort !== "latest" ? sort : undefined,
                    copyStatus: copyStatus !== "all" ? copyStatus : undefined,
                },
            });
            const list: Product[] = response.data?.products ?? [];
            setProducts(list);
            setPagination(response.data?.pagination ?? null);

            // Seed drafts/originals for rows already copied (so seller can edit them too)
            setDrafts((prev) => {
                const next = { ...prev };
                for (const p of list) {
                    if (p.storeProduct && !next[p.id]) {
                        next[p.id] = {
                            sellingPrice: String(p.storeProduct.sellingPrice),
                            stock: String(p.storeProduct.stock),
                            lowStockLimit: String(p.storeProduct.lowStockLimit),
                        };
                    }
                }
                return next;
            });
            setOriginals((prev) => {
                const next = { ...prev };
                for (const p of list) {
                    if (p.storeProduct && !next[p.id]) {
                        next[p.id] = {
                            sellingPrice: String(p.storeProduct.sellingPrice),
                            stock: String(p.storeProduct.stock),
                            lowStockLimit: String(p.storeProduct.lowStockLimit),
                        };
                    }
                }
                return next;
            });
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
    }, [page, q, category, sort, copyStatus, limit]);

    const handlePageChange = (newPage: number) => {
        updateParams({ page: newPage > 1 ? String(newPage) : null });
    };

    const handleFilterChange = (key: string, value: string) => {
        if (isLoading) return;
        setLoadPagination(true);
        updateParams({ [key]: value, page: null });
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

    const startCopy = (product: Product) => {
        setDrafts((prev) => ({
            ...prev,
            [product.id]:
                prev[product.id] ?? {
                    sellingPrice: String(product.storeProduct?.sellingPrice ?? product.sellingPrice ?? ""),
                    stock: String(product.storeProduct?.stock ?? 0),
                    lowStockLimit: String(product.storeProduct?.lowStockLimit ?? 5),
                },
        }));
        setEditingIds((prev) => {
            const next = new Set(prev);
            next.add(product.id);
            return next;
        });
    };

    const cancelEdit = (product: Product) => {
        setEditingIds((prev) => {
            const next = new Set(prev);
            next.delete(product.id);
            return next;
        });
        // If it wasn't already in store, drop the draft; if it was, restore original
        if (!product.storeProduct) {
            setDrafts((prev) => {
                const next = { ...prev };
                delete next[product.id];
                return next;
            });
        } else if (originals[product.id]) {
            setDrafts((prev) => ({ ...prev, [product.id]: originals[product.id] }));
        }
    };

    const updateDraft = (id: string, field: keyof Draft, value: string) => {
        setDrafts((prev) => ({
            ...prev,
            [id]: { ...prev[id], [field]: value },
        }));
    };

    // A row is "dirty" if it's newly copied (not in store yet) OR its values differ from original
    const isDirty = (product: Product) => {
        if (!editingIds.has(product.id)) return false;
        const draft = drafts[product.id];
        if (!draft) return false;
        if (!product.storeProduct) return true; // new copy
        const orig = originals[product.id];
        if (!orig) return true;
        return (
            draft.sellingPrice !== orig.sellingPrice ||
            draft.stock !== orig.stock ||
            draft.lowStockLimit !== orig.lowStockLimit
        );
    };

    const dirtyProducts = products.filter(isDirty);

    const handleSaveAndNext = async () => {
        if (dirtyProducts.length > 0) {
            // validate
            for (const p of dirtyProducts) {
                const d = drafts[p.id];
                const sellingPrice = Number(d.sellingPrice);
                const stock = Number(d.stock);
                const lowStockLimit = Number(d.lowStockLimit);
                if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
                    toast.error(`"${p.name}": selling price must be a valid non-negative number.`);
                    return;
                }
                if (!Number.isInteger(stock) || stock < 0) {
                    toast.error(`"${p.name}": stock must be a non-negative integer.`);
                    return;
                }
                if (!Number.isInteger(lowStockLimit) || lowStockLimit < 0) {
                    toast.error(`"${p.name}": low stock limit must be a non-negative integer.`);
                    return;
                }
            }

            setIsSaving(true);
            try {
                const items = dirtyProducts.map((p) => {
                    const d = drafts[p.id];
                    return {
                        masterProductId: p.id,
                        sellingPrice: Number(d.sellingPrice),
                        stock: Number(d.stock),
                        lowStockLimit: Number(d.lowStockLimit),
                    };
                });
                const res = await axios.post("/api/seller/master-products/onboarding", { items });
                toast.success(res.data?.message || "Products saved.");
            } catch (error) {
                const err = error as { response?: { data?: { message?: string } } };
                toast.error(err.response?.data?.message || "Failed to save products.");
                setIsSaving(false);
                return;
            } finally {
                setIsSaving(false);
            }
        }

        // Go next page, or back to master products if on last page
        const totalPages = pagination?.totalPages ?? 1;
        if (page < totalPages) {
            // clear editing state for this page then move
            setEditingIds(new Set());
            updateParams({ page: String(page + 1) });
        } else {
            // router.push("/seller/master-products");
            router.back();
        }
    };

    const hasFilters = q.trim() !== "" || category !== "all" || sort !== "latest" || copyStatus !== "all";
    const isLastPage = (pagination?.totalPages ?? 1) <= page;
    const nextLabel = isLastPage ? "Finish" : "Next";
    const saveNextLabel = isLastPage ? "Save & Finish" : "Save & Next";

    return (
        <div className="gap-4 flex flex-col">
            {/* Filters */}
            <div className="rounded-2xl bg-background p-0">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search by product name, slug or category..."
                            className="pl-10 pr-9"
                        />
                        {searchInput && (
                            <button
                                type="button"
                                onClick={() => setSearchInput("")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                aria-label="Clear search"
                                title="Clear search"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    <div className="w-full lg:w-52">
                        <Select value={category} onValueChange={(v) => handleFilterChange("category", v)} disabled={isLoading}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="All Categories" />
                            </SelectTrigger>
                            <SelectContent position="popper" sideOffset={4}>
                                <SelectItem value="all">All Categories</SelectItem>
                                {categories.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="w-full lg:w-48">
                        <Select value={copyStatus} onValueChange={(v) => handleFilterChange("copyStatus", v)} disabled={isLoading}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="All products" />
                            </SelectTrigger>
                            <SelectContent position="popper" sideOffset={4}>
                                <SelectItem value="all">All products</SelectItem>
                                <SelectItem value="not_added">Not added yet</SelectItem>
                                <SelectItem value="added">Already added</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="w-full lg:w-44">
                        <Select value={sort} onValueChange={(v) => handleFilterChange("sort", v)} disabled={isLoading}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Sort by" />
                            </SelectTrigger>
                            <SelectContent position="popper" sideOffset={4}>
                                <SelectItem value="latest">Latest</SelectItem>
                                <SelectItem value="oldest">Oldest</SelectItem>
                                <SelectItem value="name_asc">Name (A-Z)</SelectItem>
                                <SelectItem value="name_desc">Name (Z-A)</SelectItem>
                                <SelectItem value="popular">Popularity</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {hasFilters && (
                        <Button onClick={handleClear} disabled={isLoading} variant="outline" className="w-full lg:w-auto" title="Clear filters">
                            <FilterX className="h-4 w-4" />
                            <span className="lg:hidden">Clear filters</span>
                        </Button>
                    )}

                    <Button onClick={handleRefresh} disabled={isLoading} variant="outline" className="w-full lg:w-auto" title="Refresh">
                        <RotateCcw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                        <span className="lg:hidden">Refresh</span>
                    </Button>
                </div>
            </div>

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

            {/* Table */}
            {isLoading ? (
                <OnboardingTableSkeleton row={limit} loadPagination={loadPagination} />
            ) : (
                <div className="overflow-hidden rounded-2xl border bg-background">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-275">
                            <thead className="border-b bg-muted/50">
                                <tr className="text-left">
                                    <th className="px-6 py-4 font-semibold">Product</th>
                                    <th className="px-6 py-4 font-semibold">Category</th>
                                    <th className="px-6 py-4 font-semibold">MRP</th>
                                    <th className="px-6 py-4 font-semibold">Selling Price</th>
                                    <th className="px-6 py-4 font-semibold">Stock</th>
                                    <th className="px-6 py-4 font-semibold">Low Stock Limit</th>
                                    <th className="px-6 py-4 font-semibold">Status</th>
                                    <th className="px-6 py-4 text-right font-semibold">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-6 py-10 text-center text-muted-foreground">
                                            No products found.
                                        </td>
                                    </tr>
                                ) : (
                                    products.map((product) => {
                                        const isEditing = editingIds.has(product.id);
                                        const draft = drafts[product.id];
                                        const alreadyAdded = !!product.storeProduct;
                                        const changed = isDirty(product);

                                        return (
                                            <tr key={product.id} className={`border-b last:border-0 hover:bg-muted/40 ${isEditing ? "bg-muted/20" : ""}`}>
                                                <td className="px-6 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted">
                                                            {product.thumbnail ? (
                                                                <img src={product.thumbnail} alt={product.name} className="h-12 w-12 rounded-xl object-cover" />
                                                            ) : (
                                                                <Package className="h-6 w-6 text-muted-foreground" />
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium">{product.name}</p>
                                                            <p className="text-xs text-muted-foreground">{product.weight} {product.unit}</p>
                                                        </div>
                                                    </div>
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
                                                <td className="px-6 py-4 text-muted-foreground">₹{product.mrp}</td>
                                                <td className="px-6 py-4">
                                                    {isEditing ? (
                                                        <Input
                                                            type="number"
                                                            min={0}
                                                            step="0.01"
                                                            value={draft?.sellingPrice ?? ""}
                                                            onChange={(e) => updateDraft(product.id, "sellingPrice", e.target.value)}
                                                            className="h-9 w-28"
                                                        />
                                                    ) : alreadyAdded ? (
                                                        <span>₹{product.storeProduct?.sellingPrice}</span>
                                                    ) : (
                                                        <span className="text-muted-foreground">₹{product.sellingPrice}</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {isEditing ? (
                                                        <Input
                                                            type="number"
                                                            min={0}
                                                            step="1"
                                                            value={draft?.stock ?? ""}
                                                            onChange={(e) => updateDraft(product.id, "stock", e.target.value)}
                                                            className="h-9 w-24"
                                                        />
                                                    ) : alreadyAdded ? (
                                                        <span>{product.storeProduct?.stock}</span>
                                                    ) : (
                                                        <span className="text-muted-foreground">-</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {isEditing ? (
                                                        <Input
                                                            type="number"
                                                            min={0}
                                                            step="1"
                                                            value={draft?.lowStockLimit ?? ""}
                                                            onChange={(e) => updateDraft(product.id, "lowStockLimit", e.target.value)}
                                                            className="h-9 w-24"
                                                        />
                                                    ) : alreadyAdded ? (
                                                        <span>{product.storeProduct?.lowStockLimit}</span>
                                                    ) : (
                                                        <span className="text-muted-foreground">-</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {alreadyAdded ? (
                                                        <Badge variant="default" className="gap-1">
                                                            <Check className="h-3 w-3" /> Added
                                                        </Badge>
                                                    ) : changed ? (
                                                        <Badge variant="secondary">Ready to save</Badge>
                                                    ) : (
                                                        <Badge variant="outline">Not added</Badge>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {isEditing ? (
                                                        <Button variant="ghost" size="sm" onClick={() => cancelEdit(product)} disabled={isSaving}>
                                                            Cancel
                                                        </Button>
                                                    ) : (
                                                        <Button variant="outline" size="sm" onClick={() => startCopy(product)} disabled={isSaving}>
                                                            <Copy className="h-4 w-4" />
                                                            {alreadyAdded ? "Edit" : "Copy"}
                                                        </Button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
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

            {/* Bottom action bar */}
            <div className="flex flex-col gap-3 rounded-2xl border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                    {dirtyProducts.length > 0
                        ? <><span className="font-medium text-foreground">{dirtyProducts.length}</span> product{dirtyProducts.length === 1 ? "" : "s"} ready to save on this page.</>
                        : "Select products to copy, set price/stock, or skip and go next."}
                </p>
                <div className="flex items-center gap-3">
                    <Button variant="ghost" onClick={() => router.back()} disabled={isSaving}>
                        Exit
                    </Button>
                    <Button onClick={handleSaveAndNext} disabled={isSaving || isLoading}>
                        {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                        {dirtyProducts.length > 0 ? saveNextLabel : nextLabel}
                        {!isSaving && <ChevronRight className="h-4 w-4" />}
                    </Button>
                </div>
            </div>
        </div>
    );
}

function OnboardingTableSkeleton({ row, loadPagination }: { row: number; loadPagination: boolean }) {
    return (
        <>
            <div className="overflow-hidden rounded-2xl border bg-background">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-275">
                        <thead className="border-b bg-muted/50">
                            <tr className="text-left">
                                <th className="px-6 py-4 font-semibold">Product</th>
                                <th className="px-6 py-4 font-semibold">Category</th>
                                <th className="px-6 py-4 font-semibold">MRP</th>
                                <th className="px-6 py-4 font-semibold">Selling Price</th>
                                <th className="px-6 py-4 font-semibold">Stock</th>
                                <th className="px-6 py-4 font-semibold">Low Stock Limit</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 text-right font-semibold">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Array.from({ length: row }).map((_, index) => (
                                <tr key={index} className="border-b last:border-0">
                                    <td className="px-6 py-3">
                                        <div className="flex items-center gap-3">
                                            <Skeleton className="h-12 w-12 rounded-xl" />
                                            <div className="space-y-2">
                                                <Skeleton className="h-4 w-32" />
                                                <Skeleton className="h-3 w-20" />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3"><Skeleton className="h-6 w-20 rounded-full" /></td>
                                    <td className="px-6 py-3"><Skeleton className="h-4 w-10" /></td>
                                    <td className="px-6 py-3"><Skeleton className="h-4 w-14" /></td>
                                    <td className="px-6 py-3"><Skeleton className="h-4 w-10" /></td>
                                    <td className="px-6 py-3"><Skeleton className="h-4 w-10" /></td>
                                    <td className="px-6 py-3"><Skeleton className="h-6 w-20 rounded-full" /></td>
                                    <td className="px-6 py-3 text-right"><Skeleton className="ml-auto h-8 w-20" /></td>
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
                    </div>
                </div>
            )}
        </>
    );
}

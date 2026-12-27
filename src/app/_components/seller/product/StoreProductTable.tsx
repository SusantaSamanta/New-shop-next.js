"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";
import {
    Check,
    FilterX,
    Loader2,
    Package,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    Trash2,
    X,
} from "lucide-react";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { StockStatusBadge } from "@/components/ui/stock-status-badge";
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
import MasterProductPagination from "../master-product/MasterProductPagination";

type StoreProduct = {
    id: string;
    sellingPrice: number;
    isActive: boolean;
    stock: number;
    reservedStock: number;
    lowStockLimit: number;
    createdAt: string;
    updatedAt: string;
    masterProductId: string;
    name: string;
    slug: string;
    thumbnail: string | null;
    categories: string[];
    mrp: number;
    masterPrice: number;
    weight: string;
    unit: string;
    shelfLife: string;
    totalSold: number;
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

export default function StoreProductTable() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const pageParam = parseInt(searchParams.get("page") || "1", 10);
    const page = Number.isNaN(pageParam) || pageParam < 1 ? 1 : pageParam;
    const q = searchParams.get("q") || "";
    const category = searchParams.get("category") || "all";
    const sort = searchParams.get("sort") || "latest";
    const status = searchParams.get("status") || "all";
    const stockFilter = searchParams.get("stock") || "all";
    const limitParam = parseInt(searchParams.get("limit") || "10", 10);
    const allowedLimits = [10, 20, 50];
    const limit = allowedLimits.includes(limitParam) ? limitParam : 10;

    const [searchInput, setSearchInput] = useState(q);
    const [products, setProducts] = useState<StoreProduct[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadPagination, setLoadPagination] = useState(true);

    const [editingIds, setEditingIds] = useState<Set<string>>(new Set());
    const [drafts, setDrafts] = useState<Record<string, Draft>>({});
    const [originals, setOriginals] = useState<Record<string, Draft>>({});
    const [savingId, setSavingId] = useState<string | null>(null);
    const [togglingId, setTogglingId] = useState<string | null>(null);
    const [productToDelete, setProductToDelete] = useState<StoreProduct | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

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
            if (!value || value === "all" || (key === "limit" && value === "10")) {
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
            const response = await axios.get("/api/seller/products", {
                params: {
                    page,
                    limit,
                    q: q.trim() || undefined,
                    category: category !== "all" ? category : undefined,
                    sort: sort !== "latest" ? sort : undefined,
                    status: status !== "all" ? status : undefined,
                    stock: stockFilter !== "all" ? stockFilter : undefined,
                },
            });
            const list: StoreProduct[] = response.data?.products ?? [];
            setProducts(list);
            setPagination(response.data?.pagination ?? null);

            // keep originals in sync for rows not being edited
            setOriginals((prev) => {
                const next = { ...prev };
                for (const p of list) {
                    if (!editingIds.has(p.id)) {
                        next[p.id] = {
                            sellingPrice: String(p.sellingPrice),
                            stock: String(p.stock),
                            lowStockLimit: String(p.lowStockLimit),
                        };
                    }
                }
                return next;
            });
        } catch (error) {
            const err = error as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Failed to load store products.");
        } finally {
            setIsLoading(false);
            setLoadPagination(false);
        }
    };

    useEffect(() => {
        fetchProducts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, q, category, sort, status, stockFilter, limit]);

    const handlePageChange = (newPage: number) => {
        updateParams({ page: newPage > 1 ? String(newPage) : null });
    };

    const handleFilterChange = (key: string, value: string) => {
        if (isLoading) return;
        setLoadPagination(true);
        updateParams({ [key]: value, page: null });
    };

    const handleLimitChange = (value: string) => {
        setLoadPagination(true);
        updateParams({ limit: value, page: null });
    };

    const handleClear = () => {
        setSearchInput("");
        router.replace(pathname, { scroll: false });
    };

    const handleRefresh = () => {
        fetchProducts();
    };

    const startEdit = (product: StoreProduct) => {
        const base = {
            sellingPrice: String(product.sellingPrice),
            stock: String(product.stock),
            lowStockLimit: String(product.lowStockLimit),
        };
        setDrafts((prev) => ({ ...prev, [product.id]: prev[product.id] ?? base }));
        setOriginals((prev) => ({ ...prev, [product.id]: base }));
        setEditingIds((prev) => {
            const next = new Set(prev);
            next.add(product.id);
            return next;
        });
    };

    const cancelEdit = (product: StoreProduct) => {
        setEditingIds((prev) => {
            const next = new Set(prev);
            next.delete(product.id);
            return next;
        });
        const orig = originals[product.id];
        if (orig) {
            setDrafts((prev) => ({ ...prev, [product.id]: orig }));
        }
    };

    const updateDraft = (id: string, field: keyof Draft, value: string) => {
        setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
    };

    const isDirty = (id: string) => {
        if (!editingIds.has(id)) return false;
        const d = drafts[id];
        const o = originals[id];
        if (!d || !o) return false;
        return d.sellingPrice !== o.sellingPrice || d.stock !== o.stock || d.lowStockLimit !== o.lowStockLimit;
    };

    const saveRow = async (product: StoreProduct) => {
        const d = drafts[product.id];
        if (!d) return;
        const sellingPrice = Number(d.sellingPrice);
        const stock = Number(d.stock);
        const lowStockLimit = Number(d.lowStockLimit);

        if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
            toast.error("Selling price must be a valid non-negative number.");
            return;
        }
        if (!Number.isInteger(stock) || stock < 0) {
            toast.error("Stock must be a non-negative integer.");
            return;
        }
        if (!Number.isInteger(lowStockLimit) || lowStockLimit < 0) {
            toast.error("Low stock limit must be a non-negative integer.");
            return;
        }

        setSavingId(product.id);
        try {
            const res = await axios.patch(`/api/seller/products/${product.id}`, {
                sellingPrice,
                stock,
                lowStockLimit,
            });
            const updated = res.data?.product;
            toast.success(res.data?.message || "Product updated.");
            setProducts((prev) =>
                prev.map((p) =>
                    p.id === product.id
                        ? {
                              ...p,
                              sellingPrice: Number(updated?.sellingPrice ?? sellingPrice),
                              stock: updated?.stock ?? stock,
                              lowStockLimit: updated?.lowStockLimit ?? lowStockLimit,
                          }
                        : p
                )
            );
            const nextOrig = { sellingPrice: String(sellingPrice), stock: String(stock), lowStockLimit: String(lowStockLimit) };
            setOriginals((prev) => ({ ...prev, [product.id]: nextOrig }));
            setDrafts((prev) => ({ ...prev, [product.id]: nextOrig }));
            setEditingIds((prev) => {
                const next = new Set(prev);
                next.delete(product.id);
                return next;
            });
        } catch (error) {
            const err = error as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Failed to update product.");
        } finally {
            setSavingId(null);
        }
    };

    const toggleActive = async (product: StoreProduct) => {
        setTogglingId(product.id);
        try {
            const res = await axios.patch(`/api/seller/products/${product.id}`, {
                isActive: !product.isActive,
            });
            const updated = res.data?.product;
            setProducts((prev) =>
                prev.map((p) => (p.id === product.id ? { ...p, isActive: updated?.isActive ?? !product.isActive } : p))
            );
            toast.success(res.data?.message || "Status updated.");
        } catch (error) {
            const err = error as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Failed to update status.");
        } finally {
            setTogglingId(null);
        }
    };

    const handleDelete = async () => {
        if (!productToDelete) return;
        setDeletingId(productToDelete.id);
        try {
            const res = await axios.delete(`/api/seller/products/${productToDelete.id}`);
            toast.success(res.data?.message || "Store product deleted.");
            setProductToDelete(null);
            setEditingIds((prev) => {
                const next = new Set(prev);
                next.delete(productToDelete.id);
                return next;
            });
            setLoadPagination(true);
            await fetchProducts();
        } catch (error) {
            const err = error as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Failed to delete product.");
        } finally {
            setDeletingId(null);
        }
    };

    const hasFilters =
        q.trim() !== "" || category !== "all" || sort !== "latest" || status !== "all" || stockFilter !== "all";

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

                    <div className="w-full lg:w-44">
                        <Select value={status} onValueChange={(v) => handleFilterChange("status", v)} disabled={isLoading}>
                            <SelectTrigger className="w-full"><SelectValue placeholder="All Status" /></SelectTrigger>
                            <SelectContent position="popper" sideOffset={4}>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="w-full lg:w-44">
                        <Select value={stockFilter} onValueChange={(v) => handleFilterChange("stock", v)} disabled={isLoading}>
                            <SelectTrigger className="w-full"><SelectValue placeholder="All Stock" /></SelectTrigger>
                            <SelectContent position="popper" sideOffset={4}>
                                <SelectItem value="all">All Stock</SelectItem>
                                <SelectItem value="in_stock">In stock</SelectItem>
                                <SelectItem value="low_stock">Low stock</SelectItem>
                                <SelectItem value="out_of_stock">Out of stock</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="w-full lg:w-48">
                        <Select value={category} onValueChange={(v) => handleFilterChange("category", v)} disabled={isLoading}>
                            <SelectTrigger className="w-full"><SelectValue placeholder="All Categories" /></SelectTrigger>
                            <SelectContent position="popper" sideOffset={4}>
                                <SelectItem value="all">All Categories</SelectItem>
                                {categories.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="w-full lg:w-44">
                        <Select value={sort} onValueChange={(v) => handleFilterChange("sort", v)} disabled={isLoading}>
                            <SelectTrigger className="w-full"><SelectValue placeholder="Sort by" /></SelectTrigger>
                            <SelectContent position="popper" sideOffset={4}>
                                <SelectItem value="latest">Latest</SelectItem>
                                <SelectItem value="oldest">Oldest</SelectItem>
                                <SelectItem value="name_asc">Name (A-Z)</SelectItem>
                                <SelectItem value="name_desc">Name (Z-A)</SelectItem>
                                <SelectItem value="price_low">Price (Low to High)</SelectItem>
                                <SelectItem value="price_high">Price (High to Low)</SelectItem>
                                <SelectItem value="stock_low">Stock (Low to High)</SelectItem>
                                <SelectItem value="stock_high">Stock (High to Low)</SelectItem>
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

            <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground">
                    Manage your store&apos;s products. Edit price &amp; stock inline.
                </p>
                <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Rows per page</span>
                    <Select value={String(limit)} onValueChange={handleLimitChange}>
                        <SelectTrigger className="h-9 w-20"><SelectValue /></SelectTrigger>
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
                <StoreProductTableSkeleton row={limit} loadPagination={loadPagination} />
            ) : (
                <div className="overflow-hidden rounded-2xl border bg-background">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-300">
                            <thead className="border-b bg-muted/50">
                                <tr className="text-left">
                                    <th className="px-6 py-4 font-semibold">Product</th>
                                    <th className="px-6 py-4 font-semibold">Category</th>
                                    <th className="px-6 py-4 font-semibold">MRP</th>
                                    <th className="px-6 py-4 font-semibold">Selling Price</th>
                                    <th className="px-6 py-4 font-semibold">Stock</th>
                                    <th className="px-6 py-4 font-semibold">Low Stock Limit</th>
                                    <th className="px-6 py-4 font-semibold">Stock Status</th>
                                    <th className="px-6 py-4 font-semibold">Active</th>
                                    <th className="px-6 py-4 text-right font-semibold">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                <p>No products in your store yet.</p>
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href="/seller/master-products/onboarding">
                                                        <Plus className="h-4 w-4" />
                                                        Add products
                                                    </Link>
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    products.map((product) => {
                                        const isEditing = editingIds.has(product.id);
                                        const draft = drafts[product.id];
                                        const dirty = isDirty(product.id);
                                        const saving = savingId === product.id;
                                        const toggling = togglingId === product.id;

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
                                                            <Link href={`/seller/products/${product.id}`} className="font-medium hover:underline">
                                                                {product.name}
                                                            </Link>
                                                            <p className="text-xs text-muted-foreground">{product.weight} {product.unit} · {product.shelfLife}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-wrap gap-1">
                                                        {product.categories?.length ? (
                                                            product.categories.slice(0, 2).map((cat) => (
                                                                <Badge key={cat} variant="secondary" className="capitalize">{cat.replace(/-/g, " ")}</Badge>
                                                            ))
                                                        ) : (
                                                            <span className="text-muted-foreground">-</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-muted-foreground">₹{product.mrp}</td>
                                                <td className="px-6 py-4">
                                                    {isEditing ? (
                                                        <Input type="number" min={0} step="0.01" value={draft?.sellingPrice ?? ""} onChange={(e) => updateDraft(product.id, "sellingPrice", e.target.value)} className="h-9 w-28" />
                                                    ) : (
                                                        <span>₹{product.sellingPrice}</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {isEditing ? (
                                                        <Input type="number" min={0} step="1" value={draft?.stock ?? ""} onChange={(e) => updateDraft(product.id, "stock", e.target.value)} className="h-9 w-24" />
                                                    ) : (
                                                        <span>{product.stock}</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {isEditing ? (
                                                        <Input type="number" min={0} step="1" value={draft?.lowStockLimit ?? ""} onChange={(e) => updateDraft(product.id, "lowStockLimit", e.target.value)} className="h-9 w-24" />
                                                    ) : (
                                                        <span>{product.lowStockLimit}</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <StockStatusBadge stock={product.stock} lowStockLimit={product.lowStockLimit} />
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleActive(product)}
                                                        disabled={toggling || saving}
                                                        className="inline-flex items-center"
                                                        title={product.isActive ? "Set inactive" : "Set active"}
                                                    >
                                                        {toggling ? (
                                                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                                        ) : (
                                                            <Badge variant={product.isActive ? "default" : "secondary"}>
                                                                {product.isActive ? "Active" : "Inactive"}
                                                            </Badge>
                                                        )}
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {isEditing ? (
                                                        <div className="flex items-center justify-end gap-2">
                                                            <Button variant="ghost" size="sm" onClick={() => cancelEdit(product)} disabled={saving}>Cancel</Button>
                                                            <Button size="sm" onClick={() => saveRow(product)} disabled={saving || !dirty}>
                                                                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                                                                Save
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center justify-end gap-2">
                                                            <Button variant="outline" size="sm" onClick={() => startEdit(product)} disabled={toggling || deletingId === product.id}>
                                                                <Pencil className="h-4 w-4" />
                                                                Edit
                                                            </Button>
                                                            <Button
                                                                variant="outline"
                                                                size="icon"
                                                                className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/40"
                                                                onClick={() => setProductToDelete(product)}
                                                                disabled={toggling || deletingId === product.id}
                                                                title="Delete product"
                                                                aria-label={`Delete ${product.name}`}
                                                            >
                                                                {deletingId === product.id ? (
                                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                                ) : (
                                                                    <Trash2 className="h-4 w-4" />
                                                                )}
                                                            </Button>
                                                        </div>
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

            {/* Delete confirmation dialog */}
            <AlertDialog
                open={!!productToDelete}
                onOpenChange={(open) => {
                    if (!open) setProductToDelete(null);
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Store Product</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to remove{" "}
                            <span className="font-semibold text-foreground">
                                &quot;{productToDelete?.name}&quot;
                            </span>{" "}
                            from your store? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={!!deletingId}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500"
                            disabled={!!deletingId}
                            onClick={(event) => {
                                event.preventDefault();
                                handleDelete();
                            }}
                        >
                            {deletingId && <Loader2 className="h-4 w-4 animate-spin" />}
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

function StoreProductTableSkeleton({ row, loadPagination }: { row: number; loadPagination: boolean }) {
    return (
        <>
            <div className="overflow-hidden rounded-2xl border bg-background">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-300">
                        <thead className="border-b bg-muted/50">
                            <tr className="text-left">
                                <th className="px-6 py-4 font-semibold">Product</th>
                                <th className="px-6 py-4 font-semibold">Category</th>
                                <th className="px-6 py-4 font-semibold">MRP</th>
                                <th className="px-6 py-4 font-semibold">Selling Price</th>
                                <th className="px-6 py-4 font-semibold">Stock</th>
                                <th className="px-6 py-4 font-semibold">Low Stock Limit</th>
                                <th className="px-6 py-4 font-semibold">Stock Status</th>
                                <th className="px-6 py-4 font-semibold">Active</th>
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
                                    <td className="px-6 py-3"><Skeleton className="h-6 w-16 rounded-full" /></td>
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

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";
import {
    Pencil,
    Trash2,
    Store,
    Loader2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import StorePagination from "./StorePagination";
import { Skeleton } from "@/components/ui/skeleton";
import StoreFilters from "./StoreFilters";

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

type StoreItem = {
    id: string;
    name: string;
    slug: string;
    phone: string;
    address: string;
    city: string;
    pincode: string;
    isActive: boolean;
    createdAt: string;
    manager: {
        id: string;
        name: string;
        email: string;
        phone: string | null;
    } | null;
};

type Pagination = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
};

type Status = "all" | "active" | "inactive";

export default function StoreTable() {
    const router = useRouter();
    const [stores, setStores] = useState<StoreItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const getParam = (key: string) => {
        if (typeof window === "undefined") return null;
        return new URLSearchParams(window.location.search).get(key);
    };
    const [q, setQ] = useState(() => getParam("q") || "");
    const [searchInput, setSearchInput] = useState(() => getParam("q") || "");
    const [sort, setSort] = useState(() => getParam("sort") || "latest");
    const [currentStatus, setCurrentStatus] = useState<Status>(() => {
        const urlStatus = getParam("status");
        return urlStatus === "active" || urlStatus === "inactive" ? (urlStatus as Status) : "all";
    });

    const [loadPagination, setLoadPagination] = useState(true);

    const [page, setPage] = useState(() => {
        const urlPage = parseInt(getParam("page") || "1", 10);
        return Number.isNaN(urlPage) || urlPage < 1 ? 1 : urlPage;
    });
    const [limit] = useState(5);
    const [pagination, setPagination] = useState<Pagination | null>(null);

    const buildParams = (next: {
        page?: number;
        status?: Status;
        q?: string;
        sort?: string;
    }) => {
        const nextPage = next.page ?? page;
        const nextStatus = next.status ?? currentStatus;
        const nextQ = next.q ?? q;
        const nextSort = next.sort ?? sort;
        const params = new URLSearchParams();
        if (nextPage > 1) params.set("page", String(nextPage));
        if (nextStatus !== "all") params.set("status", nextStatus);
        if (nextQ.trim()) params.set("q", nextQ.trim());
        if (nextSort !== "latest") params.set("sort", nextSort);
        return params.toString();
    };

    const replaceParams = (query: string) => {
        router.replace(query ? `?${query}` : "?", { scroll: false });
    };

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
        replaceParams(buildParams({ page: newPage }));
    };

    const fetchStores = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get("/api/admin/stores", {
                params: {
                    page,
                    limit,
                    status: currentStatus,
                    q: q.trim() || undefined,
                    sort: sort !== "latest" ? sort : undefined,
                },
            });
            setStores(response.data?.stores ?? []);
            setPagination(response.data?.pagination ?? null);
        } catch (error) {
            const err = error as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Failed to load stores.");
        } finally {
            setIsLoading(false);
            setLoadPagination(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchStores();
        }, 0);
        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, limit, currentStatus, q, sort]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (searchInput.trim() === q.trim()) return;
            setQ(searchInput.trim());
            setLoadPagination(true);
            setPage(1);
            replaceParams(buildParams({ page: 1, q: searchInput }));
        }, 400);
        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchInput, q, currentStatus, sort]);

    const [storeToDelete, setStoreToDelete] = useState<StoreItem | null>(null);

    const handleDelete = async () => {
        if (!storeToDelete) return;

        setDeletingId(storeToDelete.id);
        try {
            const response = await axios.delete(`/api/admin/stores/${storeToDelete.id}`);
            toast.success(response.data.message);
            setStoreToDelete(null);
            setLoadPagination(true);
            await fetchStores();
        } catch (error) {
            const err = error as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Something went wrong.");
            setStoreToDelete(null);
        } finally {
            setDeletingId(null);
        }
    };

    const handleStatusChange = (status: Status) => {
        if (isLoading) return;
        setCurrentStatus(status);
        setLoadPagination(true);
        setPage(1);
        replaceParams(buildParams({ page: 1, status }));
    };

    const handleSortChange = (value: string) => {
        if (isLoading) return;
        setSort(value);
        setLoadPagination(true);
        setPage(1);
        replaceParams(buildParams({ page: 1, sort: value }));
    };

    const handleClear = () => {
        setSearchInput("");
        setQ("");
        setCurrentStatus("all");
        setSort("latest");
        setPage(1);
        setLoadPagination(true);
        replaceParams("");
    };

    return (
        <div className="gap-4 flex flex-col">
            {/* Search and filter */}
            <StoreFilters
                q={searchInput}
                status={currentStatus}
                sort={sort}
                blockChange={isLoading}
                onSearchChange={setSearchInput}
                handleStatusChange={handleStatusChange}
                onSortChange={handleSortChange}
                onClear={handleClear}
                refetch={fetchStores}
            />

            {isLoading ? (
                <StoreTableSkeleton row={limit} loadPagination={loadPagination} />
            ) : (
                <div className="overflow-hidden rounded-2xl border bg-background">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-220">
                            <thead className="border-b bg-muted/50">
                                <tr className="text-left">
                                    <th className="px-6 py-2 font-semibold">Store</th>
                                    <th className="px-6 py-2 font-semibold">Manager</th>
                                    <th className="px-6 py-2 font-semibold">Location</th>
                                    <th className="px-6 py-2 font-semibold">Status</th>
                                    <th className="px-6 py-2 font-semibold">Created</th>
                                    <th className="px-6 py-2 font-semibold pl-14 sm:pl-18">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {stores.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-10 text-center text-muted-foreground">
                                            No stores found.
                                        </td>
                                    </tr>
                                ) : (
                                    stores.map((store) => (
                                        <tr
                                            key={store.id}
                                            className="border-b last:border-0 hover:bg-muted/40"
                                        >
                                            <td className="px-6 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted">
                                                        <Store className="h-5 w-5 text-muted-foreground" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">{store.name}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {store.slug}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-3">
                                                {store.manager?.name || "Not Assigned"}
                                            </td>

                                            <td className="px-6 py-3">
                                                {store.city}, {store.pincode}
                                            </td>

                                            <td className="px-6 py-3">
                                                <Badge variant={store.isActive ? "default" : "secondary"}>
                                                    {store.isActive ? "Active" : "Inactive"}
                                                </Badge>
                                            </td>

                                            <td className="px-6 py-3 text-muted-foreground">
                                                {new Date(store.createdAt).toLocaleDateString("en-GB", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric",
                                                })}
                                            </td>

                                            <td className="px-6 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        asChild
                                                        variant="outline"
                                                        size="sm"
                                                        className={
                                                            deletingId === store.id
                                                                ? "pointer-events-none opacity-50"
                                                                : undefined
                                                        }
                                                    >
                                                        <Link href={`/admin/stores/edit/${store.id}`}>
                                                            <Pencil className="h-4 w-4" />
                                                            Edit
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/40"
                                                        onClick={() => setStoreToDelete(store)}
                                                        disabled={deletingId === store.id}
                                                        title="Delete store"
                                                        aria-label={`Delete ${store.name}`}
                                                    >
                                                        {deletingId === store.id ? (
                                                            <Loader2 className="h-4 w-4 animate-spin" />
                                                        ) : (
                                                            <Trash2 className="h-4 w-4" />
                                                        )}
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Pagination */}
            {!loadPagination && (
                <StorePagination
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
                open={!!storeToDelete}
                onOpenChange={(open) => {
                    if (!open) setStoreToDelete(null);
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Store</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete{" "}
                            <span className="font-semibold text-foreground">
                                &quot;{storeToDelete?.name}&quot;
                            </span>
                            ? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deletingId === storeToDelete?.id}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500"
                            disabled={deletingId === storeToDelete?.id}
                            onClick={(event) => {
                                event.preventDefault();
                                handleDelete();
                            }}
                        >
                            {deletingId === storeToDelete?.id && (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            )}
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

function StoreTableSkeleton({ row, loadPagination }: { row: number; loadPagination: boolean }) {
    return (
        <>
            <div className="overflow-hidden rounded-2xl border bg-background">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-220">
                        <thead className="border-b bg-muted/50">
                            <tr className="text-left">
                                <th className="px-6 py-2 font-semibold">Store</th>
                                <th className="px-6 py-2 font-semibold">Manager</th>
                                <th className="px-6 py-2 font-semibold">Location</th>
                                <th className="px-6 py-2 font-semibold">Status</th>
                                <th className="px-6 py-2 font-semibold">Created</th>
                                <th className="px-6 py-2 font-semibold">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {Array.from({ length: row }).map((_, index) => (
                                <tr key={index} className="border-b last:border-0">
                                    <td className="px-6 py-3">
                                        <div className="flex items-center gap-3">
                                            <Skeleton className="h-10 w-10 rounded-xl" />
                                            <div className="space-y-2">
                                                <Skeleton className="h-4 w-32" />
                                                <Skeleton className="h-3 w-24" />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3">
                                        <Skeleton className="h-4 w-24" />
                                    </td>
                                    <td className="px-6 py-3">
                                        <Skeleton className="h-4 w-28" />
                                    </td>
                                    <td className="px-6 py-3">
                                        <Skeleton className="h-6 w-20 rounded-full" />
                                    </td>
                                    <td className="px-6 py-3">
                                        <Skeleton className="h-4 w-24" />
                                    </td>
                                    <td className="px-6 py-3">
                                        <Skeleton className="h-9 w-9 rounded-md" />
                                    </td>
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

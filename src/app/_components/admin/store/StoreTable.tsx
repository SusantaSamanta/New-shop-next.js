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
    MoreHorizontal,
    Loader2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
    const [deletedIds, setDeletedIds] = useState<string[]>([]);
    const [currentStatus, setCurrentStatus] = useState<Status>(() => {
        if (typeof window === "undefined") return "all";
        const urlStatus = new URLSearchParams(window.location.search).get("status");
        return urlStatus === "active" || urlStatus === "inactive" ? (urlStatus as Status) : "all";
    });

    const [loadPagination, setLoadPagination] = useState(true);

    const [page, setPage] = useState(() => {
        if (typeof window === "undefined") return 1;
        const urlPage = parseInt(new URLSearchParams(window.location.search).get("page") || "1");
        return Number.isNaN(urlPage) || urlPage < 1 ? 1 : urlPage;
    });
    const [limit] = useState(5);
    const [pagination, setPagination] = useState<Pagination | null>(null);

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
        const params = new URLSearchParams();
        if (newPage > 1) params.set("page", String(newPage));
        if (currentStatus !== "all") params.set("status", currentStatus);
        const query = params.toString();
        router.replace(query ? `?${query}` : "?", { scroll: false });
    };

    const fetchStores = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get("/api/admin/stores", {
                params: { page, limit, status: currentStatus },
            });
            setStores(response.data?.stores ?? []);
            setPagination(response.data?.pagination ?? null);
            setDeletedIds([]);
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
    }, [page, limit, currentStatus]);

    const [storeToDelete, setStoreToDelete] = useState<StoreItem | null>(null);

    const handleDelete = async () => {
        if (!storeToDelete) return;

        setDeletingId(storeToDelete.id);
        try {
            const response = await axios.delete(`/api/admin/stores/${storeToDelete.id}`);
            toast.success(response.data.message);
            setDeletedIds((prev) => [...prev, storeToDelete.id]);
            setStoreToDelete(null);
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
        const params = new URLSearchParams();
        if (status !== "all") params.set("status", status);
        const query = params.toString();
        router.replace(query ? `?${query}` : "?", { scroll: false });
    };

    return (
        <div className="gap-4 flex flex-col">
            {/* Search and filter */}
            <StoreFilters
                status={currentStatus}
                blockChange={isLoading}
                handleStatusChange={handleStatusChange}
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
                                    <th className="px-6 py-2 font-semibold">Actions</th>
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
                                            className={`border-b last:border-0 hover:bg-muted/40 ${
                                                deletedIds.includes(store.id)
                                                    ? "pointer-events-none opacity-20"
                                                    : ""
                                            }`}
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

                                            <td className="px-6 py-3">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            disabled={deletedIds.includes(store.id)}
                                                        >
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>

                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/admin/stores/edit/${store.id}`}>
                                                                <Pencil className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </Link>
                                                        </DropdownMenuItem>

                                                        <DropdownMenuSeparator />

                                                        <DropdownMenuItem
                                                            className="text-red-600 focus:text-red-600"
                                                            onSelect={() => setStoreToDelete(store)}
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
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

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";
import {
    Pencil,
    Trash2,
    FolderTree,
    Loader2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import CategoryPagination from "./CategoryPagination";
import { Skeleton } from "@/components/ui/skeleton";
import CategoryFilters from "./CategoryFilters";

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

type Category = {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    image: string | null;
    isActive: boolean;
    sortOrder: number;
    createdAt: string;
    updatedAt: string;
};

type Pagination = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
};

type Status = "all" | "active" | "inactive"

export default function CategoryTable() {
    const router = useRouter();
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const getParam = (key: string) => {
        if (typeof window === "undefined") return null;
        return new URLSearchParams(window.location.search).get(key);
    };
    const [q, setQ] = useState(() => getParam("q") || "");
    const [searchInput, setSearchInput] = useState(() => getParam("q") || "");
    const [sort, setSort] = useState(() => getParam("sort") || "newest");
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
        if (nextSort !== "newest") params.set("sort", nextSort);
        return params.toString();
    };

    const replaceParams = (query: string) => {
        router.replace(query ? `?${query}` : "?", { scroll: false });
    };

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
        replaceParams(buildParams({ page: newPage }));
    };

    const fetchCategories = async () => {
        setIsLoading(true)
        try {
            const response = await axios.get("/api/admin/categories", {
                params: {
                    page,
                    limit,
                    status: currentStatus,
                    q: q.trim() || undefined,
                    sort: sort !== "newest" ? sort : undefined,
                },
            });
            setCategories(response.data?.categories ?? []);
            setPagination(response.data?.pagination ?? null);
        } catch (error) {
            const err = error as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Failed to load categories.");
        } finally {
            setIsLoading(false);
            setLoadPagination(false); // only first time page load this run 
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchCategories();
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

    const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

    const handleDelete = async () => {
        if (!categoryToDelete) return;

        setDeletingId(categoryToDelete.id);
        try {
            const response = await axios.delete(`/api/admin/categories/${categoryToDelete.id}`);
            toast.success(response.data.message);
            setCategoryToDelete(null);
            setLoadPagination(true);
            await fetchCategories();
        } catch (error) {
            const err = error as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Something went wrong.");
            setCategoryToDelete(null);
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
        setSort("newest");
        setPage(1);
        setLoadPagination(true);
        replaceParams("");
    };


    return (

        <div className="gap-4 flex flex-col">
            
    
            {/* Search and filter */}
            <CategoryFilters
                q={searchInput}
                status={currentStatus}
                sort={sort}
                blockChange={isLoading}
                onSearchChange={setSearchInput}
                handleStatusChange={handleStatusChange}
                onSortChange={handleSortChange}
                onClear={handleClear}
                refetch={fetchCategories}
            />

            {
                isLoading ? <CategoryTableSkeleton row={limit} loadPagination={loadPagination} /> :


                    <div className="overflow-hidden rounded-2xl border bg-background">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-220">
                                <thead className="border-b bg-muted/50">
                                    <tr className="text-left">
                                        <th className="px-6 py-2 font-semibold">Image</th>

                                        <th className="px-6 py-2 font-semibold">Category</th>

                                        <th className="px-6 py-2 font-semibold">Products</th>

                                        <th className="px-6 py-2 font-semibold">Status</th>

                                        <th className="px-6 py-2 font-semibold">Sort Order</th>

                                        <th className="px-6 py-2 font-semibold">Created</th>

                                        <th className="px-6 py-2 font-semibold"><span className="ml-10">Actions</span></th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {categories.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-10 text-center text-muted-foreground">
                                                No categories found.
                                            </td>
                                        </tr>
                                    ) : (
                                        categories.map((category) => (
                                            <tr
                                                key={category.id}
                                                className="border-b last:border-0 hover:bg-muted/40"
                                            >
                                                <td className="px-6 py-3">
                                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
                                                        {category.image ? (
                                                            <img
                                                                src={category.image}
                                                                alt={category.name}
                                                                className="h-12 w-12 rounded-xl object-cover"
                                                            />
                                                        ) : (
                                                            <FolderTree className="h-6 w-6 text-muted-foreground" />
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-3">
                                                    <p className="font-medium">
                                                        {category.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {category.slug}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-3">
                                                    0
                                                </td>

                                                <td className="px-6 py-3">
                                                    <Badge
                                                        variant={category.isActive ? "default" : "secondary"}
                                                    >
                                                        {category.isActive ? "Active" : "Inactive"}
                                                    </Badge>
                                                </td>

                                                <td className="px-6 py-3 text-muted-foreground">
                                                    {category.sortOrder}
                                                </td>

                                                <td className="px-6 py-3 text-muted-foreground">
                                                    {new Date(category.createdAt).toLocaleDateString("en-GB", {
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
                                                                deletingId === category.id
                                                                    ? "pointer-events-none opacity-50"
                                                                    : undefined
                                                            }
                                                        >
                                                            <Link href={`/admin/categories/edit/${category.id}`}>
                                                                <Pencil className="h-4 w-4" />
                                                                Edit
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/40"
                                                            onClick={() => setCategoryToDelete(category)}
                                                            disabled={deletingId === category.id}
                                                            title="Delete category"
                                                            aria-label={`Delete ${category.name}`}
                                                        >
                                                            {deletingId === category.id ? (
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
            }
            {/* Pagination */}
            {!loadPagination && 
            <CategoryPagination
                page={pagination?.page ?? page}
                limit={limit}
                total={pagination?.total ?? 0}
                totalPages={pagination?.totalPages ?? 0}
                hasPrevPage={pagination?.hasPrevPage ?? false}
                hasNextPage={pagination?.hasNextPage ?? false}
                onPageChange={handlePageChange}
            />}

            {/* Delete confirmation dialog */}
            <AlertDialog
                open={!!categoryToDelete}
                onOpenChange={(open) => {
                    if (!open) setCategoryToDelete(null);
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Category</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete{" "}
                            <span className="font-semibold text-foreground">
                                &quot;{categoryToDelete?.name}&quot;
                            </span>
                            ? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel
                            disabled={deletingId === categoryToDelete?.id}
                        >
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500"
                            disabled={deletingId === categoryToDelete?.id}
                            onClick={(event) => {
                                event.preventDefault();
                                handleDelete();
                            }}
                        >
                            {deletingId === categoryToDelete?.id && (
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







function CategoryTableSkeleton({ row, loadPagination }: { row: number, loadPagination: boolean }) {
    return (
        <>

            {/* Table */}
            <div className="overflow-hidden rounded-2xl border bg-background">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-220">

                        {/* Header */}
                        <thead className="border-b bg-muted/50">
                            <tr className="text-left">
                                <th className="px-6 py-2 font-semibold">Image</th>
                                <th className="px-6 py-2 font-semibold">Category</th>
                                <th className="px-6 py-2 font-semibold">Products</th>
                                <th className="px-6 py-2 font-semibold">Status</th>
                                <th className="px-6 py-2 font-semibold">Sort Order</th>
                                <th className="px-6 py-2 font-semibold">Created</th>
                                <th className="px-6 py-2 font-semibold">Actions</th>
                            </tr>
                        </thead>

                        {/* Skeleton Rows */}
                        <tbody>
                            {Array.from({ length: row }).map((_, index) => (
                                <tr
                                    key={index}
                                    className="border-b last:border-0"
                                >
                                    {/* Image */}
                                    <td className="px-6 py-3">
                                        <Skeleton className="h-12 w-12 rounded-xl" />
                                    </td>

                                    {/* Category */}
                                    <td className="px-6 py-3">
                                        <div className="space-y-2">
                                            <Skeleton className="h-4 w-32" />
                                            <Skeleton className="h-3 w-24" />
                                        </div>
                                    </td>

                                    {/* Products */}
                                    <td className="px-6 py-3">
                                        <Skeleton className="h-4 w-8" />
                                    </td>

                                    {/* Status */}
                                    <td className="px-6 py-3">
                                        <Skeleton className="h-6 w-20 rounded-full" />
                                    </td>

                                    {/* Sort Order */}
                                    <td className="px-6 py-3">
                                        <Skeleton className="h-4 w-8" />
                                    </td>

                                    {/* Created */}
                                    <td className="px-6 py-3">
                                        <Skeleton className="h-4 w-24" />
                                    </td>

                                    {/* Actions */}
                                    <td className="px-6 py-3">
                                        <Skeleton className="h-9 w-9 rounded-md" />
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            </div>

            {/* Pagination Skeleton */}
            {loadPagination &&
                <div className="flex items-center justify-between">
                    <Skeleton className="h-6 w-30" />
                    <div className="flex gap-2">
                        <Skeleton className="h-8 w-8" />
                        <Skeleton className="h-8 w-8" />
                        <Skeleton className="h-8 w-8" />
                        <Skeleton className="h-8 w-8" />
                    </div>
                </div>
            }
        </>
    );
}







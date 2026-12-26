"use client";

import Link from "next/link";
import {
  Eye,
  Pencil,
  Trash2,
  MoreHorizontal,
  Loader2,
  Package,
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import ProductPagination from "./ProductPagination";
import ProductFilters from "./ProductFilters";



type Product = {
  id: string,
  name: string,
  slug: string,
  shortDescription: string,
  description: string,
  categories: [],
  subcategories: [],
  mrp: number,
  sellingPrice: number,
  tax: number,
  weight: string,
  unit: string,
  shelfLife: string,
  country: string,
  totalSold: number,
  thumbnail: string,
  galleryImages: [],
  isActive: boolean,
  createdAt: string
}

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}


export default function ProductTable() {

  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  type Status = "all" | "active" | "inactive"
  const getParam = (key: string) => {
    if (typeof window === "undefined") return null;
    return new URLSearchParams(window.location.search).get(key);
  };

  const [limit, setLimit] = useState(() => {
    const v = parseInt(getParam("limit") || "10", 10);
    return [10, 20, 50].includes(v) ? v : 10;
  });
  const [page, setPage] = useState(() => {
    const urlPage = parseInt(getParam("page") || "1", 10);
    return Number.isNaN(urlPage) || urlPage < 1 ? 1 : urlPage;
  });
  const [currentStatus, setCurrentStatus] = useState<Status>(() => {
    const urlStatus = getParam("status");
    return urlStatus === "active" || urlStatus === "inactive" ? (urlStatus as Status) : "all";
  });
  const [q, setQ] = useState(() => getParam("q") || "");
  const [searchInput, setSearchInput] = useState(() => getParam("q") || "");
  const [category, setCategory] = useState(() => getParam("category") || "all");
  const [sort, setSort] = useState(() => getParam("sort") || "latest");
  const [loadPagination, setLoadPagination] = useState(true);
  const [pagination, setPagination] = useState<Pagination | null>(null);

  const buildParams = (next: {
    page?: number;
    status?: Status;
    limit?: number;
    q?: string;
    category?: string;
    sort?: string;
  }) => {
    const p = next.page ?? page;
    const s = next.status ?? currentStatus;
    const l = next.limit ?? limit;
    const queryText = next.q ?? q;
    const c = next.category ?? category;
    const so = next.sort ?? sort;
    const params = new URLSearchParams();
    if (p > 1) params.set("page", String(p));
    if (s !== "all") params.set("status", s);
    if (l !== 10) params.set("limit", String(l));
    if (queryText.trim()) params.set("q", queryText.trim());
    if (c && c !== "all") params.set("category", c);
    if (so && so !== "latest") params.set("sort", so);
    return params.toString();
  };

  const replaceParams = (query: string) => {
    router.replace(query ? `?${query}` : "?", { scroll: false });
  };

  // Debounce search input into q + URL
  useEffect(() => {
    const timeout = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed === q) return;
      setQ(trimmed);
      setPage(1);
      setLoadPagination(true);
      replaceParams(buildParams({ page: 1, q: trimmed }));
    }, 400);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    replaceParams(buildParams({ page: newPage }));
  };

  const handleStatusChange = (status: Status) => {
    if (isLoading) return;
    setCurrentStatus(status);
    setLoadPagination(true);
    setPage(1);
    replaceParams(buildParams({ page: 1, status }));
  };

  const handleCategoryChange = (value: string) => {
    if (isLoading) return;
    setCategory(value);
    setLoadPagination(true);
    setPage(1);
    replaceParams(buildParams({ page: 1, category: value }));
  };

  const handleSortChange = (value: string) => {
    if (isLoading) return;
    setSort(value);
    setLoadPagination(true);
    setPage(1);
    replaceParams(buildParams({ page: 1, sort: value }));
  };

  const handleLimitChange = (value: string) => {
    const nextLimit = parseInt(value, 10);
    if (Number.isNaN(nextLimit)) return;
    setLoadPagination(true);
    setLimit(nextLimit);
    setPage(1);
    replaceParams(buildParams({ page: 1, limit: nextLimit }));
  };

  const handleClear = () => {
    setSearchInput("");
    setQ("");
    setCurrentStatus("all");
    setCategory("all");
    setSort("latest");
    setPage(1);
    setLoadPagination(true);
    const params = new URLSearchParams();
    if (limit !== 10) params.set("limit", String(limit));
    const query = params.toString();
    router.replace(query ? `?${query}` : "?", { scroll: false });
  };

  const fetchProducts = async () => {
    setIsLoading(true)
    try {
      const response = await axios.get("/api/admin/product", {
        params: {
          page,
          limit,
          status: currentStatus,
          q: q.trim() || undefined,
          category: category !== "all" ? category : undefined,
          sort: sort !== "latest" ? sort : undefined,
        },
      });
      setProducts(response.data?.products ?? []);
      setPagination(response.data?.pagination ?? null);
      setDeletedIds([]);
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || "Failed to load products.");
    } finally {
      setIsLoading(false);
      setLoadPagination(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchProducts();
    }, 0);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, currentStatus, q, category, sort]);

  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const handleDelete = async () => {
    if (!productToDelete) return;

    setDeletingId(productToDelete.id);
    try {
      const response = await axios.delete(`/api/admin/product/${productToDelete.id}`);
      toast.success(response.data.message);
      setDeletedIds((prev) => [...prev, productToDelete.id]);
      setProductToDelete(null);
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || "Something went wrong.");
      setProductToDelete(null);
    } finally {
      setDeletingId(null);
    }
  };


  return (
    <div className="gap-4 flex flex-col">

      {/* Search and filter */}
      <ProductFilters
        q={searchInput}
        status={currentStatus}
        category={category}
        sort={sort}
        blockChange={isLoading}
        onSearchChange={setSearchInput}
        onStatusChange={handleStatusChange}
        onCategoryChange={handleCategoryChange}
        onSortChange={handleSortChange}
        onRefresh={fetchProducts}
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

      {
        isLoading ? <ProductTableSkeleton row={limit} loadPagination={loadPagination} /> :

          <div className="overflow-hidden rounded-2xl border bg-background">
            <div className="overflow-x-auto">
              <table className="w-full min-w-240">
                <thead className="border-b bg-muted/50">
                  <tr className="text-left">
                    <th className="px-6 py-4 font-semibold">Image</th>
                    <th className="px-6 py-4 font-semibold">Product</th>
                    <th className="px-6 py-4 font-semibold">Price</th>
                    <th className="px-6 py-4 font-semibold">MRP</th>
                    <th className="px-6 py-4 font-semibold">Weight</th>
                    <th className="px-6 py-4 font-semibold">Shelf Life</th>
                    <th className="px-6 py-4 font-semibold">Total Sold</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Created</th>
                    <th className="px-6 py-4 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-6 py-10 text-center text-muted-foreground">
                        No products found.
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr
                        key={product.id}
                        className={`border-b last:border-0 hover:bg-muted/40 ${
                          deletedIds.includes(product.id)
                            ? "pointer-events-none opacity-20"
                            : ""
                        }`}
                      >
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
                          <p className="font-medium">
                            {product.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {product.slug}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          ₹{product.sellingPrice}
                        </td>

                        <td className="px-6 py-4 text-muted-foreground line-through">
                          ₹{product.mrp}
                        </td>

                        <td className="px-6 py-4">
                          {product.weight} {product.unit}
                        </td>

                        <td className="px-6 py-4">
                          {product.shelfLife}
                        </td>

                        <td className="px-6 py-4">
                          {product.totalSold}
                        </td>

                        <td className="px-6 py-4">
                          <Badge variant={product.isActive ? "default" : "secondary"}  >
                            {product.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>

                        <td className="px-6 py-4 text-muted-foreground">
                          {new Date(product.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                disabled={deletedIds.includes(product.id)}
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link
                                  href={`/admin/products/${product.id}`}
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  View
                                </Link>
                              </DropdownMenuItem>

                              <DropdownMenuItem asChild>
                                <Link
                                  href={`/admin/products/edit/${product.id}`}
                                >
                                  <Pencil className="mr-2 h-4 w-4" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>

                              <DropdownMenuSeparator />

                              <DropdownMenuItem className="text-red-600 focus:text-red-600"
                                onSelect={() => setProductToDelete(product)}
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
      }
      {/* Pagination */}
      {!loadPagination &&
        <ProductPagination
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
        open={!!productToDelete}
        onOpenChange={(open) => {
          if (!open) setProductToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                &quot;{productToDelete?.name}&quot;
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deletingId === productToDelete?.id}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500"
              disabled={deletingId === productToDelete?.id}
              onClick={(event) => {
                event.preventDefault();
                handleDelete();
              }}
            >
              {deletingId === productToDelete?.id && (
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






function ProductTableSkeleton({ row, loadPagination }: { row: number, loadPagination: boolean }) {
  return (
    <>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border bg-background">
        <div className="overflow-x-auto">
          <table className="w-full min-w-220">

            {/* Header */}
            <thead className="border-b bg-muted/50">
              <tr className="text-left">
                <th className="px-6 py-4 font-semibold">Image</th>
                <th className="px-6 py-4 font-semibold">Product</th>
                <th className="px-6 py-4 font-semibold">Price</th>
                <th className="px-6 py-4 font-semibold">MRP</th>
                <th className="px-6 py-4 font-semibold">Weight</th>
                <th className="px-6 py-4 font-semibold">Shelf Life</th>
                <th className="px-6 py-4 font-semibold">Total Sold</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Created</th>
                <th className="px-6 py-4 text-right font-semibold">
                  Action
                </th>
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

                  {/* product */}
                  <td className="px-6 py-3">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </td>

                  {/* price */}
                  <td className="px-6 py-3">
                    <Skeleton className="h-4 w-8" />
                  </td>

                  {/* mrp */}
                  <td className="px-6 py-3">
                    <Skeleton className="h-4 w-8" />
                  </td>

                  {/* weight */}
                  <td className="px-6 py-3">
                    <Skeleton className="h-4 w-8" />
                  </td>

                  {/* Shelf Life */}
                  <td className="px-6 py-3">
                    <Skeleton className="h-4 w-8" />
                  </td>

                  {/* Total */}
                  <td className="px-6 py-3">
                    <Skeleton className="h-4 w-8" />
                  </td>

                  {/* Status */}
                  <td className="px-6 py-3">
                    <Skeleton className="h-6 w-20 rounded-full" />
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







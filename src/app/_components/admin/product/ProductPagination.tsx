"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

type ProductPaginationProps = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
    onPageChange: (page: number) => void;
};

export default function ProductPagination({
    page,
    limit,
    total,
    totalPages,
    hasPrevPage,
    hasNextPage,
    onPageChange,
}: ProductPaginationProps) {
    const from = total === 0 ? 0 : (page - 1) * limit + 1;
    const to = Math.min(page * limit, total);

    const maxVisiblePages = 5;
    let startPage = Math.max(1, page - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    startPage = Math.max(1, endPage - maxVisiblePages + 1);

    const pages = Array.from(
        { length: Math.max(0, endPage - startPage + 1) },
        (_, i) => startPage + i
    );

    return (
        <div className="flex flex-col gap-4 rounded-2xl border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">

            <p className="text-sm text-muted-foreground">
                Showing <span className="font-medium">{from}</span> to{" "}
                <span className="font-medium">{to}</span> of{" "}
                <span className="font-medium">{total}</span> products
            </p>

            <div className="flex items-center gap-2">

                <Button
                    variant="outline"
                    size="icon"
                    disabled={!hasPrevPage}
                    onClick={() => onPageChange(page - 1)}
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>

                {pages.map((p) => (
                    <Button
                        key={p}
                        size="icon"
                        variant={p === page ? "default" : "outline"}
                        onClick={() => onPageChange(p)}
                    >
                        {p}
                    </Button>
                ))}

                <Button
                    variant="outline"
                    size="icon"
                    disabled={!hasNextPage}
                    onClick={() => onPageChange(page + 1)}
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>

            </div>

        </div>
    );
}
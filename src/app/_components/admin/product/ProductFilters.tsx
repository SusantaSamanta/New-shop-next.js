"use client";

import { FilterX, RotateCcw, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { categories } from "../../../../../assets/category icons/category images";

type Props = {
    q: string;
    status: "all" | "active" | "inactive";
    category: string;
    sort: string;
    blockChange: boolean;
    onSearchChange: (value: string) => void;
    onStatusChange: (status: "all" | "active" | "inactive") => void;
    onCategoryChange: (value: string) => void;
    onSortChange: (value: string) => void;
    onRefresh: () => void;
    onClear: () => void;
};

export default function ProductFilters({
    q,
    status,
    category,
    sort,
    blockChange,
    onSearchChange,
    onStatusChange,
    onCategoryChange,
    onSortChange,
    onRefresh,
    onClear,
}: Props) {
    const hasFilters =
        q.trim() !== "" || status !== "all" || category !== "all" || sort !== "latest";

    return (
        <div className="rounded-2xl bg-background p-0">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={q}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search by product name, slug or category..."
                        className="pl-10 pr-9"
                    />
                    {q && (
                        <button
                            type="button"
                            onClick={() => onSearchChange("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            aria-label="Clear search"
                            title="Clear search"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {/* Status */}
                <div className="w-full lg:w-40">
                    <Select
                        value={status}
                        onValueChange={onStatusChange}
                        disabled={blockChange}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="All Status" />
                        </SelectTrigger>
                        <SelectContent position="popper" sideOffset={4}>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Category */}
                <div className="w-full lg:w-48">
                    <Select
                        value={category}
                        onValueChange={onCategoryChange}
                        disabled={blockChange}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="All Categories" />
                        </SelectTrigger>
                        <SelectContent position="popper" sideOffset={4}>
                            <SelectItem value="all">All Categories</SelectItem>
                            {categories.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                    {item.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Sort */}
                <div className="w-full lg:w-44">
                    <Select value={sort} onValueChange={onSortChange} disabled={blockChange}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Sort By" />
                        </SelectTrigger>
                        <SelectContent position="popper" sideOffset={4}>
                            <SelectItem value="latest">Latest</SelectItem>
                            <SelectItem value="oldest">Oldest</SelectItem>
                            <SelectItem value="name_asc">Name (A-Z)</SelectItem>
                            <SelectItem value="name_desc">Name (Z-A)</SelectItem>
                            <SelectItem value="price_low">Price (Low to High)</SelectItem>
                            <SelectItem value="price_high">Price (High to Low)</SelectItem>
                            <SelectItem value="popular">Popularity</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {hasFilters && (
                    <Button
                        onClick={onClear}
                        disabled={blockChange}
                        variant="outline"
                        className="w-full lg:w-auto"
                        title="Clear search and filters"
                    >
                        <FilterX className="h-4 w-4" />
                        <span className="lg:hidden">Clear filters</span>
                    </Button>
                )}

                <Button
                    onClick={onRefresh}
                    disabled={blockChange}
                    variant="outline"
                    className="w-full lg:w-auto"
                    title="Refresh"
                >
                    <RotateCcw className={`h-4 w-4 ${blockChange ? "animate-spin" : ""}`} />
                    <span className="lg:hidden">Refresh</span>
                </Button>
            </div>
        </div>
    );
}
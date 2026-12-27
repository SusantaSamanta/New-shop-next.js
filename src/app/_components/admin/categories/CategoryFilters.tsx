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

export default function CategoryFilters({
    q,
    status,
    sort,
    blockChange,
    onSearchChange,
    handleStatusChange,
    onSortChange,
    onClear,
    refetch,
}: {
    q: string;
    status: "all" | "active" | "inactive";
    sort: string;
    blockChange: boolean;
    onSearchChange: (value: string) => void;
    handleStatusChange: (status: "all" | "active" | "inactive") => void;
    onSortChange: (value: string) => void;
    onClear: () => void;
    refetch: () => void;
}) {
    const hasFilters =
        q.trim() !== "" || status !== "all" || sort !== "newest";

    return (
        <div className="rounded-2xl  bg-background p-0">
            <div className="grid  gap-4  grid-cols-5 lg:grid-cols-12">

                {/* Search */}
                <div className="relative col-span-5 lg:col-span-5">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                    <Input
                        value={q}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search category..."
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
                <div className="col-span-2 lg:col-span-2">
                    <Select
                        value={status}
                        onValueChange={handleStatusChange}
                        disabled={blockChange}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="All Status" />
                        </SelectTrigger>

                        <SelectContent position="popper" sideOffset={4}>
                            <SelectItem value="all">
                                All Status
                            </SelectItem>

                            <SelectItem value="active">
                                Active
                            </SelectItem>

                            <SelectItem value="inactive">
                                Inactive
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Sort */}
                <div className="col-span-2 lg:col-span-2">
                    <Select
                        value={sort}
                        onValueChange={onSortChange}
                        disabled={blockChange}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Sort By" />
                        </SelectTrigger>

                        <SelectContent position="popper" sideOffset={4}>
                            <SelectItem value="newest">
                                Newest First
                            </SelectItem>

                            <SelectItem value="oldest">
                                Oldest First
                            </SelectItem>

                            <SelectItem value="az">
                                A - Z
                            </SelectItem>

                            <SelectItem value="za">
                                Z - A
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {hasFilters && (
                    <div className="col-span-1 lg:col-span-1">
                        <Button
                            onClick={onClear}
                            disabled={blockChange}
                            variant="outline"
                            className="w-full"
                            title="Clear search and filters"
                        >
                            <FilterX className="h-4 w-4" />
                        </Button>
                    </div>
                )}

                {/* Reset */}
                <div className="col-span-1 ">
                    <Button
                        onClick={refetch}
                        disabled={blockChange}
                        variant="outline"
                        className="w-full"
                        title="Refresh"
                    >
                        <RotateCcw className={`h-4 w-4 ${blockChange? "animate-spin" : ""}`} />
                    </Button>
                </div>
            </div>
        </div>
    );
}

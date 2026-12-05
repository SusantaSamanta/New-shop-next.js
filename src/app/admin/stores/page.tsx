
"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import StoreStats from "../../_components/admin/store/StoreStats";
import StoreTable from "@/app/_components/admin/store/StoreTable";
// import StoreTable from "@/app/_components/admin/store/StoreTable";

export default function StoresPage() {
    return (
        <div className="space-y-4 md:space-y-4">
            {/* Header */}

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                        Stores
                    </h1>

                    <p className="text-muted-foreground">
                        Manage all stores, locations, and store managers across your platform.
                    </p>
                </div>

                <Button asChild className="py-5">
                    <Link href="/admin/stores/add">
                        <Plus className="h-4 w-4" />
                        Add Store
                    </Link>
                </Button>
            </div>

            {/* Statistics */}

            <StoreStats />

            {/* Store Table */}

            <StoreTable />
        </div>
    );
}

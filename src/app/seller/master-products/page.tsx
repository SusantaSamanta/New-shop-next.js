import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import MasterProductTable from "@/app/_components/seller/master-product/MasterProductTable";

export default function MasterProductsPage() {
    return (
        <div className="space-y-4 md:space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                        Master Products
                    </h1>
                    <p className="text-muted-foreground">
                        Browse active products available to add to your store.
                    </p>
                </div>

                <Button asChild className="py-5">
                    <Link href="/seller/master-products/onboarding">
                        <Plus className="h-4 w-4" />
                        Add Products to Store
                    </Link>
                </Button>
            </div>

            <Suspense>
                <MasterProductTable />
            </Suspense>
        </div>
    );
}

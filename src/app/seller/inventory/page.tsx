import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import InventoryTable from "@/app/_components/seller/inventory/InventoryTable";

export default function SellerInventoryPage() {
    return (
        <div className="space-y-4 md:space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                        Inventory
                    </h1>
                    <p className="text-muted-foreground">
                        Monitor stock levels and update inventory for your store products.
                    </p>
                </div>

                <Button asChild className="py-5">
                    <Link href="/seller/master-products/onboarding">
                        <Plus className="h-4 w-4" />
                        Add Products
                    </Link>
                </Button>
            </div>

            <Suspense>
                <InventoryTable />
            </Suspense>
        </div>
    );
}

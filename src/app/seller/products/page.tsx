import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import StoreProductTable from "@/app/_components/seller/product/StoreProductTable";

export default function SellerProductsPage() {
    return (
        <div className="space-y-4 md:space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                        My Store Products
                    </h1>
                    <p className="text-muted-foreground">
                        Manage products in your store. Update price and stock inline.
                    </p>
                </div>

                <Button asChild className="py-5">
                    <Link href="/seller/master-products/onboarding">
                        <Plus className="h-4 w-4" />
                        Add Master Products
                    </Link>
                </Button>
            </div>

            <Suspense>
                <StoreProductTable />
            </Suspense>
        </div>
    );
}

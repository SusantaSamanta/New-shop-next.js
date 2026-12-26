'use client'
import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import OnboardingTable from "@/app/_components/seller/master-product/OnboardingTable";
import { useRouter } from "next/navigation";

export default function MasterProductOnboardingPage() {
    const router = useRouter();

    return (
        <div className="space-y-4 md:space-y-4">
            <div className="hidden flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-1">
                    <div>
                        <Button asChild variant="ghost" size="sm" className="-ml-3">
                            <Link href="/seller/master-products">
                                <ArrowLeft className="h-4 w-4" />
                                Back to Master Products
                            </Link>
                        </Button>
                    </div>
                    <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                        Add Products to Your Store
                    </h1>
                    <p className="text-muted-foreground">
                        Copy master products into your store. Set your selling price, stock, and low stock limit, then save.
                    </p>
                </div>
            </div>
            <div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>

                    <div>
                        <h1 className="text-xl md:text-2xl font-bold">
                            Add Products to Your Store
                        </h1>

                        <p className="text-muted-foreground">
                            Copy master products into your store. Set your selling price, stock, and low stock limit, then save.
                        </p>
                    </div>
                </div>
            </div>

            <Suspense>
                <OnboardingTable />
            </Suspense>
        </div>
    );
}

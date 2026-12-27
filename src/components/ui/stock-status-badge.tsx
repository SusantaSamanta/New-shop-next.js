import { AlertTriangle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StockStatusBadgeProps = {
    stock: number;
    lowStockLimit?: number;
    className?: string;
};

const statusClasses = {
    outOfStock:
        "border-red-200 bg-red-100 text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400",
    lowStock:
        "border-yellow-200 bg-yellow-100 text-yellow-800 dark:border-yellow-900/50 dark:bg-yellow-950/40 dark:text-yellow-400",
    inStock:
        "border-green-200 bg-green-100 text-green-700 dark:border-green-900/50 dark:bg-green-950/40 dark:text-green-400",
};

export function StockStatusBadge({ stock, lowStockLimit = 0, className }: StockStatusBadgeProps) {
    if (stock <= 0) {
        return (
            <Badge className={cn(statusClasses.outOfStock, className)}>
                Out of stock
            </Badge>
        );
    }

    if (stock <= lowStockLimit) {
        return (
            <Badge className={cn(statusClasses.lowStock, className)}>
                <AlertTriangle className="h-3 w-3" />
                Low stock
            </Badge>
        );
    }

    return (
        <Badge className={cn(statusClasses.inStock, className)}>
            In stock
        </Badge>
    );
}

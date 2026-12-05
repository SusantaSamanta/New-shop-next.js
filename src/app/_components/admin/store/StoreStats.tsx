
"use client";

import { useEffect, useState } from "react";
import {
    Store,
    CheckCircle2,
    XCircle,
    Users,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Stats = {
    total: number;
    active: number;
    inactive: number;
    assignedManagers: number;
};

const dummyStats: Stats = {
    total: 24,
    active: 18,
    inactive: 6,
    assignedManagers: 20,
};

const emptyStats: Stats = {
    total: 0,
    active: 0,
    inactive: 0,
    assignedManagers: 0,
};

type StatItem = {
    title: string;
    key: keyof Stats;
    icon: typeof Store;
    color: string;
    bg: string;
};

const baseStats: StatItem[] = [
    {
        title: "Total Stores",
        key: "total",
        icon: Store,
        color: "text-blue-600",
        bg: "bg-blue-100 dark:bg-blue-950/30",
    },
    {
        title: "Active Stores",
        key: "active",
        icon: CheckCircle2,
        color: "text-green-600",
        bg: "bg-green-100 dark:bg-green-950/30",
    },
    {
        title: "Inactive Stores",
        key: "inactive",
        icon: XCircle,
        color: "text-red-600",
        bg: "bg-red-100 dark:bg-red-950/30",
    },
    {
        title: "Assigned Managers",
        key: "assignedManagers",
        icon: Users,
        color: "text-purple-600",
        bg: "bg-purple-100 dark:bg-purple-950/30",
    },
];

export default function StoreStats() {
    const [stats, setStats] = useState<Stats>(emptyStats);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const loadStats = async () => {
            try {
                // Dummy data for UI development
                await new Promise((resolve) => setTimeout(resolve, 500));

                if (active) {
                    setStats(dummyStats);
                }
            } catch {
                if (active) {
                    setStats(emptyStats);
                }
            } finally {
                if (active) {
                    setIsLoading(false);
                }
            }
        };

        loadStats();

        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="grid gap-2 md:gap-4 grid-cols-2 xl:grid-cols-4">
            {baseStats.map((item) => {
                const Icon = item.icon;

                return (
                    <div
                        key={item.title}
                        className="p-3 rounded-2xl border bg-background transition hover:shadow-md"
                    >
                        <div className="flex items-start justify-between gap-2 md:gap-4">
                            <div className={`rounded-md md:rounded-xl p-1 md:p-3 mt-1 md:mt-0 ${item.bg}`}>
                                <Icon className={`h-4 w-4 md:h-6 md:w-6 ${item.color}`} />
                            </div>

                            <div className="w-full">
                                <h2 className="text-2xl md:text-3xl font-bold">
                                    {isLoading
                                        ? <Skeleton className="h-7 w-10 mb-3" />
                                        : stats[item.key].toLocaleString()}
                                </h2>

                                <p className="mt-0 md:mt-1 text-xs md:text-sm text-muted-foreground">
                                    {item.title}
                                </p>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

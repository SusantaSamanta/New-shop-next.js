
"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

const themes = [
    {
        value: "light",
        label: "Light",
        icon: Sun,
    },
    {
        value: "dark",
        label: "Dark",
        icon: Moon,
    },
    {
        value: "system",
        label: "System",
        icon: Monitor,
    },
];

export default function ThemeSwitcher() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
        );
    }

    return (
        <div className="p-5 w-full">
            <div className="space-y-3" >
                <div>
                    <h3 className="text-sm font-semibold">Appearance</h3>
                    <p className="text-xs text-muted-foreground">
                        Choose how NextShop looks on your device.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {themes.map((item) => {
                        const Icon = item.icon;
                        const isActive = theme === item.value;

                        return (
                            <Button
                                key={item.value}
                                type="button"
                                variant="outline"
                                onClick={() => setTheme(item.value)}
                                className={`flex h-auto gap-2 py-4 ${isActive
                                    ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                                    : ""
                                    }`}
                            >
                                <Icon className="h-5 w-5" />
                                <span className="text-xs font-medium">
                                    {item.label}
                                </span>
                            </Button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

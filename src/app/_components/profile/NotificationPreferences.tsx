"use client";

import { Mail, Lock } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function NotificationPreferences() {
    return (
        <div className="bg-card p-5 space-y-4">
            <div>
                <h3 className="text-base font-semibold">
                    Notification Preferences
                </h3>
                <p className="text-sm text-muted-foreground">
                    Manage how you receive important updates.
                </p>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                        <Mail className="h-5 w-5" />
                    </div>

                    <div>
                        <p className="text-sm font-medium">
                            Email Notifications
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Receive important updates and notifications via email.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Switch checked={true} disabled />
                    <Lock className="h-4 w-4 text-muted-foreground" />
                </div>
            </div>

            <p className="text-xs text-muted-foreground">
                Email notifications are mandatory and cannot be disabled.
            </p>
        </div>
    );
}
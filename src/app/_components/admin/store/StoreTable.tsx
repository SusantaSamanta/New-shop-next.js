
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    MoreHorizontal,
    Pencil,
    Trash2,
    Eye,
} from "lucide-react";
import StorePagination from "./StorePagination";
import StoreFilters from "./StoreFilters";

const dummyStores = [
    {
        id: "STR-001",
        name: "Medinipur Main Store",
        manager: "Rahul Das",
        location: "Midnapore, 721101",
        status: "Active",
        createdAt: "Dec 01, 2026",
    },
    {
        id: "STR-002",
        name: "Kolkata Central Store",
        manager: "Amit Ghosh",
        location: "Kolkata, 700001",
        status: "Active",
        createdAt: "Nov 25, 2026",
    },
    {
        id: "STR-003",
        name: "Ghatal Store",
        manager: "Not Assigned",
        location: "Ghatal, 721212",
        status: "Inactive",
        createdAt: "Nov 18, 2026",
    },
    {
        id: "STR-004",
        name: "Daspur Store",
        manager: "Sourav Jana",
        location: "Daspur, 721211",
        status: "Active",
        createdAt: "Nov 10, 2026",
    },
];

export default function StoreTable() {
    return (
        <div className="space-y-4">
            <StoreFilters
                status={'all'}
                blockChange={true}
                handleStatusChange={() => { }}
                refetch={() => { }}
            />
            <div className="overflow-hidden rounded-xl border">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                            <tr className="text-left">
                                <th className="p-4 font-medium">Store</th>
                                <th className="p-4 font-medium">Manager</th>
                                <th className="p-4 font-medium">Location</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium">Created</th>
                                <th className="p-4 text-right font-medium">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y">
                            {dummyStores.map((store) => (
                                <tr key={store.id} className="hover:bg-muted/30">
                                    <td className="p-4">
                                        <div>
                                            <p className="font-medium">{store.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {store.id}
                                            </p>
                                        </div>
                                    </td>

                                    <td className="p-4">{store.manager}</td>

                                    <td className="p-4">{store.location}</td>

                                    <td className="p-4">
                                        <Badge
                                            variant={
                                                store.status === "Active"
                                                    ? "default"
                                                    : "secondary"
                                            }
                                        >
                                            {store.status}
                                        </Badge>
                                    </td>

                                    <td className="p-4 text-muted-foreground">
                                        {store.createdAt}
                                    </td>

                                    <td className="p-4">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon">
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon">
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <StorePagination
                page={2}
                limit={10}
                total={20}
                totalPages={2}
                hasPrevPage={2 > 1}
                hasNextPage={2 < 2}
                onPageChange={() => { }}
            />
        </div>
    );
}

"use client";

import Link from "next/link";
import {
    Package,
    ShoppingBag,
    Users,
    IndianRupee,
    ArrowUpRight,
    ArrowDownRight,
    Plus,
    ClipboardList,
    Boxes,
    Clock,
    AlertTriangle,
    CheckCircle2,
    Store,
    TrendingUp,
    Truck,
} from "lucide-react";

const stats = [
    {
        title: "Total Revenue",
        value: "₹2,48,650",
        change: "+12.5%",
        positive: true,
        icon: IndianRupee,
    },
    {
        title: "Total Orders",
        value: "1,284",
        change: "+8.2%",
        positive: true,
        icon: ShoppingBag,
    },
    {
        title: "Total Products",
        value: "245",
        change: "+12",
        positive: true,
        icon: Package,
    },
    {
        title: "Customers",
        value: "856",
        change: "+6.4%",
        positive: true,
        icon: Users,
    },
];

const quickActions = [
    {
        title: "Add Product",
        description: "Add products to your store",
        icon: Plus,
        href: "/seller/products/add",
    },
    {
        title: "Manage Products",
        description: "Update price and stock",
        icon: Boxes,
        href: "/seller/products",
    },
    {
        title: "View Orders",
        description: "Manage customer orders",
        icon: ClipboardList,
        href: "/seller/orders",
    },
    {
        title: "Store Settings",
        description: "Manage your store details",
        icon: Store,
        href: "/seller/settings",
    },
];

const recentOrders = [
    {
        id: "ORD-10245",
        customer: "Rahul Das",
        items: 4,
        amount: "₹850",
        status: "PLACED",
    },
    {
        id: "ORD-10244",
        customer: "Priya Sharma",
        items: 6,
        amount: "₹1,240",
        status: "ACCEPTED",
    },
    {
        id: "ORD-10243",
        customer: "Amit Ghosh",
        items: 3,
        amount: "₹560",
        status: "PROCESSING",
    },
    {
        id: "ORD-10242",
        customer: "Sneha Roy",
        items: 5,
        amount: "₹920",
        status: "DELIVERED",
    },
];

const topProducts = [
    { name: "Fresh Apple", sold: 158, revenue: "₹18,200" },
    { name: "Organic Milk", sold: 146, revenue: "₹13,600" },
    { name: "Brown Bread", sold: 132, revenue: "₹7,800" },
    { name: "Banana", sold: 116, revenue: "₹5,800" },
];

const lowStockProducts = [
    { name: "Fresh Orange", stock: 4, unit: "kg" },
    { name: "Organic Milk", stock: 6, unit: "packets" },
    { name: "Brown Bread", stock: 3, unit: "pieces" },
    { name: "Green Capsicum", stock: 2, unit: "kg" },
];

const statusStyles: Record<string, string> = {
    PLACED: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    ACCEPTED: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    PROCESSING: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    DELIVERED: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

export default function SellerDashboard() {
    return (
        <div className="space-y-4">

            {/* Store Greeting */}
            <div className="rounded-2xl border bg-linear-to-r from-green-600 to-emerald-500 p-4 text-white">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-xl font-bold md:text-2xl">
                            Welcome back, Seller 👋
                        </h1>
                        <p className="mt-1 text-sm text-green-100">
                            Here's what's happening with your store today.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-sm">
                        <Store size={18} />
                        <div>
                            <p className="font-semibold">Kolkata Central</p>
                            <p className="text-xs text-green-100">Your Store</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Statistics */}
            <section>
                <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
                    {stats.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.title}
                                className="rounded-2xl border bg-background p-3 transition hover:shadow-md md:p-4"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="rounded-xl bg-primary/10 p-2">
                                        <Icon className="h-5 w-5 text-primary" />
                                    </div>

                                    <div className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                                        item.positive
                                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                    }`}>
                                        {item.positive ? (
                                            <ArrowUpRight size={13} />
                                        ) : (
                                            <ArrowDownRight size={13} />
                                        )}
                                        {item.change}
                                    </div>
                                </div>

                                <h2 className="mt-4 text-xl font-bold md:text-2xl">
                                    {item.value}
                                </h2>

                                <p className="text-sm text-muted-foreground">
                                    {item.title}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Quick Actions and Low Stock Summary */}
            <section className="grid gap-4 lg:grid-cols-2">

                {/* Quick Actions */}
                <div className="rounded-2xl border bg-background p-4">
                    <h2 className="mb-4 text-lg font-semibold">
                        Quick Actions
                    </h2>

                    <div className="grid grid-cols-2 gap-2 md:gap-3">
                        {quickActions.map((item) => {
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.title}
                                    href={item.href}
                                    className="rounded-xl border p-3 transition hover:bg-muted md:p-4"
                                >
                                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                        <Icon size={19} />
                                    </div>

                                    <p className="text-sm font-semibold">
                                        {item.title}
                                    </p>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {item.description}
                                    </p>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* Low Stock Products */}
                <div className="rounded-2xl border bg-background p-4">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Low Stock Products
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Products that need restocking
                            </p>
                        </div>

                        <Link
                            href="/seller/inventory"
                            className="text-sm text-primary hover:underline"
                        >
                            View All
                        </Link>
                    </div>

                    <div className="space-y-2">
                        {lowStockProducts.map((product) => (
                            <div
                                key={product.name}
                                className="flex items-center justify-between rounded-xl border p-3"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-yellow-100 p-2 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                                        <AlertTriangle size={18} />
                                    </div>

                                    <p className="text-sm font-medium">
                                        {product.name}
                                    </p>
                                </div>

                                <span className="text-sm font-semibold text-yellow-700 dark:text-yellow-400">
                                    {product.stock} {product.unit} left
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Recent Orders */}
            <section className="rounded-2xl border bg-background p-4">
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold">
                            Recent Orders
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Latest orders received by your store
                        </p>
                    </div>

                    <Link
                        href="/seller/orders"
                        className="text-sm text-primary hover:underline"
                    >
                        View All
                    </Link>
                </div>

                <div className="space-y-2">
                    {recentOrders.map((order) => (
                        <div
                            key={order.id}
                            className="flex flex-col gap-3 rounded-xl border p-3 transition hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div>
                                <p className="text-sm font-semibold">
                                    {order.id}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {order.customer} · {order.items} items
                                </p>
                            </div>

                            <div className="flex items-center justify-between gap-3 sm:justify-end">
                                <p className="text-sm font-semibold">
                                    {order.amount}
                                </p>

                                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[order.status]}`}>
                                    {order.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Top Selling Products and Store Overview */}
            <section className="grid gap-4 lg:grid-cols-2">

                {/* Top Selling Products */}
                <div className="rounded-2xl border bg-background p-4">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Top Selling Products
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Your best-performing products
                            </p>
                        </div>

                        <Link
                            href="/seller/products"
                            className="text-sm text-primary hover:underline"
                        >
                            View All
                        </Link>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                        {topProducts.map((product, index) => (
                            <div
                                key={product.name}
                                className="flex items-center justify-between gap-2 rounded-xl border p-3"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                                        #{index + 1}
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold">
                                            {product.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {product.sold} sold
                                        </p>
                                    </div>
                                </div>

                                <p className="text-sm font-semibold">
                                    {product.revenue}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Store Overview */}
                <div className="rounded-2xl border bg-background p-4">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-lg font-semibold">
                            Store Overview
                        </h2>

                        <Link
                            href="/seller/settings"
                            className="text-sm text-primary hover:underline"
                        >
                            Settings
                        </Link>
                    </div>

                    <div className="space-y-5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <CheckCircle2 className="h-5 w-5 text-green-600" />
                                <span className="text-sm font-medium">
                                    Store Status
                                </span>
                            </div>
                            <span className="text-sm font-semibold text-green-600">
                                Active
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Package className="h-5 w-5 text-primary" />
                                <span className="text-sm font-medium">
                                    Available Products
                                </span>
                            </div>
                            <span className="text-sm font-semibold">
                                232 / 245
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Clock className="h-5 w-5 text-orange-500" />
                                <span className="text-sm font-medium">
                                    Pending Orders
                                </span>
                            </div>
                            <span className="text-sm font-semibold">
                                18
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Truck className="h-5 w-5 text-primary" />
                                <span className="text-sm font-medium">
                                    Orders Delivered
                                </span>
                            </div>
                            <span className="text-sm font-semibold">
                                1,120
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <TrendingUp className="h-5 w-5 text-green-600" />
                                <span className="text-sm font-medium">
                                    Average Order Value
                                </span>
                            </div>
                            <span className="text-sm font-semibold">
                                ₹385
                            </span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
"use client";

import Link from "next/link";
import {
    Bell,
    ChevronRight,
    CircleHelp,
    FileText,
    Heart,
    LockKeyhole,
    LogOut,
    MapPin,
    Moon,
    PackageCheck,
    PenLine,
    Phone,
    ShieldCheck,
    ShoppingCart,
} from "lucide-react";
import { profile_page_banner } from "../../../../assets/bannerImages/BannerImages";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { useApp } from "@/context/AppContext";
import { useSession } from "next-auth/react";
import ProductSection from "@/app/_components/product/ProductSection";
import { products } from "@/app/(public)/page";
import ChangePasswordForm from "@/app/_components/profile/ChangePassword";
import { useState } from "react";
import ThemeSwitcher from "@/app/_components/profile/ThemeSwitcher";
import NotificationPreferences from "@/app/_components/profile/NotificationPreferences";
import HelpCenter from "@/app/_components/profile/HelpCenter";
import ContactSupport from "@/app/_components/profile/ContactSupport";
import TermsAndConditions from "@/app/_components/profile/TermsAndConditions";
import PrivacyPolicy from "@/app/_components/profile/PrivacyPolicy";

/* ------------------------------------------------------------------ */
/*                              Types                                  */
/* ------------------------------------------------------------------ */


type QuickLink = {
    key: string;
    title: string;
    description: string;
    icon: typeof PackageCheck;
    href?: string;
    /** Classes for the icon tile */
    iconWrap: string;
    /** Extra classes on the icon itself */
    iconClass?: string;
    /** Classes for the card */
    card: string;
};



/* ------------------------------------------------------------------ */
/*                               Data                                  */
/* ------------------------------------------------------------------ */


const quickLinks: QuickLink[] = [
    {
        key: "orders",
        title: "Orders",
        description: "View and track your orders",
        icon: PackageCheck,
        iconWrap: "bg-orange-100 dark:bg-orange-200/10 text-orange-600",
        card: "border-orange-100 dark:border-orange-500/10 bg-orange-50/70 dark:bg-orange-700/10 hover:border-orange-200 hover:bg-orange-50",
    },
    {
        key: "wishlist",
        title: "Wishlist",
        description: "Your saved products",
        icon: Heart,
        href: "/wishlist",
        iconWrap: "bg-red-100 dark:bg-orange-200/10 text-red-500",
        iconClass: "fill-red-500",
        card: "border-red-100 dark:border-orange-500/10 bg-red-50/70 dark:bg-orange-800/10 hover:border-red-200 hover:bg-red-50",
    },
    {
        key: "addresses",
        title: "Saved Addresses",
        description: "Manage delivery addresses",
        icon: MapPin,
        iconWrap: "bg-blue-100 dark:bg-blue-200/10 text-blue-600",
        iconClass: "fill-blue-600 [&_circle]:fill-white dark:[&_circle]:fill-white/70",
        card: "border-blue-100 dark:border-blue-500/10 bg-blue-50/70 dark:bg-blue-500/10 hover:border-blue-200 hover:bg-blue-50",
    },
    {
        key: "cart",
        title: "Cart",
        description: "View your cart items",
        icon: ShoppingCart,
        iconWrap: "bg-green-100 dark:bg-green-500/10 text-green-600",
        iconClass: "fill-green-600",
        card: "border-green-100 dark:border-green-500/10 bg-green-50/70 dark:bg-green-500/10 hover:border-green-200 hover:bg-green-50",
    },
];

type row = 'password' | 'notifications' | 'theme' | 'help' | 'contact' | 'terms' | 'privacy' | '';

type LinkRow = {
    key: row;
    label: string;
    icon: typeof Bell;
};

const accountLinks: LinkRow[] = [
    { key: "notifications", label: "Notification Settings", icon: Bell },
    { key: "password", label: "Change Password", icon: LockKeyhole },
    { key: "theme", label: "Theme", icon: Moon },
];

const supportLinks: LinkRow[] = [
    { key: "help", label: "Help Center", icon: CircleHelp },
    { key: "contact", label: "Contact Support", icon: Phone },
    { key: "terms", label: "Terms & Conditions", icon: FileText },
    { key: "privacy", label: "Privacy Policy", icon: ShieldCheck },
];

/* ------------------------------------------------------------------ */
/*                        Reusable pieces                             */
/* ------------------------------------------------------------------ */
function QuickLinkCard({
    link,
    onClick,
}: {
    link: QuickLink;
    onClick?: () => void;
}) {
    const Icon = link.icon;

    const className = `group flex items-center gap-4 p-2 md:p-4 rounded-xl text-left transition-all duration-200 ${link.card}`;

    const content = (
        <>
            <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${link.iconWrap}`}
            >
                <Icon
                    className={`h-6 w-6 ${link.iconClass ?? ""}`}
                    strokeWidth={2}
                />
            </div>

            <div className="min-w-0 flex-1">
                <h3 className="text-base font-semibold text-gray-900">
                    {link.title}
                </h3>

                <p className="mt-0.5 truncate text-xs text-gray-500">
                    {link.description}
                </p>
            </div>

            <ChevronRight className="h-5 w-5 shrink-0 text-gray-400 transition-transform group-hover:translate-x-1" />
        </>
    );

    // Cards with an href navigate, the rest stay inert until their pages exist
    if (!link.href) {
        return (
            <button
                type="button"
                onClick={onClick}
                className={className}
            >
                {content}
            </button>
        );
    }

    return (
        <Link
            href={link.href}
            className={className}
        >
            {content}
        </Link>
    );
}

function LinkRow({ row, isLast, isOpenRow, setOpenRow }: { row: LinkRow; isLast: boolean, isOpenRow: boolean, setOpenRow: (row: row) => void }) {
    const Icon = row.icon;

    return (
        <div>
            <button
                onClick={() => { isOpenRow ? setOpenRow('') : setOpenRow(row.key) }}
                type="button"
                className={`group flex w-full items-center gap-4 px-4 py-4 sm:px-5 text-left transition-colors hover:bg-gray-50/70 cursor-pointer  ${isLast ? "" : isOpenRow ? "" : "border-b border-gray-100"
                    }`}
            >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-50">
                    <Icon className="h-5 w-5 text-gray-800" strokeWidth={2} />
                </div>

                <span className="flex-1 text-sm font-medium text-gray-800 sm:text-[15px]">
                    {row.label}
                </span>

                <ChevronRight className={`h-5 w-5 shrink-0 text-gray-400 transition-transform ${isOpenRow ? 'rotate-270' : 'rotate-90 group-hover:translate-y-0.5'}`} />
            </button>
            {
                isOpenRow &&
                <div className="border-b border-gray-100 flex items-center justify-start pb-4 sm:pl-10">
                    {row.key === "notifications" && <NotificationPreferences />}
                    {row.key === "password" && <ChangePasswordForm />}
                    {row.key === "theme" && <ThemeSwitcher />}
                    {row.key === "help" && <HelpCenter />}
                    {row.key === "contact" && <ContactSupport />}
                    {row.key === "terms" && <TermsAndConditions />}
                    {row.key === "privacy" && <PrivacyPolicy />}
                </div>
            }
        </div>
    );
}

function LinkSection({ rows, openRow, setOpenRow }: { rows: LinkRow[], openRow: string, setOpenRow: (row: row) => void }) {
    return (
        <section className="w-full overflow-hidden rounded-2xl border border-gray-100 bg-card">
            {rows.map((row, index) => (
                <LinkRow
                    key={row.key}
                    row={row}
                    isLast={index === rows.length - 1}
                    isOpenRow={openRow === row.key}
                    setOpenRow={setOpenRow}
                />
            ))}
        </section>
    );
}

/* ------------------------------------------------------------------ */
/*                              Page                                   */
/* ------------------------------------------------------------------ */


export default function ProfilePage() {
    const { setIsCartOpen } = useCart();
    const { setLocationOpen } = useApp();
    const { data: session, status } = useSession();
    const nameArr = session?.user.name?.trim().toUpperCase().split(' ');

    const [openRow, setOpenRow] = useState<row>('');


    return (
        <div className="w-full h-auto flex items-center justify-center gap-3 flex-wrap pt-5 pb-15 md:py-6">
            <div className="w-full max-w-7xl space-y-4 md:space-y-6 px-2 md:px-6">
                {/* Profile header */}
                <section className="flex items-center justify-between gap-6 rounded-xl  p-4 sm:shadow-md overflow-hidden relative">
                    {/* User Info */}
                    <div className="grid grid-cols-[80px_1fr] gap-4 z-30">
                        {/* Profile Image */}
                        <div className="h-20 w-20 rounded-full bg-linear-to-br from-blue-300 to-indigo-400 flex items-center justify-center border-2 border-white shadow-lg ring-2 ring-blue-100">
                            <span className="text-3xl font-semibold tracking-wider text-white">
                                {nameArr && (nameArr[0][0] + (nameArr.length > 1 ? nameArr[nameArr.length - 1][0] : ''))}
                            </span>
                        </div>
                        {/* Details */}
                        <div className="truncate">
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Hi, {nameArr && (nameArr[0][0].toUpperCase()) + (nameArr[0].slice(1).toLowerCase())}👋
                            </h1>

                            <p className="mt-1 text-sm text-gray-800 truncate">
                                {session?.user.email}
                            </p>

                            <p className="text-sm text-gray-800">
                                {/* {user.phone} */}
                            </p>
                        </div>

                        <div className="w-75 md:col-start-2 flex gap-3 ">
                            <button
                                type="button"
                                className="flex gap-1 rounded-md border border-green-600 px-5 py-2 text-sm font-medium text-green-700 transition bg-card hover:bg-gray-50"
                            >
                                <PenLine size={15} /> Edit Profile
                            </button>

                            {
                                status === "loading" ?
                                    <div className=" w-35 bg-card animate-pulse rounded-md" />
                                    :
                                    session?.user.role === 'ADMIN' ?
                                        <Link
                                            href={'/admin'}
                                            className="rounded-md border px-5 py-2 text-sm font-medium text-gray-700 transition bg-card hover:bg-gray-50"
                                        >
                                            Admin Dashboard
                                        </Link>
                                        :
                                        session?.user.role === 'STORE_MANAGER' ?
                                            <Link
                                                href={'/seller'}
                                                className="rounded-md border px-5 py-2 text-sm font-medium text-gray-700 transition bg-card hover:bg-gray-50"
                                            >
                                                Seller Dashboard
                                            </Link>
                                            :
                                            <button
                                                type="button"
                                                className="rounded-md border px-5 py-2 text-sm font-medium text-gray-700 transition bg-card hover:bg-gray-50"
                                            >
                                                Help Center
                                            </button>

                            }
                        </div>
                    </div>

                    {/* Gradient color */}
                    <div className="hidden sm:block absolute z-20 left-0 h-full w-full md:w-13/14 bg-linear-to-r from-green-100 via-emerald-100  dark:from-green-600 dark:via-green-600 rounded-lg"></div>

                    {/* Banner Image */}
                    <div className="hidden sm:block absolute z-10 right-0 xl:block h-full w-200 overflow-hidden rounded-lg">
                        <Image
                            src={profile_page_banner || ""}
                            alt="FreshNext groceries"
                            className="h-full w-full object-cover"
                        />
                    </div>
                </section>

                Quick links
                <section className="w-full">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {quickLinks.map((link) => (
                            <QuickLinkCard
                                key={link.key}
                                link={link}
                                onClick={
                                    link.key === "cart"
                                        ? () => setIsCartOpen(true)
                                        : link.key === "addresses"
                                            ? () => setLocationOpen(true)
                                            : undefined
                                }
                            />
                        ))}
                    </div>
                </section>


                <ProductSection
                    title="Recently Viewed"
                    href="/category/collection/breakfast"
                    products={products}
                    onQuantityChange={() => { }}
                />

                <ProductSection
                    title="Suggestions for You"
                    href="/category/collection/breakfast"
                    products={products}
                    onQuantityChange={() => { }}
                />




                {/* Account settings */}
                <LinkSection rows={accountLinks} openRow={openRow} setOpenRow={(row) => setOpenRow(row)} />

                {/* Support & legal */}
                <section className="w-full overflow-hidden rounded-2xl border border-gray-100 bg-card">
                    <LinkSection rows={supportLinks} openRow={openRow} setOpenRow={(row) => setOpenRow(row)} />

                    {/* Logout */}
                    <div className="p-3 sm:p-4">
                        <button
                            type="button"
                            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-red-100 dark:border-red-700/10 bg-white dark:bg-red-800/10 text-sm font-semibold text-red-500 transition-all hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-800/20 cursor-pointer"
                        >
                            <LogOut className="h-5 w-5" strokeWidth={2} />
                            Logout
                        </button>
                    </div>
                </section>

                {/* Mobile gradient */}
                <div className="sm:hidden absolute z-20 left-0 top-0  h-1/3 w-full bg-linear-to-b from-green-50 via-green-50 dark:from-green-800/20 dark:via-green-800/10 "></div>
            </div>
        </div>
    );
}


/// End     


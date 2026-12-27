'use client'
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";

export default function EmptyCart() {
    const { setIsCartOpen } = useCart();

    return (
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">

            {/* SVG Illustration */}
            <div className="relative mb-6 flex h-52 w-52 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/30">

                <svg
                    viewBox="0 0 220 180"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-40 w-44"
                >
                    {/* Ground shadow */}
                    <ellipse cx="110" cy="157" rx="65" ry="8" fill="#D1FAE5" />

                    {/* Cart handle */}
                    <path
                        d="M43 35H55L70 112C71 118 76 122 82 122H155"
                        stroke="#64748B"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {/* Cart basket */}
                    <path
                        d="M66 52H180L165 105C164 110 160 113 155 113H78L66 52Z"
                        fill="#A7F3D0"
                        stroke="#059669"
                        strokeWidth="4"
                        strokeLinejoin="round"
                    />

                    {/* Basket lines */}
                    <path d="M104 56L108 107M141 56L135 107" stroke="#34D399" strokeWidth="3" strokeLinecap="round" />
                    <path d="M74 77H173" stroke="#34D399" strokeWidth="3" strokeLinecap="round" />

                    {/* Wheels */}
                    <circle cx="88" cy="133" r="8" fill="#059669" />
                    <circle cx="153" cy="133" r="8" fill="#059669" />
                    <circle cx="88" cy="133" r="3" fill="white" />
                    <circle cx="153" cy="133" r="3" fill="white" />

                    {/* Floating plus decoration */}
                    <path d="M177 25V43M168 34H186" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />

                    {/* Small decorative circles */}
                    <circle cx="35" cy="83" r="4" fill="#FBBF24" />
                    <circle cx="193" cy="79" r="5" fill="#6EE7B7" />
                    <circle cx="53" cy="18" r="3" fill="#34D399" />
                </svg>

                {/* Shopping icon badge */}
                <div className="absolute -right-1 bottom-5 flex h-12 w-12 items-center justify-center rounded-full border-4 border-background bg-emerald-500 text-white shadow-md">
                    <ShoppingBag className="h-5 w-5" />
                </div>
            </div>

            <h2 className="text-xl font-bold tracking-tight">
                Your cart is empty!
            </h2>

            <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
                Looks like you haven't added anything to your cart yet.
                Let's find something fresh for you!
            </p>

            <Button onClick={() => setIsCartOpen(false)} className="mt-6 rounded-full bg-emerald-600 px-7 hover:bg-emerald-700 cursor-pointer">
                    Start Shopping
            </Button>
        </div>
    );
}
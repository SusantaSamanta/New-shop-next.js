
"use client";

import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

export type Product = {
    id: string;
    name: string;
    image: string;
    price: number;
    originalPrice: number;
    unit: string;
};

type ProductCardProps = {
    width: 'auto' | 'fixed'
    product: Product;
};

export default function ProductCard({
    width,
    product,
}: ProductCardProps) {
    const [quantity, setQuantity] = useState(0);
    const { cartItems, increaseQuantity, decreaseQuantity } = useCart();

    useEffect(() => {
        const a = cartItems.find(item => item.id === product.id)
        setQuantity(a?.quantity || 0)
    }, [cartItems])


    const discount =
        product.originalPrice > product.price
            ? Math.round(
                ((product.originalPrice - product.price) /
                    product.originalPrice) *
                100
            )
            : 0;

    const updateQuantity = (newQuantity: number) => {
        setQuantity(newQuantity);
        // onQuantityChange?.(product, newQuantity);
    };


    return (
        <Link href={`/product/${product.id}`}>
            <div
                className={`${width === 'fixed' ? 'min-w-40 max-w-40 md:min-w-50 md:max-w-50' : ""} overflow-hidden rounded-lg border border-gray-100 bg-card shadow-sm transition-shadow hover:shadow-md `}
            >
                {/* Product Image */}
                <div
                    className={`relative overflow-hidden`} // px-4
                >
                    {/* Discount Ribbon */}
                    {discount > 0 && (
                        <div
                            className="absolute left-3 top-0 z-10 flex flex-col items-center bg-blue-500 px-2 py-1 text-center text-xs font-bold leading-tight text-white"
                            style={{
                                clipPath:
                                    "polygon(0 0, 100% 0, 100% 100%, 50% 85%, 0 100%)",
                            }}
                        >
                            <span>{discount}%</span>
                            <span>OFF</span>
                        </div>
                    )}

                    <div className="aspect-square flex items-start justify-center">
                        {/* Product Image */}
                        <img
                            src={product.image}
                            alt={product.name}
                            className="aspect-square object-contain transition-transform duration-300"
                        />
                    </div>
                </div>

                {/* Product Details */}
                <div className={`space-y-1 p-2 ${width === 'fixed' ? 'md:p-4' : 'md:p-2'}`}>

                    {/* Product Name */}
                    <h3
                        className={`font-medium leading-snug text-gray-900 line-clamp-2 min-h-10 text-sm`}
                        title={product.name}
                    >
                        {product.name}
                    </h3>

                    {/* Product Weight */}
                    <p className="text-sm text-gray-500">
                        {product.unit}
                    </p>

                    {/* Price and Quantity */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                        {/* Price */}
                        <div className="min-w-0">
                            <p className="text-md font-bold text-gray-900">
                                ₹{product.price}
                            </p>

                            {product.originalPrice > product.price && (
                                <p className="text-xs text-gray-400 line-through">
                                    ₹{product.originalPrice}
                                </p>
                            )}
                        </div>

                        {/* ADD Button */}
                        {quantity === 0 ? (
                            <button
                                type="button"
                                onClick={(e) => {
                                    increaseQuantity(product)
                                    e.preventDefault();
                                    e.stopPropagation();
                                }}
                                className="h-10 min-w-14 sm:min-w-20 rounded-lg border border-green-700 bg-green-50 dark:bg-green-500/10 px-4 text-sm font-bold text-green-800 dark:text-green-100 transition hover:bg-green-100 cursor-pointer"
                            >
                                ADD
                            </button>
                        ) : (
                            /* Quantity Selector */
                            <div
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                }}
                                className="flex h-10 min-w-18 sm:min-w-20 gap-1 items-center justify-between rounded-lg bg-green-700 px-2 text-white"
                            >
                                <button
                                    type="button"
                                    onClick={() => decreaseQuantity(product.id)}
                                    aria-label="Decrease quantity"
                                    className="flex h-6 w-6 rounded-full items-center justify-center hover:bg-green-800/80 cursor-pointer"
                                >
                                    <Minus size={15} strokeWidth={2.5} />
                                </button>

                                <span className="text-sm font-bold">
                                    {quantity}
                                </span>

                                <button
                                    type="button"
                                    onClick={() => increaseQuantity(product)}
                                    aria-label="Increase quantity"
                                    className="flex h-6 w-6 rounded-full items-center justify-center hover:bg-green-800/80 cursor-pointer"
                                >
                                    <Plus size={15} strokeWidth={2.5} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
}

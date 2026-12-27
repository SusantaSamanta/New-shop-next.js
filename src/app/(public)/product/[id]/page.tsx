"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ShoppingCart,
    Minus,
    Plus,
    Clock3,
    ShieldCheck,
    Truck,
    ArrowLeft,
    CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useRouter } from "next/navigation";

const product = {
    id: "1",
    name: "Fresh Organic Red Apples",
    category: "Fruits & Vegetables",
    image: "/products/apple.png",
    price: 149,
    mrp: 199,
    unit: "1 kg",
    rating: 4.8,
    reviews: 124,
    stock: 25,
    deliveryTime: "10–20 minutes",
    description:
        "Enjoy fresh, juicy and naturally sweet red apples. Carefully selected for quality and freshness, perfect for everyday snacking, juices and desserts.",
    highlights: [
        "Freshly selected apples",
        "Naturally sweet and juicy",
        "Rich in dietary fibre",
        "Perfect for daily consumption",
    ],
};

export default function ProductDetailsPage() {
    const router = useRouter();
    const [quantity, setQuantity] = useState(1);
    const [cartQuantity, setCartQuantity] = useState(0);

    const discount = Math.round(
        ((product.mrp - product.price) / product.mrp) * 100
    );

    const addToCart = () => {
        setCartQuantity((prev) => prev + quantity);
    };

    return (
        <div className="min-h-screen bg-background">
            <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 lg:px-8">

                {/* Breadcrumb */}
                {/* <div className="hidden mb-6 flex items-center gap-2 text-sm text-muted-foreground">
                    <Link href="/" className="hover:text-primary">
                        Home
                    </Link>
                    <span>/</span>
                    <Link href="/products" className="hover:text-primary">
                        Products
                    </Link>
                    <span>/</span>
                    <span className="text-foreground">{product.name}</span>
                </div> */}

                {/* Back button */}
                <div
                    onClick={() => router.back()}
                    className="mb-5 inline-flex items-center gap-2 text-sm font-medium hover:text-primary"
                >
                    <ArrowLeft size={16} className="mt-0.5" />
                    Back to products
                </div>

                <div className="grid grid-cols-1 gap-8 sm:grid-cols-[1fr_2fr] lg:gap-12">

                    {/* Product Image */}
                    <div className="space-y-4">
                        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg sm:rounded-2xl border bg-muted/30">
                            <Badge className="absolute left-5 top-5 z-10 bg-emerald-600 hover:bg-emerald-600">
                                {discount}% OFF
                            </Badge>

                            <img
                                src={'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=450/da/cms-assets/cms/product/2c831b23-8210-4f88-b640-8be421354367.png'}
                                alt={product.name}
                                // fill
                                // priority
                                className="object-contain p-"
                            // sizes="(max-width: 824px) 100vw, 5vw"
                            />
                        </div>
                    </div>

                    {/* Product Information */}
                    <div className="flex flex-col">
                        <p className="mb-2 text-sm font-medium text-emerald-600">
                            {product.category}
                        </p>

                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            {product.name}
                        </h1>

                        <p className="mt-2 text-sm text-muted-foreground">
                            {product.unit}
                        </p>

                        {/* Rating */}
                        <div className="mt-4 flex items-center gap-2">
                            <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                                ★ {product.rating}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                                {product.reviews} reviews
                            </span>
                        </div>

                        <Separator className="my-5" />

                        {/* Price */}
                        <div className="flex items-center gap-3">
                            <span className="text-3xl font-bold">
                                ₹{product.price}
                            </span>

                            <span className="text-lg text-muted-foreground line-through">
                                ₹{product.mrp}
                            </span>

                            <Badge variant="secondary" className="text-emerald-600">
                                Save ₹{product.mrp - product.price}
                            </Badge>
                        </div>

                        <p className="mt-2 text-xs text-muted-foreground">
                            Inclusive of all taxes
                        </p>

                        {/* Stock */}
                        <div className="mt-5 flex items-center gap-2 text-sm">
                            {product.stock > 0 ? (
                                <>
                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                    <span className="font-medium text-green-600">
                                        In Stock
                                    </span>
                                    <span className="text-muted-foreground">
                                        ({product.stock} available)
                                    </span>
                                </>
                            ) : (
                                <span className="font-medium text-red-600">
                                    Out of Stock
                                </span>
                            )}
                        </div>

                        {/* Delivery */}
                        <div className="mt-5 rounded-xl border bg-muted/30 p-4">
                            <div className="flex items-center gap-3">
                                <Truck className="h-5 w-5 text-emerald-600" />
                                <div>
                                    <p className="text-sm font-semibold">
                                        Delivery in {product.deliveryTime}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Delivery availability depends on your location.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Quantity and Cart */}
                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <div className="flex h-12 items-center rounded-lg border">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    disabled={quantity <= 1}
                                    onClick={() =>
                                        setQuantity((prev) => Math.max(1, prev - 1))
                                    }
                                >
                                    <Minus size={16} />
                                </Button>

                                <span className="w-10 text-center font-semibold">
                                    {quantity}
                                </span>

                                <Button
                                    variant="ghost"
                                    size="icon"
                                    disabled={quantity >= product.stock}
                                    onClick={() =>
                                        setQuantity((prev) =>
                                            Math.min(product.stock, prev + 1)
                                        )
                                    }
                                >
                                    <Plus size={16} />
                                </Button>
                            </div>

                            <Button
                                className="h-12 flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
                                disabled={product.stock <= 0}
                                onClick={addToCart}
                            >
                                <ShoppingCart className="mr-2 h-5 w-5" />
                                Add to Cart · ₹{product.price * quantity}
                            </Button>
                        </div>

                        {cartQuantity > 0 && (
                            <p className="mt-3 text-sm font-medium text-emerald-600">
                                {cartQuantity} item(s) added to cart.
                            </p>
                        )}

                        <Separator className="my-6" />

                        {/* Benefits */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-2 text-sm">
                                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                                Quality Products
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <Clock3 className="h-5 w-5 text-emerald-600" />
                                Fast Delivery
                            </div>
                        </div>
                    </div>
                </div>

                {/* Product Description */}
                <div className="mt-12 space-y-5">
                    <Separator />

                    <h2 className="text-xl font-bold">
                        Product Description
                    </h2>

                    <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                        {product.description}
                    </p>

                    <h3 className="text-base font-semibold">
                        Product Highlights
                    </h3>

                    <ul className="grid gap-3 sm:grid-cols-2">
                        {product.highlights.map((highlight) => (
                            <li
                                key={highlight}
                                className="flex items-center gap-2 text-sm text-muted-foreground"
                            >
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                {highlight}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
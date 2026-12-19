"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";


import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
    useCarousel,
} from "@/components/ui/carousel";
import ProductCard, { Product } from "./ProductCard";

type ProductSectionProps = {
    title: string;
    href: string;
    products: Product[];
    onQuantityChange?: (product: Product, quantity: number) => void;
};

const ProductSection = ({
    title,
    href,
    products,
    onQuantityChange,
}: ProductSectionProps) => {
    if (!products || products.length === 0) return null;


    return (
        <section className="mx-auto select-none lg:px-2">
            {/* Section Header */}
            <div className="mb-2 flex items-center justify-between">
                <h2 className="text-lg sm:text-2xl font-bold text-gray-700 dark:text-white">
                    {title}
                </h2>

                <Link
                    href={href}
                    className="flex shrink-0 items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                    See All
                    <ChevronRight className="h-4 w-4 transition-transform" />
                </Link>
            </div>

            {/* Product Carousel */}
            <Carousel
                opts={{
                    align: "start",
                    dragFree: false,
                    loop: false,
                }}
                className="w-full"
            >

                <ProductCarouselContent
                    products={products}
                    onQuantityChange={onQuantityChange}
                />

            </Carousel>
        </section>
    );
};

export default ProductSection;


function ProductCarouselContent({
    products,
    onQuantityChange,
}: {
    products: Product[];
    onQuantityChange?: (product: Product, quantity: number) => void;
}) {
    const {
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext,
    } = useCarousel();

    const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
        if (!event.shiftKey) return;

        event.preventDefault();

        if (event.deltaY > 0 && canScrollNext) {
            scrollNext();
        } else if (event.deltaY < 0 && canScrollPrev) {
            scrollPrev();
        }
    };

    return (
        <>
            <div onWheel={handleWheel}>
                <CarouselContent className="-ml-2 gap-4 px-2 py-2">
                    {products.map((product) => (
                        <CarouselItem
                            key={product.id}
                            className="pl-0 basis-auto"
                        >
                            <ProductCard
                                width="fixed"
                                product={product}
                                onQuantityChange={onQuantityChange}
                            />
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </div>

            {canScrollPrev && (
                <CarouselPrevious className="w-10 h-10 -left-4 hidden lg:flex shadow-black/40 shadow-lg" />
            )}
            <CarouselNext className="w-10 h-10 -right-4 hidden lg:flex shadow-black/40 shadow-lg" />
        </>
    );
}




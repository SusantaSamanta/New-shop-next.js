"use client";

import Image from "next/image";
import Link from "next/link";

import { categories } from "../../../../assets/category icons/category images";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  useCarousel,
} from "@/components/ui/carousel";
import { ChevronRight } from "lucide-react";

const ShopByCategory = () => {
  return (
    <section className="mx-auto lg:px-2 select-none">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg sm:text-2xl font-bold text-gray-700 dark:text-white">Shop by Category</h2>

        <Link
          href="/category"
          className="text-sm flex shrink-0 items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
        >
          See All <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <Carousel
        opts={{
          align: "start",
          dragFree: false,
          // loop: true,
        }}
        className="w-full"
      >
        <CategoryCarouselContent />
      </Carousel>
    </section>
  );
};

export default ShopByCategory;




function CategoryCarouselContent() {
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
        <CarouselContent className="-ml-2 gap-2 sm:gap-3 px-3 py-1">
          {categories.map((category, index) => (
            <CarouselItem
              key={index}
              className="pl-0 basis-1/4 sm:basis-1/6 md:basis-1/8 lg:basis-1/10 xl:basis-1/12"
            >
              <Link
                key={category.value}
                href={`/category/${category.value}`}
                className="flex flex-col items-center rounded-xl border p-1 shadow-sm bg-card"
              >
                <div className="relative h-12 w-12 md:h-15  md:w-15">
                  <Image
                    src={category.icon}
                    alt={category.label}
                    className="object-contain"
                  />
                </div>

                <p className=" text-center text-xs  font-medium">
                  {category.label.length <= 10 ? category.label : category.label.slice(0, 10) + ".."}
                </p>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
      </div>

      {canScrollPrev && (
        <CarouselPrevious className="h-8 w-8 -left-6 hidden lg:flex shadow-black/20 shadow-sm" />
      )}

      <CarouselNext className="h-8 w-8 -right-6 hidden lg:flex shadow-black/20 shadow-sm" />
    </>
  );
}



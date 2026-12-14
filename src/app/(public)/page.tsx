"use client"
import Image from "next/image";
import { categoryImages } from "../../../assets/category icons/category images";
import { useEffect, useRef } from "react";
import { useApp } from "@/context/AppContext";
import BannerSlider from "../_components/home/BannerSlider";
import ShopByCategory from "../_components/home/ShopByCategory";
import ProductCard, { Product } from "../_components/product/ProductCard";
import ProductSection from "../_components/product/ProductSection";




export default function Home() {

  const lastScroll = useRef(0);
  const { isScrollDown, setIsScrollDown } = useApp();

  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;

      if (current > lastScroll.current + 15) {
        console.log("first")
        setIsScrollDown(true);
      } else if (current < lastScroll.current) {
        setIsScrollDown(false);
      }
      lastScroll.current = current;
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);


  const products = [
    {
      id: "1",
      name: "Kab's Jackpot Fiery and Crunchy Crisps",
      image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=450/da/cms-assets/cms/product/2c831b23-8210-4f88-b640-8be421354367.png",
      price: 49,
      originalPrice: 65,
      unit: "80 g",
    },
    {
      id: "2",
      name: "Red Rock Deli ther re ehe ",
      image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/da/cms-assets/cms/product/e7023096-622d-4e2e-9c2c-a7689262c36f.png",
      price: 48,
      originalPrice: 60,
      unit: "53 g",
    },
    {
      id: "3",
      name: "Red Rock Deli",
      image: "https://img.lb.wbmdstatic.com/vim/live/webmd/consumer_assets/site_images/articles/health_tools/healing_foods_slideshow/1800ss_getty_rf_apples.jpg?resize=750px:*&output-quality=75",
      price: 48,
      originalPrice: 60,
      unit: "53 g",
    },
    {
      id: "4",
      name: "Red Rock Deli",
      image: "https://images.pexels.com/photos/28710026/pexels-photo-28710026.jpeg?cs=srgb&dl=pexels-joolsmagools-28710026.jpg&fm=jpg",
      price: 48,
      originalPrice: 60,
      unit: "53 g",
    },
    {
      id: "5",
      name: "Red Rock Deli",
      image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/da/cms-assets/cms/product/rc-upload-1781523242743-342.png",
      price: 48,
      originalPrice: 60,
      unit: "53 g",
    },
    {
      id: "6",
      name: "Red Rock Deli",
      image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=450/da/cms-assets/cms/product/2c831b23-8210-4f88-b640-8be421354367.png",
      price: 48,
      originalPrice: 60,
      unit: "53 g",
    },
    {
      id: "7  ",
      name: "Red Rock Deli",
      image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=450/da/cms-assets/cms/product/2c831b23-8210-4f88-b640-8be421354367.png",
      price: 48,
      originalPrice: 60,
      unit: "53 g",
    },
    {
      id: "8",
      name: "Red Rock Deli",
      image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=450/da/cms-assets/cms/product/2c831b23-8210-4f88-b640-8be421354367.png",
      price: 48,
      originalPrice: 60,
      unit: "53 g",
    },
    {
      id: "9",
      name: "Red Rock Deli",
      image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=450/da/cms-assets/cms/product/2c831b23-8210-4f88-b640-8be421354367.png",
      price: 48,
      originalPrice: 60,
      unit: "53 g",
    },
    {
      id: "11",
      name: "Red Rock Deli",
      image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/da/cms-assets/cms/product/rc-upload-1781523242743-342.png",
      price: 48,
      originalPrice: 60,
      unit: "53 g",
    },
    {
      id: "12",
      name: "Red Rock Deli",
      image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=450/da/cms-assets/cms/product/2c831b23-8210-4f88-b640-8be421354367.png",
      price: 48,
      originalPrice: 60,
      unit: "53 g",
    },
    {
      id: "13",
      name: "Red Rock Deli",
      image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=450/da/cms-assets/cms/product/2c831b23-8210-4f88-b640-8be421354367.png",
      price: 48,
      originalPrice: 60,
      unit: "53 g",
    },
  ];

  const handleQuantityChange = () => {
    // console.log(product.id, quantity);

    // Connect your global cart logic here.
  };

  return (
    <div className="w-full h-auto flex items-center justify-center gap-3 flex-wrap pt-5 pb-15 md:py-6"> {/*  py-15 md:pt-20 md:pb-0 */}
      <div className="w-full max-w-7xl space-y-4 md:space-y-8 px-2 md:px-6">
        <section className="w-full flex justify-center rounded-2xl overflow-hidden">
          <BannerSlider />
        </section>
        <section className="lg:px-">
          <ShopByCategory />
        </section>


        <ProductSection
          title="Breakfast & Dairy"
          href="/category/breakfast"
          products={products}
          onQuantityChange={handleQuantityChange}
        />

        <ProductSection
          title="Fresh Fruits"
          href="/category/fruits"
          products={products}
          onQuantityChange={handleQuantityChange}
        />







      </div>

    </div>
  );
}

'use client'
import Header from "@/app/_components/Header";
import MobileBottomNav from "@/app/_components/MobileBottomNav";
import Footer from "../_components/Footer";
import { usePathname } from "next/navigation";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const pathname = usePathname();

  const notShowFooter = pathname.includes('/category')


  return (
    <div className="">
      {/* <Header /> */}

      <main>
        <Header />
        {children}
      </main>

      {!notShowFooter && <Footer />}

      <MobileBottomNav />
    </div>
  );
}
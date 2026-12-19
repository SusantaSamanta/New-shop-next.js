'use client';

import { useSession } from "next-auth/react";
import Loader from "../_components/common/Loader";
import { redirect } from "next/navigation";
import MobileBottomNav from "../_components/MobileBottomNav";
import Header from "../_components/Header";
import Footer from "../_components/Footer";

const layout = ({ children }: { children: React.ReactNode }) => {

    const { data: session, status } = useSession();
    if (status === "loading") {
        return (
            <Loader />
        );
    }

    if (!session) {
        redirect("/sign-in");
    }

    return (
        <div className="">
            {/* <Header /> */}

            <main className="">
                <Header />
                {children}
            </main>

            <Footer />
            <MobileBottomNav />
        </div>
    )
}

export default layout
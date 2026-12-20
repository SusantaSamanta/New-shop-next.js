
import Link from "next/link";
import Image from "next/image";
import {
    ShoppingBasket,
    Mail,
    Phone,
} from "lucide-react";
import {
    FaFacebookF,
    FaInstagram,
    FaXTwitter,
    FaYoutube,
} from "react-icons/fa6";

import favIcon from '../../../assets/App logo4.png'

const footerLinks = {
    shop: [
        { name: "Home", href: "/" },
        { name: "All Products", href: "/products" },
        { name: "Categories", href: "/category" },
        { name: "Offers & Deals", href: "/offers" },
    ],
    account: [
        { name: "My Account", href: "/profile" },
        { name: "My Orders", href: "/profile/orders" },
        { name: "My Cart", href: "/cart" },
        { name: "Wishlist", href: "/wishlist" },
    ],
    support: [
        { name: "Help Center", href: "/help" },
        { name: "Contact Us", href: "/contact" },
        { name: "Privacy Policy", href: "/privacy-policy" },
        { name: "Terms & Conditions", href: "/terms" },
    ],
};

export default function Footer() {
    return (
        <footer className="mt-10 border-t bg-background">
            <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">

                {/* Main Footer */}
                <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

                    {/* Brand */}
                    <div className="space-y-4">
                        <Link href="/" className="inline-flex items-center gap-2">
                            <div className="flex h-10 items-center justify-center rounded-xl ">
                                <Image src={favIcon} alt="NextShop logo" className="w-40" />
                            </div>
                            {/* <span className="text-2xl font-bold tracking-tight">
                                Next<span className="text-emerald-600">Shop</span>
                            </span> */}
                        </Link>

                        <p className="max-w-xs text-sm leading-6 text-muted-foreground">
                            Your everyday grocery shopping destination.
                            Fresh products, great prices, and convenient
                            delivery right to your doorstep.
                        </p>

                        <div className="flex items-center gap-3">
                            <Link
                                href="https://facebook.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Facebook"
                                className="rounded-full border p-2 text-muted-foreground transition hover:border-emerald-600 hover:text-emerald-600"
                            >
                                <FaFacebookF size={16} />
                            </Link>

                            <Link
                                href="https://instagram.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram"
                                className="rounded-full border p-2 text-muted-foreground transition hover:border-emerald-600 hover:text-emerald-600"
                            >
                                <FaInstagram size={16} />
                            </Link>

                            <Link
                                href="https://x.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="X"
                                className="rounded-full border p-2 text-muted-foreground transition hover:border-emerald-600 hover:text-emerald-600"
                            >
                                <FaXTwitter size={16} />
                            </Link>

                            <Link
                                href="https://youtube.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="YouTube"
                                className="rounded-full border p-2 text-muted-foreground transition hover:border-emerald-600 hover:text-emerald-600"
                            >
                                <FaYoutube size={16} />
                            </Link>
                        </div>
                    </div>

                    {/* Shop Links */}
                    <div>
                        <h4 className="mb-4 text-sm font-semibold">
                            Shop
                        </h4>
                        <ul className="space-y-3">
                            {footerLinks.shop.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-muted-foreground transition hover:text-emerald-600"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Account Links */}
                    <div>
                        <h4 className="mb-4 text-sm font-semibold">
                            My Account
                        </h4>
                        <ul className="space-y-3">
                            {footerLinks.account.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-muted-foreground transition hover:text-emerald-600"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="mb-4 text-sm font-semibold">
                            Customer Support
                        </h4>
                        <ul className="space-y-3">
                            {footerLinks.support.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-muted-foreground transition hover:text-emerald-600"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        <div className="mt-5 space-y-3">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Mail className="h-4 w-4 text-emerald-600" />
                                <span>support@nextshop.com</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Phone className="h-4 w-4 text-emerald-600" />
                                <span>Customer Support</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Footer */}
                <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t pt-6 text-center sm:flex-row">
                    <p className="text-xs text-muted-foreground">
                        © {new Date().getFullYear()} NextShop. All rights reserved.
                    </p>

                    <p className="text-xs text-muted-foreground">
                        Made with ❤️ for your everyday shopping.
                    </p>
                </div>
            </div>
        </footer>
    );
}

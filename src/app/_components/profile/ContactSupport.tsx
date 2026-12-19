
import { Mail, Phone, Clock, Headphones } from "lucide-react";

export default function ContactSupport() {
    return (
        <div className="w-full max-w-2xl space-y-6 p-5">
            <div className="space-y-2">
                <h3 className="text-base font-semibold text-gray-900">
                    Contact Support
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Need help with your NextShop experience? Our support team
                    is here to assist you with orders, payments, deliveries,
                    and account-related queries.
                </p>
            </div>

            <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-lg border p-4">
                    <Mail className="mt-0.5 h-5 w-5 text-emerald-600" />
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-900">
                            Email Support
                        </p>
                        <a
                            href="mailto:support@freshnext.com"
                            className="text-sm text-emerald-600 hover:underline"
                        >
                            susantasamanta0708@gmail.com
                        </a>
                        <p className="text-xs text-gray-500">
                            Send us your questions or concerns anytime.
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg border p-4">
                    <Phone className="mt-0.5 h-5 w-5 text-emerald-600" />
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-900">
                            Phone Support
                        </p>
                        <a
                            href="tel:+919547591869"
                            className="text-sm text-emerald-600 hover:underline"
                        >
                            +91 95475 91869
                        </a>
                        <p className="text-xs text-gray-500">
                            Call us for assistance with urgent issues.
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg border p-4">
                    <Clock className="mt-0.5 h-5 w-5 text-emerald-600" />
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-900">
                            Support Hours
                        </p>
                        <p className="text-sm text-gray-700">
                            Monday – Saturday
                        </p>
                        <p className="text-xs text-gray-500">
                            9:00 AM – 6:00 PM
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg bg-emerald-50 p-4 dark:bg-emerald-950/30">
                <Headphones className="mt-0.5 h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                <div>
                    <p className="text-sm font-medium text-emerald-900 dark:text-emerald-300">
                        We're here to help!
                    </p>
                    <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-400">
                        Please include your order ID when contacting us about
                        an order so we can assist you faster.
                    </p>
                </div>
            </div>
        </div>
    );
}

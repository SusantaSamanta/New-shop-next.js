
export default function TermsAndConditions() {
    const terms = [
        {
            title: "1. Account Registration",
            items: [
                "You must provide accurate and complete information when creating an account.",
                "You are responsible for maintaining the confidentiality of your account credentials.",
                "You must notify us if you suspect unauthorized access to your account.",
            ],
        },
        {
            title: "2. Orders & Product Availability",
            items: [
                "All orders are subject to product availability and delivery area coverage.",
                "We reserve the right to cancel an order if a product is unavailable or an issue occurs during order processing.",
                "Product images are for illustration purposes and actual packaging may vary.",
            ],
        },
        {
            title: "3. Pricing & Offers",
            items: [
                "Product prices and applicable charges are displayed during checkout.",
                "Prices, discounts, and promotional offers may change without prior notice.",
                "Offers may be subject to eligibility requirements and specific terms.",
            ],
        },
        {
            title: "4. Payments",
            items: [
                "You agree to pay the total amount displayed at checkout.",
                "Payment methods are subject to availability.",
                "We are not responsible for payment failures caused by banks or third-party payment providers.",
            ],
        },
        {
            title: "5. Delivery",
            items: [
                "Delivery availability depends on your location and the serviceability of your area.",
                "Estimated delivery times are indicative and may change due to operational conditions.",
                "Please ensure that your delivery address and contact information are correct.",
            ],
        },
        {
            title: "6. Cancellations, Returns & Refunds",
            items: [
                "Order cancellation is subject to the order status and applicable cancellation policy.",
                "Returns and replacements are subject to product eligibility and our applicable policies.",
                "Approved refunds will be processed according to the applicable refund policy and payment provider timelines.",
            ],
        },
        {
            title: "7. User Responsibilities",
            items: [
                "You agree not to misuse the platform or engage in fraudulent activities.",
                "You must not attempt unauthorized access to our systems or services.",
                "Violation of these terms may result in account restrictions or suspension.",
            ],
        },
        {
            title: "8. Changes to Terms",
            items: [
                "We may update these Terms & Conditions from time to time.",
                "Updated terms will be published on this platform with a revised effective date.",
                "Continued use of the platform after updates means you agree to the revised terms, where permitted by applicable law.",
            ],
        },
    ];

    return (
        <div className="w-full max-w-2xl space-y-6 p-5">
            <div className="space-y-2">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    Terms & Conditions
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Welcome to FreshNext. By accessing or using our platform,
                    you agree to comply with the following Terms & Conditions.
                    Please read them carefully before placing an order.
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                    Last updated: December 19, 2026
                </p>
            </div>

            <div className="space-y-5">
                {terms.map((section) => (
                    <div key={section.title} className="space-y-2">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                            {section.title}
                        </h4>

                        <ul className="list-disc space-y-2 pl-5 text-sm text-gray-600 dark:text-gray-400">
                            {section.items.map((item, index) => (
                                <li key={index}>{item}</li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <div className="rounded-lg border bg-gray-50 p-4 dark:bg-gray-900">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Contact Us
                </h4>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    If you have any questions about these Terms & Conditions,
                    please contact our support team.
                </p>
            </div>
        </div>
    );
}

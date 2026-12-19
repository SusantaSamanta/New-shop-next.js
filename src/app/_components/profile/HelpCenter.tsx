
export default function HelpCenter() {
    const helpSections = [
        {
            title: "Orders & Tracking",
            items: [
                "View your order history and check current order status from the Orders section.",
                "Track your delivery and stay updated on order progress.",
                "Contact support if your order is delayed or you receive an incorrect item.",
            ],
        },
        {
            title: "Payments & Refunds",
            items: [
                "Check available payment methods during checkout.",
                "If a payment fails, verify your payment details and try again.",
                "Eligible refunds are processed according to the applicable refund policy.",
            ],
        },
        {
            title: "Delivery & Addresses",
            items: [
                "Add, edit, or delete saved delivery addresses from your profile.",
                "Make sure your address and contact details are correct before placing an order.",
                "Product availability and delivery options depend on your location.",
            ],
        },
        {
            title: "Returns & Cancellations",
            items: [
                "Check the order details to see whether cancellation is available.",
                "Return or replacement eligibility depends on the product and applicable policy.",
                "Contact support for assistance with damaged, missing, or incorrect items.",
            ],
        },
        {
            title: "Account & Security",
            items: [
                "Update your personal information from Profile Settings.",
                "Change your password regularly to keep your account secure.",
                "Keep your registered email address and phone number up to date.",
            ],
        },
    ];

    return (
        <div className="w-full max-w-2xl space-y-6 p-5">
            <div className="space-y-2">
                <h3 className="text-base font-semibold text-gray-900">
                    Help Center
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Need help with NextShop? Find answers to common questions
                    about orders, payments, delivery, returns, and your account.
                </p>
            </div>

            <div className="space-y-5">
                {helpSections.map((section) => (
                    <div key={section.title} className="space-y-2">
                        <h4 className="text-sm font-semibold text-gray-900">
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

            <div className="rounded-lg border bg-gray-50 p-4">
                <h4 className="text-sm font-semibold text-gray-900">
                    Still need help?
                </h4>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    If you cannot find the answer you are looking for, contact
                    our support team and we will be happy to assist you.
                </p>
            </div>
        </div>
    );
}


export default function PrivacyPolicy() {
    const sections = [
        {
            title: "1. Information We Collect",
            items: [
                "Personal information such as your name, email address, and phone number.",
                "Delivery addresses and location details required to fulfill orders.",
                "Order history, cart details, and transaction information.",
                "Account and device information used to improve your shopping experience.",
            ],
        },
        {
            title: "2. How We Use Your Information",
            items: [
                "To create and manage your NextShop account.",
                "To process orders, payments, and deliveries.",
                "To send order confirmations, delivery updates, and important account notifications.",
                "To provide customer support and improve our services.",
                "To detect suspicious activities and protect your account.",
            ],
        },
        {
            title: "3. Data Sharing",
            items: [
                "We may share necessary information with delivery partners to fulfill your orders.",
                "Payment information may be processed by third-party payment providers.",
                "We may disclose information when required by applicable law.",
                "We do not sell your personal information to third parties.",
            ],
        },
        {
            title: "4. Data Security",
            items: [
                "We use reasonable security measures to protect your personal information.",
                "Access to personal data is restricted to authorized personnel and services.",
                "You should keep your password confidential and secure.",
            ],
        },
        {
            title: "5. Cookies & Usage Data",
            items: [
                "We may use cookies or similar technologies to maintain sessions and improve website functionality.",
                "Usage information may help us understand how customers interact with NextShop.",
            ],
        },
        {
            title: "6. Your Privacy Rights",
            items: [
                "You can review and update your account information through Profile Settings.",
                "You can contact our support team with questions about your personal data.",
                "You may request account or data-related assistance, subject to applicable legal requirements.",
            ],
        },
        {
            title: "7. Policy Updates",
            items: [
                "We may update this Privacy Policy when our services or legal requirements change.",
                "Any updated policy will be published on this page with its revised effective date.",
            ],
        },
    ];

    return (
        <div className="w-full max-w-2xl space-y-6 p-5">
            <div className="space-y-2">
                <h3 className="text-base font-semibold text-gray-900">
                    Privacy Policy
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    At NextShop, we respect your privacy and are committed to
                    protecting your personal information. This policy explains
                    what information we collect, how we use it, and how we protect it.
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                    Last updated: December 19, 2026
                </p>
            </div>

            <div className="space-y-5">
                {sections.map((section) => (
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

            <div className="rounded-lg border bg-gray-50 p-4 ">
                <h4 className="text-sm font-semibold text-gray-900">
                    Contact Us
                </h4>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    If you have questions or concerns about this Privacy Policy
                    or your personal information, please contact the NextShop
                    support team.
                </p>
            </div>
        </div>
    );
}

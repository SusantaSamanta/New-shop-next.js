
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";
import { Loader2, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp";

export default function VerifyEmailPage() {
    const params = useParams<{ email: string }>();
    const router = useRouter();

    const email = decodeURIComponent(params.email || "");

    const [otp, setOtp] = useState("");
    const [isVerifying, setIsVerifying] = useState(false);
    const [isResending, setIsResending] = useState(false);

    const [showResend, setShowResend] = useState(false);
    const [resendCountdown, setResendCountdown] = useState(60);

    useEffect(() => {
        if (resendCountdown <= 0) return;

        const timer = setTimeout(() => {
            setResendCountdown((prev) => prev - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [resendCountdown]);

    const countdownText = `${String(Math.floor(resendCountdown / 60)).padStart(2, "0")}:${String(
        resendCountdown % 60
    ).padStart(2, "0")}`;

    const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (otp.length !== 6) {
            return toast.error("Please enter the 6-digit OTP");
        }

        setIsVerifying(true);

        try {
            const res = await axios.post("/api/sign-up/verify-otp", {
                email,
                otp,
            });

            if (res.data.success) {
                toast.success(res.data.message || "Email verified successfully!");
                router.replace("/sign-in");
            } else {
                toast.error(res.data.message || "OTP verification failed");
            }
        } catch (error) {
            const apiError = error as AxiosError<{ message?: string }>;

            toast.error(
                apiError.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setIsVerifying(false);
        }
    };

    const handleResendOTP = async () => {
        setIsResending(true);

        try {
            const res = await axios.post("/api/sign-up/resend-otp", {
                email,
            });

            if (res.data.success) {
                toast.success(res.data.message || "New OTP sent successfully!");
                setOtp("");
                setResendCountdown(60);
            } else {
                toast.error(res.data.message || "Unable to resend OTP");
            }
        } catch (error) {
            const apiError = error as AxiosError<{ message?: string }>;

            toast.error(
                apiError.response?.data?.message ||
                "Unable to resend OTP. Please try again."
            );
        } finally {
            setIsResending(false);
        }
    };

    return (
        <div className="w-full h-screen flex items-center justify-center">
            <div className="w-full h-full md:h-auto max-w-md rounded-2xl pt-16 md:p-6 p-4  shadow-xl border">

                {/* Header */}
                <div className="space-y-3 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                        <Mail className="h-7 w-7" />
                    </div>

                    <h1 className="text-2xl font-bold">
                        Verify Your Email
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        We have sent a verification code to
                    </p>

                    <p className="break-all text-sm font-semibold">
                        {email}
                    </p>
                </div>

                {/* OTP Form */}
                <form onSubmit={handleVerify} className="space-y-6">

                    <div className="space-y-3">
                        <p className="text-center text-sm font-medium">
                            Enter your 6-digit verification code
                        </p>

                        <div className="flex justify-center">
                            <InputOTP
                                maxLength={6}
                                value={otp}
                                onChange={setOtp}
                                disabled={isVerifying}
                            >
                                <InputOTPGroup className="gap-2">
                                    {Array.from({ length: 6 }).map((_, index) => (
                                        <InputOTPSlot className="h-10 w-10 md:h-12 md:w-12 dark:text-white"
                                            key={index}
                                            index={index}
                                        />
                                    ))}
                                </InputOTPGroup>
                            </InputOTP>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        className="w-full py-5"
                        disabled={isVerifying || otp.length !== 6}
                    >
                        {isVerifying && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        {isVerifying ? "Verifying..." : "Verify Email"}
                    </Button>
                </form>

                {/* Resend OTP */}
                <div className="space-y-3 text-center">
                    <p className="text-sm text-muted-foreground">
                        Didn't receive the verification code?
                    </p>

                    <Button
                        type="button"
                        variant="link"
                        onClick={handleResendOTP}
                        disabled={isResending || isVerifying || resendCountdown > 0}
                        className="text-emerald-600 disabled:cursor-not-allowed"
                    >
                        {isResending && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        {isResending
                            ? "Sending..."
                            : resendCountdown > 0
                                ? `Resend OTP in ${countdownText}`
                                : "Resend OTP"}
                    </Button>
                </div>

            </div>
        </div>
    );
}

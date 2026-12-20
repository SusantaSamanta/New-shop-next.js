import { PrismaClient } from "@prisma/client";

export async function POST(request: Request) {
    try {
        const body = await request.json().catch(() => null);
        const email = body?.email;
        const otp = body?.otp;

        if (!email || !otp) {
            return Response.json(
                { success: false, message: "Email and OTP are required" },
                { status: 400 }
            );
        }

        if (typeof email !== "string" || (typeof otp !== "string" && typeof otp !== "number")) {
            return Response.json(
                { success: false, message: "Invalid email or OTP format" },
                { status: 400 }
            );
        }

        const prisma = new PrismaClient();

        const user = await prisma.users.findUnique({
            where: { email },
            select: {
                id: true,
                isEmailVerified: true,
                verificationOtp: true,
                verifyCodeExpire: true,
            },
        });

        if (!user) {
            return Response.json(
                { success: false, message: "User not found." },
                { status: 404 }
            );
        }

        if (user.isEmailVerified) {
            return Response.json(
                { success: true, message: "Email is already verified." },
                { status: 200 }
            );
        }

        if (!user.verificationOtp || !user.verifyCodeExpire) {
            return Response.json(
                { success: false, message: "OTP not found. Please request a new OTP." },
                { status: 400 }
            );
        }

        if (String(user.verificationOtp) !== String(otp).trim()) {
            return Response.json(
                { success: false, message: "Invalid OTP." },
                { status: 400 }
            );
        }

        const expiry = new Date(user.verifyCodeExpire);
        if (Number.isNaN(expiry.getTime()) || expiry.getTime() < Date.now()) {
            return Response.json(
                { success: false, message: "OTP has expired. Please request a new OTP." },
                { status: 400 }
            );
        }

        await prisma.users.update({
            where: { email },
            data: {
                isEmailVerified: true,
                verificationOtp: "",
                verifyCodeExpire: "",
            },
        });

        return Response.json(
            { success: true, message: "Email verified successfully." },
            { status: 200 }
        );
    } catch (error) {
        console.log("Verify signup OTP error", error);
        return Response.json(
            { success: false, message: "Failed to verify OTP." },
            { status: 500 }
        );
    }
}

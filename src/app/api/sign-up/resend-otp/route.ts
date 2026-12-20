import { sendEmail } from "@/services/sendEmail";
import { PrismaClient } from "@prisma/client";

/// POST /api/sign-up/resend-otp
export async function POST(request: Request) {
    try {
        const body = await request.json().catch(() => null);
        const email = body?.email;

        if (!email) {
            return Response.json(
                { success: false, message: "Email is required" },
                { status: 400 }
            );
        }

        if (typeof email !== "string") {
            return Response.json(
                { success: false, message: "Invalid email format" },
                { status: 400 }
            );
        }

        const prisma = new PrismaClient();

        const user = await prisma.users.findUnique({
            where: { email },
            select: { id: true, isEmailVerified: true },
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

        const verificationOtp = Math.floor(100000 + Math.random() * 900000).toString();
        const expireAt = new Date();
        expireAt.setHours(expireAt.getHours() + 1);

        await prisma.users.update({
            where: { email },
            data: {
                verificationOtp,
                verifyCodeExpire: expireAt.toISOString(),
            },
        });

        const res = await sendEmail(
            email,
            "Verify your email",
            `   <!DOCTYPE html>
                <html>
                  <head>
                    <meta charset="UTF-8">
                    <title>Verify Your Email</title>
                  </head>
                  <body style="font-family: Arial, sans-serif; background: #f9f9f9; padding: 20px; margin: 0;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 500px; margin: auto; background: #ffffff; border-radius: 8px; padding: 20px;">
                      <tr>
                        <td style="text-align: center;">
                          <h2 style="color: #333;">Email Verification</h2>
                          <p style="font-size: 22px; font-weight: bold; color: #222; letter-spacing: 2px;">${verificationOtp}</p>
                          <p style="font-size: 12px; color: #888;">This code expires in 1 hour.</p>
                        </td>
                      </tr>
                    </table>
                  </body>
                </html>
            `
        );

        if (!res) {
            return Response.json(
                { success: false, message: "Failed to send verification email" },
                { status: 500 }
            );
        }

        return Response.json(
            { success: true, message: "New verification OTP sent to your email." },
            { status: 200 }
        );
    } catch (error) {
        console.log("Resend signup OTP error", error);
        return Response.json(
            { success: false, message: "Failed to resend OTP." },
            { status: 500 }
        );
    }
}

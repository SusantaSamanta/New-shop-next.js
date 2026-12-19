import { requireUser } from "@/lib/auth/requireUser";
import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

/// POST /api/user/change-password
export async function POST(request: NextRequest) {
    try {
        const auth = await requireUser(request);
        if (!auth.success) {
            return NextResponse.json(
                { success: false, message: auth.message },
                { status: auth.status }
            );
        }

        const userId = auth.user.id;
        if (!userId) {
            return NextResponse.json(
                { success: false, message: "User id missing in session." },
                { status: 401 }
            );
        }

        let body;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { success: false, message: "Invalid JSON body." },
                { status: 400 }
            );
        }

        const { currentPassword, newPassword } = body as {
            currentPassword?: string;
            newPassword?: string;
        };

        if (!currentPassword || !newPassword) {
            return NextResponse.json(
                { success: false, message: "Current password and new password are required." },
                { status: 400 }
            );
        }

        if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
            return NextResponse.json(
                { success: false, message: "Current password and new password must be strings." },
                { status: 400 }
            );
        }

        if (newPassword.length < 6) {
            return NextResponse.json(
                { success: false, message: "New password must be at least 6 characters." },
                { status: 400 }
            );
        }

        if (currentPassword === newPassword) {
            return NextResponse.json(
                { success: false, message: "New password must be different from current password." },
                { status: 400 }
            );
        }

        const prisma = new PrismaClient();

        const user = await prisma.users.findUnique({
            where: { id: userId },
            select: { id: true, password: true },
        });

        if (!user) {
            return NextResponse.json(
                { success: false, message: "User not found." },
                { status: 404 }
            );
        }

        if (!user.password) {
            return NextResponse.json(
                { success: false, message: "Password login is not enabled for this account." },
                { status: 400 }
            );
        }

        // NOTE: passwords are currently stored as plain text in this codebase (see sign-up/options).
        if (user.password !== currentPassword) {
            return NextResponse.json(
                { success: false, message: "Current password is incorrect." },
                { status: 400 }
            );
        }

        await prisma.users.update({
            where: { id: userId },
            data: { password: newPassword },
        });

        return NextResponse.json(
            { success: true, message: "Password changed successfully." },
            { status: 200 }
        );
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { success: false, message: "Internal Server Error." },
            { status: 500 }
        );
    }
}

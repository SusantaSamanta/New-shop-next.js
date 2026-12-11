// GET    /api/admin/stores/stats

import { requireAdmin } from "@/lib/auth/requireAdmin";
import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    try {
        const admin = await requireAdmin(request);
        if (!admin.success) {
            return NextResponse.json(
                { success: false, message: admin.message },
                { status: admin.status }
            );
        }

        const prisma = new PrismaClient();
        const [total, active, inactive, assignedManagers] = await Promise.all([
            prisma.store.count(),
            prisma.store.count({ where: { isActive: true } }),
            prisma.store.count({ where: { isActive: false } }),
            prisma.store.count({ where: { managerId: { not: null } } }),
        ]);

        return NextResponse.json(
            {
                success: true,
                message: "Store stats fetched successfully.",
                stats: { total, active, inactive, assignedManagers },
            },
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

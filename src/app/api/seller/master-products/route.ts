/// GET /api/seller/master-products

import { requireUser } from "@/lib/auth/requireUser";
import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireUser(request);
        if (!auth.success) {
            return NextResponse.json(
                { success: false, message: auth.message },
                { status: auth.status }
            );
        }

        if (auth.user.role !== "SELLER" && auth.user.role !== "STORE_MANAGER" && auth.user.role !== "ADMIN") {
            return NextResponse.json(
                { success: false, message: "You don't have permission to perform this action.", },
                { status: 403 }
            );
        }

        const searchParams = request.nextUrl.searchParams;

        const page = Math.max(parseInt(searchParams.get("page") || "1", 10) || 1, 1);
        const limit = Math.min(
            Math.max(parseInt(searchParams.get("limit") || "10", 10) || 10, 1),
            100
        );
        const q = searchParams.get("q")?.trim();
        const category = searchParams.get("category")?.trim();
        const sort = searchParams.get("sort")?.trim() || "latest";

        const orderBy =
            sort === "name_asc"
                ? { name: "asc" as const }
                : sort === "name_desc"
                  ? { name: "desc" as const }
                  : sort === "popular"
                    ? { totalSold: "desc" as const }
                    : sort === "oldest"
                      ? { createdAt: "asc" as const }
                      : { createdAt: "desc" as const };

        const where = {
            isActive: true,
            ...(q
                ? {
                      OR: [
                          { name: { contains: q, mode: "insensitive" as const } },
                          { slug: { contains: q, mode: "insensitive" as const } },
                          { categories: { has: q } },
                      ],
                  }
                : {}),
            ...(category ? { categories: { has: category } } : {}),
        };

        const prisma = new PrismaClient();

        const [products, total] = await Promise.all([
            prisma.masterProduct.findMany({
                where,
                orderBy,
                skip: (page - 1) * limit,
                take: limit,
            }),
            prisma.masterProduct.count({ where }),
        ]);

        return NextResponse.json(
            {
                success: true,
                message: "Products fetched successfully.",
                products,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                    hasNextPage: page < Math.ceil(total / limit),
                    hasPrevPage: page > 1,
                },
            },
            { status: 200 }
        );
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            {
                success: false,
                message: "Internal Server Error.",
            },
            { status: 500 }
        );
    }
}

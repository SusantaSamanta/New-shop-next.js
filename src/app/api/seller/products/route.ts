/// GET /api/seller/products

import { requireUser } from "@/lib/auth/requireUser";
import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

function canManageStore(role?: string) {
    return role === "SELLER" || role === "STORE_MANAGER" || role === "ADMIN";
}

export async function GET(request: NextRequest) {
    try {
        const auth = await requireUser(request);
        if (!auth.success) {
            return NextResponse.json(
                { success: false, message: auth.message },
                { status: auth.status }
            );
        }

        if (!canManageStore(auth.user.role)) {
            return NextResponse.json(
                { success: false, message: "Forbidden" },
                { status: 403 }
            );
        }

        const storeId = auth.user.storeId;
        if (!storeId) {
            return NextResponse.json(
                { success: false, message: "No store is linked to this account." },
                { status: 400 }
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
        const status = searchParams.get("status")?.trim() || "all"; // active | inactive | all
        const stock = searchParams.get("stock")?.trim() || "all"; // in_stock | low_stock | out_of_stock | all

        const masterWhere = {
            ...(q
                ? {
                      OR: [
                          { name: { contains: q, mode: "insensitive" as const } },
                          { slug: { contains: q, mode: "insensitive" as const } },
                          { categories: { has: q } },
                      ],
                  }
                : {}),
            ...(category && category !== "all" ? { categories: { has: category } } : {}),
        };

        const where = {
            storeId,
            ...(status === "active" ? { isActive: true } : {}),
            ...(status === "inactive" ? { isActive: false } : {}),
            ...(stock === "out_of_stock" ? { stock: 0 } : {}),
            ...(stock === "low_stock" ? { stock: { gt: 0, lte: 5 } } : {}),
            ...(stock === "in_stock" ? { stock: { gt: 5 } } : {}),
            ...(Object.keys(masterWhere).length > 0 ? { masterProduct: masterWhere } : {}),
        };

        const orderBy =
            sort === "name_asc"
                ? { masterProduct: { name: "asc" as const } }
                : sort === "name_desc"
                  ? { masterProduct: { name: "desc" as const } }
                  : sort === "price_low"
                    ? { sellingPrice: "asc" as const }
                    : sort === "price_high"
                      ? { sellingPrice: "desc" as const }
                      : sort === "stock_low"
                        ? { stock: "asc" as const }
                        : sort === "stock_high"
                          ? { stock: "desc" as const }
                          : sort === "oldest"
                            ? { createdAt: "asc" as const }
                            : { createdAt: "desc" as const };

        const prisma = new PrismaClient();

        const [items, total] = await Promise.all([
            prisma.storeProduct.findMany({
                where,
                orderBy,
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    sellingPrice: true,
                    isActive: true,
                    stock: true,
                    reservedStock: true,
                    lowStockLimit: true,
                    createdAt: true,
                    updatedAt: true,
                    masterProduct: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                            thumbnail: true,
                            categories: true,
                            mrp: true,
                            sellingPrice: true,
                            weight: true,
                            unit: true,
                            shelfLife: true,
                            totalSold: true,
                        },
                    },
                },
            }),
            prisma.storeProduct.count({ where }),
        ]);

        const products = items.map((item) => ({
            id: item.id,
            sellingPrice: Number(item.sellingPrice),
            isActive: item.isActive,
            stock: item.stock,
            reservedStock: item.reservedStock,
            lowStockLimit: item.lowStockLimit,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
            masterProductId: item.masterProduct.id,
            name: item.masterProduct.name,
            slug: item.masterProduct.slug,
            thumbnail: item.masterProduct.thumbnail,
            categories: item.masterProduct.categories,
            mrp: item.masterProduct.mrp,
            masterPrice: item.masterProduct.sellingPrice,
            weight: item.masterProduct.weight,
            unit: item.masterProduct.unit,
            shelfLife: item.masterProduct.shelfLife,
            totalSold: item.masterProduct.totalSold,
        }));

        return NextResponse.json(
            {
                success: true,
                message: "Store products fetched successfully.",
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
            { success: false, message: "Internal Server Error." },
            { status: 500 }
        );
    }
}

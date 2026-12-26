/// GET  /api/seller/master-products/onboarding
/// POST /api/seller/master-products/onboarding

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
        const copyStatus = searchParams.get("copyStatus")?.trim() || "all";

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
            ...(copyStatus === "added"
                ? { storeProducts: { some: { storeId } } }
                : copyStatus === "not_added"
                  ? { storeProducts: { none: { storeId } } }
                  : {}),
        };

        const prisma = new PrismaClient();

        const [products, total] = await Promise.all([
            prisma.masterProduct.findMany({
                where,
                orderBy,
                skip: (page - 1) * limit,
                take: limit,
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
                    createdAt: true,
                    storeProducts: {
                        where: { storeId },
                        select: {
                            id: true,
                            sellingPrice: true,
                            stock: true,
                            lowStockLimit: true,
                            isActive: true,
                        },
                    },
                },
            }),
            prisma.masterProduct.count({ where }),
        ]);

        const mapped = products.map((p) => {
            const sp = p.storeProducts[0] ?? null;
            return {
                id: p.id,
                name: p.name,
                slug: p.slug,
                thumbnail: p.thumbnail,
                categories: p.categories,
                mrp: p.mrp,
                sellingPrice: p.sellingPrice,
                weight: p.weight,
                unit: p.unit,
                shelfLife: p.shelfLife,
                totalSold: p.totalSold,
                createdAt: p.createdAt,
                storeProduct: sp
                    ? {
                          id: sp.id,
                          sellingPrice: Number(sp.sellingPrice),
                          stock: sp.stock,
                          lowStockLimit: sp.lowStockLimit,
                          isActive: sp.isActive,
                      }
                    : null,
            };
        });

        return NextResponse.json(
            {
                success: true,
                message: "Products fetched successfully.",
                products: mapped,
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

type SaveItem = {
    masterProductId?: string;
    sellingPrice?: unknown;
    stock?: unknown;
    lowStockLimit?: unknown;
};

export async function POST(request: NextRequest) {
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

        let body: { items?: SaveItem[] };
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { success: false, message: "Invalid JSON body" },
                { status: 400 }
            );
        }

        const items = Array.isArray(body.items) ? body.items : [];
        if (items.length === 0) {
            return NextResponse.json(
                { success: false, message: "No products to save." },
                { status: 400 }
            );
        }

        // Validate and normalize
        const normalized: {
            masterProductId: string;
            sellingPrice: number;
            stock: number;
            lowStockLimit: number;
        }[] = [];

        for (const item of items) {
            const masterProductId =
                typeof item.masterProductId === "string" ? item.masterProductId.trim() : "";
            if (!masterProductId) {
                return NextResponse.json(
                    { success: false, message: "Invalid product id." },
                    { status: 400 }
                );
            }

            const sellingPrice = Number(item.sellingPrice);
            const stock = Number(item.stock);
            const lowStockLimit = Number(item.lowStockLimit);

            if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
                return NextResponse.json(
                    { success: false, message: "Selling price must be a valid non-negative number." },
                    { status: 400 }
                );
            }
            if (!Number.isInteger(stock) || stock < 0) {
                return NextResponse.json(
                    { success: false, message: "Stock must be a non-negative integer." },
                    { status: 400 }
                );
            }
            if (!Number.isInteger(lowStockLimit) || lowStockLimit < 0) {
                return NextResponse.json(
                    { success: false, message: "Low stock limit must be a non-negative integer." },
                    { status: 400 }
                );
            }

            normalized.push({ masterProductId, sellingPrice, stock, lowStockLimit });
        }

        const prisma = new PrismaClient();

        // Ensure all master products exist and are active
        const masterIds = normalized.map((n) => n.masterProductId);
        const existing = await prisma.masterProduct.findMany({
            where: { id: { in: masterIds }, isActive: true },
            select: { id: true },
        });
        const existingSet = new Set(existing.map((e) => e.id));
        const missing = masterIds.filter((id) => !existingSet.has(id));
        if (missing.length > 0) {
            return NextResponse.json(
                { success: false, message: "Some products are invalid or inactive." },
                { status: 400 }
            );
        }

        await prisma.$transaction(
            normalized.map((item) =>
                prisma.storeProduct.upsert({
                    where: {
                        storeId_masterProductId: {
                            storeId,
                            masterProductId: item.masterProductId,
                        },
                    },
                    update: {
                        sellingPrice: item.sellingPrice,
                        stock: item.stock,
                        lowStockLimit: item.lowStockLimit,
                    },
                    create: {
                        storeId,
                        masterProductId: item.masterProductId,
                        sellingPrice: item.sellingPrice,
                        stock: item.stock,
                        lowStockLimit: item.lowStockLimit,
                        isActive: true,
                    },
                })
            )
        );

        return NextResponse.json(
            {
                success: true,
                message: `${normalized.length} product${normalized.length === 1 ? "" : "s"} saved to your store.`,
                savedCount: normalized.length,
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

/// GET    /api/seller/products/[id]
/// PATCH  /api/seller/products/[id]
/// DELETE /api/seller/products/[id]

import { requireUser } from "@/lib/auth/requireUser";
import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

function canManageStore(role?: string) {
    return role === "SELLER" || role === "STORE_MANAGER" || role === "ADMIN";
}

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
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

        const { id } = await params;
        if (!id?.trim()) {
            return NextResponse.json(
                { success: false, message: "Product id is required." },
                { status: 400 }
            );
        }

        const prisma = new PrismaClient();

        const item = await prisma.storeProduct.findFirst({
            where: { id, storeId },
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
                        shortDescription: true,
                        description: true,
                        categories: true,
                        subcategories: true,
                        mrp: true,
                        sellingPrice: true,
                        tax: true,
                        weight: true,
                        unit: true,
                        shelfLife: true,
                        country: true,
                        thumbnail: true,
                        galleryImages: true,
                        isActive: true,
                        numberOfTimesBuy: true,
                        totalSold: true,
                        totalRevenue: true,
                        averageRating: true,
                        numberOfReviews: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                },
            },
        });

        if (!item) {
            return NextResponse.json(
                { success: false, message: "Store product not found." },
                { status: 404 }
            );
        }

        const mp = item.masterProduct;

        return NextResponse.json(
            {
                success: true,
                message: "Store product fetched successfully.",
                product: {
                    id: item.id,
                    sellingPrice: Number(item.sellingPrice),
                    isActive: item.isActive,
                    stock: item.stock,
                    reservedStock: item.reservedStock,
                    lowStockLimit: item.lowStockLimit,
                    createdAt: item.createdAt,
                    updatedAt: item.updatedAt,
                    masterProduct: {
                        ...mp,
                        mrp: Number(mp.mrp),
                        sellingPrice: Number(mp.sellingPrice),
                        tax: Number(mp.tax),
                        totalRevenue: Number(mp.totalRevenue),
                        averageRating: Number(mp.averageRating),
                    },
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

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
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

        const { id } = await params;
        if (!id?.trim()) {
            return NextResponse.json(
                { success: false, message: "Product id is required." },
                { status: 400 }
            );
        }

        let body: {
            sellingPrice?: unknown;
            stock?: unknown;
            lowStockLimit?: unknown;
            isActive?: unknown;
        };
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { success: false, message: "Invalid JSON body" },
                { status: 400 }
            );
        }

        const data: {
            sellingPrice?: number;
            stock?: number;
            lowStockLimit?: number;
            isActive?: boolean;
        } = {};

        if (body.sellingPrice !== undefined) {
            const sellingPrice = Number(body.sellingPrice);
            if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
                return NextResponse.json(
                    { success: false, message: "Selling price must be a valid non-negative number." },
                    { status: 400 }
                );
            }
            data.sellingPrice = sellingPrice;
        }

        if (body.stock !== undefined) {
            const stock = Number(body.stock);
            if (!Number.isInteger(stock) || stock < 0) {
                return NextResponse.json(
                    { success: false, message: "Stock must be a non-negative integer." },
                    { status: 400 }
                );
            }
            data.stock = stock;
        }

        if (body.lowStockLimit !== undefined) {
            const lowStockLimit = Number(body.lowStockLimit);
            if (!Number.isInteger(lowStockLimit) || lowStockLimit < 0) {
                return NextResponse.json(
                    { success: false, message: "Low stock limit must be a non-negative integer." },
                    { status: 400 }
                );
            }
            data.lowStockLimit = lowStockLimit;
        }

        if (body.isActive !== undefined) {
            if (typeof body.isActive !== "boolean") {
                return NextResponse.json(
                    { success: false, message: "isActive must be a boolean." },
                    { status: 400 }
                );
            }
            data.isActive = body.isActive;
        }

        if (Object.keys(data).length === 0) {
            return NextResponse.json(
                { success: false, message: "Nothing to update." },
                { status: 400 }
            );
        }

        const prisma = new PrismaClient();

        const existing = await prisma.storeProduct.findFirst({
            where: { id, storeId },
            select: { id: true },
        });

        if (!existing) {
            return NextResponse.json(
                { success: false, message: "Store product not found." },
                { status: 404 }
            );
        }

        const product = await prisma.storeProduct.update({
            where: { id },
            data,
            select: {
                id: true,
                sellingPrice: true,
                isActive: true,
                stock: true,
                reservedStock: true,
                lowStockLimit: true,
                updatedAt: true,
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Store product updated successfully.",
                product: {
                    ...product,
                    sellingPrice: Number(product.sellingPrice),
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

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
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

        const { id } = await params;
        if (!id?.trim()) {
            return NextResponse.json(
                { success: false, message: "Product id is required." },
                { status: 400 }
            );
        }

        const prisma = new PrismaClient();

        const existing = await prisma.storeProduct.findFirst({
            where: { id, storeId },
            select: { id: true },
        });

        if (!existing) {
            return NextResponse.json(
                { success: false, message: "Store product not found." },
                { status: 404 }
            );
        }

        await prisma.storeProduct.delete({ where: { id } });

        return NextResponse.json(
            {
                success: true,
                message: "Store product deleted successfully.",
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

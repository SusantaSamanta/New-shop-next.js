/// POST   /api/admin/stores
/// GET    /api/admin/stores


import { requireAdmin } from "@/lib/auth/requireAdmin";
import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

/// POST   /api/admin/stores
export async function POST(request: NextRequest) {
    try {

        const admin = await requireAdmin(request);
        if (!admin.success) {
            return NextResponse.json(
                { message: admin.message },
                { status: admin.status }
            );
        }


        const body = await request.json();
        const prisma = new PrismaClient();
        const {
            name,
            slug,
            managerId,
            email,
            phone,
            address,
            city,
            state,
            pincode,
            country,
            latitude,
            longitude,
            serviceRadiusKm,
            isActive,
        } = body;

        // Validation
        if (!name || !slug || !phone || !address || !city || !state || !pincode) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Name, Slug, Phone, Address, City, State and Pincode are required.",
                },
                { status: 400 }
            );
        }

        if (latitude === undefined || latitude === null || longitude === undefined || longitude === null) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Latitude and Longitude are required.",
                },
                { status: 400 }
            );
        }

        const lat = Number(latitude);
        const lng = Number(longitude);

        if (Number.isNaN(lat) || Number.isNaN(lng)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Latitude and Longitude must be valid numbers.",
                },
                { status: 400 }
            );
        }

        // Check duplicate slug
        const existingSlug = await prisma.store.findUnique({
            where: {
                slug,
            },
        });

        if (existingSlug) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Store slug already exists.",
                },
                { status: 409 }
            );
        }

        // Validate manager
        if (managerId) {
            const managerUser = await prisma.users.findUnique({
                where: { id: managerId },
                select: { id: true, role: true },
            });

            if (!managerUser) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Manager not found.",
                    },
                    { status: 400 }
                );
            }

            if (managerUser.role !== "STORE_MANAGER") {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Selected user is not a store manager.",
                    },
                    { status: 400 }
                );
            }

            const existingManager = await prisma.store.findUnique({
                where: {
                    managerId,
                },
            });

            if (existingManager) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This manager is already assigned to another store.",
                    },
                    { status: 409 }
                );
            }
        }

        const store = await prisma.store.create({
            data: {
                name,
                slug,
                managerId: managerId || null,
                email: email || null,
                phone,
                address,
                city,
                state,
                pincode,
                country: country ?? "India",
                latitude: lat,
                longitude: lng,
                serviceRadiusKm: serviceRadiusKm !== undefined ? Number(serviceRadiusKm) : 5,
                isActive: isActive ?? true,
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Store created successfully.",
                data: store,
            },
            { status: 201 }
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



/// GET   /api/admin/stores
export async function GET(request: NextRequest) {
    try {
        const admin = await requireAdmin(request);
        if (!admin.success) {
            return NextResponse.json(
                { message: admin.message },
                { status: admin.status }
            );
        }

        const searchParams = request.nextUrl.searchParams;

        const page = Math.max(parseInt(searchParams.get("page") || "1") || 1, 1);
        const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "10") || 10, 1), 100);
        const status = searchParams.get("status"); // "active" | "inactive"
        const q = searchParams.get("q")?.trim();
        const sort = searchParams.get("sort")?.trim() || "latest";

        const orderBy =
            sort === "oldest"
                ? { createdAt: "asc" as const }
                : sort === "name-asc"
                  ? { name: "asc" as const }
                  : sort === "name-desc"
                    ? { name: "desc" as const }
                    : { createdAt: "desc" as const };

        const where = {
            ...(status === "active" && { isActive: true }),
            ...(status === "inactive" && { isActive: false }),
            ...(q
                ? {
                      OR: [
                          { name: { contains: q, mode: "insensitive" as const } },
                          { slug: { contains: q, mode: "insensitive" as const } },
                          { city: { contains: q, mode: "insensitive" as const } },
                          { address: { contains: q, mode: "insensitive" as const } },
                          { pincode: { contains: q, mode: "insensitive" as const } },
                      ],
                  }
                : {}),
        };

        const prisma = new PrismaClient()

        const [stores, total] = await Promise.all([
            prisma.store.findMany({
                where,
                orderBy,
                skip: (page - 1) * limit,
                take: limit,
                include: {
                    manager: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phone: true,
                        },
                    },
                },
            }),
            prisma.store.count({ where }),
        ]);

        return NextResponse.json(
            {
                success: true,
                message: "Stores fetched successfully.",
                stores,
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

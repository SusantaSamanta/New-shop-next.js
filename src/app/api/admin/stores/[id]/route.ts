//  PATCH   /api/admin/stores/:id
//  DELETE   /api/admin/stores/:id
/// GET    /api/admin/stores/:id



import { requireAdmin } from "@/lib/auth/requireAdmin";
import { PrismaClient } from "@prisma/client"
import { NextRequest, NextResponse } from "next/server"


export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {

    const admin = await requireAdmin(request);
    if (!admin.success) {
        return NextResponse.json(
            { success: false, message: admin.message },
            { status: admin.status }   // 401 if not logged in, 403 if not ADMIN
        );
    }

    try {
        const { id } = await params;
        if (!id) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Store id require."
                },
                { status: 404 },
            )
        }
        const prisma = new PrismaClient();
        const store = await prisma.store.findUnique({
            where: {
                id
            },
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
        })
        if (!store) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Store not found"
                },
                { status: 404 },
            )
        }
        return NextResponse.json(
            {
                success: true,
                message: "Store found",
                store
            },
            { status: 200 },
        )

    } catch (error) {
        console.log(error)
        return NextResponse.json(
            {
                success: false,
                message: "Server error"
            },
            { status: 404 },
        )
    }
}


// patch: /api/admin/stores/:id
// Update fields matching by id
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const admin = await requireAdmin(request);
    // if (!admin.success) {
    //     return NextResponse.json(
    //         { success: false, message: admin.message },
    //         { status: admin.status }
    //     );
    // }

    try {
        const { id } = await params;
        if (!id) return NextResponse.json({ success: false, message: "Id required" }, { status: 400 });

        const prisma = new PrismaClient();

        const store = await prisma.store.findUnique({
            where: {
                id
            }
        });

        if (!store) return NextResponse.json({ success: false, message: "Store not found" }, { status: 404 });

        let body;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json({ success: false, message: "Invalid JSON body" }, { status: 400 });
        }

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

        if (
            name === undefined && slug === undefined && managerId === undefined &&
            email === undefined && phone === undefined && address === undefined &&
            city === undefined && state === undefined && pincode === undefined &&
            country === undefined && latitude === undefined && longitude === undefined &&
            serviceRadiusKm === undefined && isActive === undefined
        ) {
            return NextResponse.json(
                { success: false, message: "Nothing to update. Send at least one field." },
                { status: 400 }
            );
        }

        /// Check that slug already exist or not ? 
        if (slug !== undefined && slug !== store.slug) {
            const existingSlug = await prisma.store.findFirst({
                where: { slug, NOT: { id } },
            });
            if (existingSlug) {
                return NextResponse.json(
                    { success: false, message: "Store slug already exists." },
                    { status: 409 }
                );
            }
        }

        /// Check that manager is already assigned or not ? 
        if (managerId !== undefined && managerId !== store.managerId) {
            if (managerId) {
                const managerUser = await prisma.users.findUnique({
                    where: { id: managerId },
                    select: { id: true, role: true },
                });

                if (!managerUser) {
                    return NextResponse.json(
                        { success: false, message: "Manager not found." },
                        { status: 400 }
                    );
                }

                if (managerUser.role !== "STORE_MANAGER") {
                    return NextResponse.json(
                        { success: false, message: "Selected user is not a store manager." },
                        { status: 400 }
                    );
                }

                const existingManager = await prisma.store.findFirst({
                    where: { managerId, NOT: { id } },
                });
                if (existingManager) {
                    return NextResponse.json(
                        { success: false, message: "This manager is already assigned to another store." },
                        { status: 409 }
                    );
                }
            }
        }

        let lat: number | undefined;
        let lng: number | undefined;

        if (latitude !== undefined) {
            lat = Number(latitude);
            if (Number.isNaN(lat)) {
                return NextResponse.json(
                    { success: false, message: "Latitude must be a valid number." },
                    { status: 400 }
                );
            }
        }

        if (longitude !== undefined) {
            lng = Number(longitude);
            if (Number.isNaN(lng)) {
                return NextResponse.json(
                    { success: false, message: "Longitude must be a valid number." },
                    { status: 400 }
                );
            }
        }

        const updatedStore = await prisma.store.update({
            where: { id },
            data: {
                ...(name !== undefined && { name }),
                ...(slug !== undefined && { slug }),
                ...(managerId !== undefined && { managerId: managerId || null }),
                ...(email !== undefined && { email: email || null }),
                ...(phone !== undefined && { phone }),
                ...(address !== undefined && { address }),
                ...(city !== undefined && { city }),
                ...(state !== undefined && { state }),
                ...(pincode !== undefined && { pincode }),
                ...(country !== undefined && { country }),
                ...(lat !== undefined && { latitude: lat }),
                ...(lng !== undefined && { longitude: lng }),
                ...(serviceRadiusKm !== undefined && { serviceRadiusKm: Number(serviceRadiusKm) }),
                ...(isActive !== undefined && { isActive }),
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Store updated successfully.",
                store: updatedStore
            },
            { status: 200 },
        );

    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { success: false, message: "Server error" },
            { status: 500 }
        );
    }
}


// delete: /api/admin/stores/:id

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const admin = await requireAdmin(request);
    if (!admin.success) {
        return NextResponse.json(
            { success: false, message: admin.message },
            { status: admin.status }
        );
    }

    try {
        const { id } = await params;
        if (!id) return NextResponse.json({ success: false, message: "Id required" }, { status: 400 });

        const prisma = new PrismaClient();

        const store = await prisma.store.findUnique({
            where: {
                id
            }
        });

        if (!store) return NextResponse.json({ success: false, message: "Store not found" }, { status: 404 });

        await prisma.store.delete({
            where: { id }
        });

        return NextResponse.json(
            {
                success: true,
                message: "Store deleted successfully."
            },
            { status: 200 }
        );

    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { success: false, message: "Server error" },
            { status: 500 }
        );
    }
}

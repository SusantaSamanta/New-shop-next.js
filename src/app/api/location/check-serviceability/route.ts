import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getStoreServiceability } from "@/services/storeService";

// async function wait() {
//   return new Promise((resolve) => {
//     setTimeout(resolve, 2000);
//   });
// }
export async function POST(request: NextRequest) {
    // await wait()
    try {
        const body = await request.json();

        const { latitude, longitude } = body;

        if (
            typeof latitude !== "number" ||
            typeof longitude !== "number"
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Latitude and longitude are required",
                },
                { status: 400 }
            );
        }

        const prisma = new PrismaClient();
        const { nearestStore, serviceableStore } = await getStoreServiceability(
            prisma,
            latitude,
            longitude
        );

        if (!serviceableStore) {
            return NextResponse.json({
                success: true,
                available: false,
                dealerId: null,
                distanceKm: nearestStore
                    ? Number(nearestStore.distanceKm.toFixed(2))
                    : null,
                message: "Sorry, FreshNext is not available at this location.",
            });
        }

        return NextResponse.json({
            success: true,
            available: true,
            dealerId: serviceableStore.id,
            distanceKm: Number(serviceableStore.distanceKm.toFixed(2)),
            message: "FreshNext is available at this location.",
        });
    } catch (error) {
        console.error("Serviceability check error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to check serviceability",
            },
            { status: 500 }
        );
    }
}







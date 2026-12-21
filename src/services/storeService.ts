import { PrismaClient } from "@prisma/client";

type StoreWithDistance = {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    serviceRadiusKm: number;
    distanceKm: number;
};

export async function getStoreServiceability(
    prisma: PrismaClient,
    latitude: number,
    longitude: number
): Promise<{
    nearestStore: StoreWithDistance | null;
    serviceableStore: StoreWithDistance | null;
}> {
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return { nearestStore: null, serviceableStore: null };
    }

    const stores = await prisma.store.findMany({
        where: { isActive: true },
        select: {
            id: true,
            name: true,
            latitude: true,
            longitude: true,
            serviceRadiusKm: true,
        },
    });

    const storesWithDistance = stores
        .map((store) => ({
            ...store,
            distanceKm: calculateDistanceKm(lat, lng, store.latitude, store.longitude),
        }))
        .sort((a, b) => a.distanceKm - b.distanceKm);

    const serviceableStore =
        storesWithDistance.find(
            (store) => store.distanceKm <= store.serviceRadiusKm
        ) ?? null;

    return {
        nearestStore: storesWithDistance[0] ?? null,
        serviceableStore,
    };
}

function calculateDistanceKm(
    latitude1: number,
    longitude1: number,
    latitude2: number,
    longitude2: number
) {
    const earthRadiusKm = 6371;

    const dLatitude = ((latitude2 - latitude1) * Math.PI) / 180;
    const dLongitude = ((longitude2 - longitude1) * Math.PI) / 180;

    const a =
        Math.sin(dLatitude / 2) ** 2 +
        Math.cos((latitude1 * Math.PI) / 180) *
            Math.cos((latitude2 * Math.PI) / 180) *
            Math.sin(dLongitude / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return earthRadiusKm * c;
}

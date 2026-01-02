export interface Trip {
    id: string;
    riderName: string;
    driverName: string;
    status: string;
    pickupLat: number;
    pickupLng: number;
    destinationLat: number;
    destinationLng: number;
    startTime: string;
    endTime: string;
    distanceKm: number;
    fare: number;
}

import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Driver } from "../models/driver.model";
import { Trip } from "../models/trip.model";

@Injectable({ providedIn: 'root' })
export class DriverService {

    private baseUrl = 'http://localhost:8081/v1/drivers';
    private tripBaseUrl = 'http://localhost:8081/v1/trips';

    constructor(private http: HttpClient) { }

    getDriverDetails(driverName: string) {
        return this.http.post<Driver>(
            `${this.baseUrl}/details`,
            { driverName }
        );
    }

    acceptRide(driverId: string, rideId: string) {
        return this.http.post<any>(
            `${this.baseUrl}/${driverId}/accept`,
            { rideId }
        );
    }

    rejectRide(driverId: string, rideId: string) {
        return this.http.post<void>(
            `${this.baseUrl}/${driverId}/reject`,
            { rideId }
        );
    }

    endTrip(tripId: string) {
        return this.http.post<Trip>(
            `${this.tripBaseUrl}/${tripId}/end`,
            null
        );
    }

}

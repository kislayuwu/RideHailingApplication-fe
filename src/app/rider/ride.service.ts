import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RideService {

    private baseUrl = 'http://localhost:8081';

    constructor(private http: HttpClient) { }

    createRide(): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}/v1/rides`, {
            city: 'Chennai',
            pickupLat: 13.0827,
            pickupLng: 80.2707,
            destinationLat: 13.09,
            destinationLng: 80.28
        });
    }

    pay(tripId: string): Observable<any> {
        return this.http.post(
            `${this.baseUrl}/payments`,
            {
                tripId: tripId,
                method: 'CARD'
            }
        );
    }
}

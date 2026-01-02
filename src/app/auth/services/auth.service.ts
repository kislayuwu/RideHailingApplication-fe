import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {

    private baseUrl = 'http://localhost:8081';

    constructor(private http: HttpClient) { }

    login(email: string, password: string) {
        localStorage.removeItem('accessToken');
        return this.http.post(
            `${this.baseUrl}/auth/login`,
            { email, password },
            { observe: 'response' } 
        ).pipe(
            tap(res => {
                const authHeader = res.headers.get('Authorization');
                if (authHeader) {
                    const token = authHeader.replace('Bearer ', '');
                    localStorage.setItem('accessToken', token);
                    sessionStorage.setItem('userEmail', email);
                }
            })
        );
    }



    getUserDetails(email: string): Observable<any> {
        return this.http.post<any>(
            `${this.baseUrl}/user/details`,
            { email }
        );
    }

    refreshToken() {
        return this.http.post<any>(
            `${this.baseUrl}/auth/refresh-token`,
            {},
            {
                withCredentials: true
            }
        );
    }


    logout() {
        localStorage.removeItem('accessToken');
    }
}

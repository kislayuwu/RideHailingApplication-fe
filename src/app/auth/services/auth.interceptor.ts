import { HttpInterceptor, HttpRequest, HttpHandler } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from "rxjs";
import { AuthService } from "./auth.service";

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

    private isRefreshing = false;
    private refreshSubject = new BehaviorSubject<string | null>(null);

    constructor(
        private authService: AuthService,
        private router: Router
    ) { }

    intercept(req: HttpRequest<any>, next: HttpHandler) {

        if (req.url.includes('/auth/login') || req.url.includes('/auth/refresh-token')) {
            return next.handle(req);
        }

        const token = localStorage.getItem('accessToken');

        const authReq = token
            ? req.clone({
                setHeaders: { Authorization: `Bearer ${token}` }
            })
            : req;

        return next.handle(authReq).pipe(
            catchError(error => {
                if (error.status === 401) {
                    return this.handle401(authReq, next);
                }
                return throwError(() => error);
            })
        );
    }


    private handle401(req: HttpRequest<any>, next: HttpHandler) {

        if (!this.isRefreshing) {
            this.isRefreshing = true;
            this.refreshSubject.next(null);

            return this.authService.refreshToken().pipe(
                switchMap(res => {
                    const newToken = res.accessToken;

                    localStorage.setItem('accessToken', newToken);
                    this.refreshSubject.next(newToken);
                    this.isRefreshing = false;

                    return next.handle(
                        req.clone({
                            setHeaders: { Authorization: `Bearer ${newToken}` }
                        })
                    );
                }),
                catchError(err => {
                    this.isRefreshing = false;
                    this.forceLogout();
                    return throwError(() => err);
                })
            );
        }

        // If refresh already in progress, wait
        return this.refreshSubject.pipe(
            filter(token => token !== null),
            take(1),
            switchMap(token =>
                next.handle(
                    req.clone({
                        setHeaders: { Authorization: `Bearer ${token}` }
                    })
                )
            )
        );
    }

    private forceLogout() {
        localStorage.removeItem('accessToken');
        this.authService.logout(); // optional backend call
        this.router.navigate(['/login']);
    }
}

import { Routes } from '@angular/router';
import { AuthComponent } from './auth/auth.component';

export const routes: Routes = [
  { path: 'login', component: AuthComponent },
  { path: 'rider', loadComponent: () => import('./rider/rider.component').then(m => m.RiderComponent) },
  { path: 'driver', loadComponent: () => import('./driver/driver.component').then(m => m.DriverComponent) },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];

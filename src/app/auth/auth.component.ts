import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { AuthService } from './services/auth.service';

@Component({
  standalone: true,
  selector: 'app-auth',
  imports: [FormsModule],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css']
})
export class AuthComponent {

  isRegister = false;
  email = '';
  password = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  submit() {
    this.authService.login(this.email, this.password).pipe(
      switchMap(() => this.authService.getUserDetails(this.email))
    ).subscribe({
      next: user => {
        if (user.role === 'RIDER') {
          this.router.navigate(['/rider']);
        } else if (user.role === 'DRIVER') {
          this.router.navigate(['/driver']);
        }
      },
      error: err => {
        console.error(err);
        alert('Unauthorized or token invalid');
      }
    });
  }

}

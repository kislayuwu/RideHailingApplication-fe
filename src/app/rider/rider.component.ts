import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WebSocketService } from '../webSocket/websocket.service';
import { NotificationType } from '../models/notification-type';
import { RideService } from './ride.service';
import { Trip } from '../models/trip.model';

type RiderState =
  | 'CREATE'
  | 'SEARCHING'
  | 'TRIP'
  | 'PAYMENT'
  | 'PAYMENT_PROCESSING'
  | 'PAYMENT_SUCCESS'
  | 'PAYMENT_FAILED';

interface Toast {
  message: string;
  type: 'success' | 'error' | 'info';
}

@Component({
  standalone: true,
  selector: 'app-rider',
  imports: [CommonModule],
  templateUrl: './rider.component.html',
  styleUrls: ['./rider.component.css']
})

export class RiderComponent {

  state: RiderState = 'CREATE';
  trip!: Trip;
  amountToPay!: number;
  pspReference?: string;

  toast: Toast | null = null;
  private toastTimeout: any;

  constructor(
    private ws: WebSocketService,
    private rideService: RideService
  ) {

    this.ws.getMessages().subscribe(msg => {
      console.log('Rider received message:', msg);

      if (msg.type === NotificationType.DRIVER_ASSIGNED) {
        this.trip = msg.data;
        this.state = 'TRIP';
        this.showToast('Driver assigned 🚕', 'success');
      }

      if (msg.type === NotificationType.TRIP_COMPLETED) {
        this.trip = msg.data;
        this.state = 'PAYMENT';
        this.showToast('Trip completed. Please pay 💳', 'success');
      }

      if (msg.type === NotificationType.PAYMENT_SUCCESS) {
        this.pspReference = msg.data.pspReference;
        this.state = 'PAYMENT_SUCCESS';
        this.showToast('Payment successful 🎉', 'success');
      }

      if (msg.type === NotificationType.PAYMENT_FAILED) {
        this.state = 'PAYMENT_FAILED';
        this.showToast('Payment failed. Try again 😕', 'error');
      }

      if (msg.type === NotificationType.NO_DRIVER_AVAILABLE) {
        this.state = 'CREATE';
        this.showToast('No drivers available 😕', 'error');
      }
    });

  }

  createRide() {
    this.state = 'SEARCHING';

    this.rideService.createRide().subscribe({
      next: ride => {
        this.trip = ride;
        console.log('Ride requested:', ride);
      },
      error: err => {
        console.error(err);
        this.showToast('Failed to create ride ❌', 'error');
        this.state = 'CREATE';
      }
    });
  }

  pay() {
    this.state = 'PAYMENT_PROCESSING';

    this.rideService.pay(this.trip.id).subscribe({
      error: () => {
        this.state = 'PAYMENT_FAILED';
        this.showToast('Payment request failed ❌', 'error');
      }
    });
  }

  private showToast(message: string, type: Toast['type']) {
    this.toast = { message, type };
    console.log('SHOW TOAST:', message, type);
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }

    this.toastTimeout = setTimeout(() => {
      this.toast = null;
    }, 3_000);
  }
}


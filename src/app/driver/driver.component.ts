import { Component, NgZone } from '@angular/core';
import { WebSocketService } from '../webSocket/websocket.service';
import { NotificationType } from '../models/notification-type';
import { CommonModule } from '@angular/common';
import { Driver } from '../models/driver.model';
import { DriverService } from './driver.service';
import { Trip } from '../models/trip.model';
import { DriverOffer } from '../models/driverOffer.model';

@Component({
  standalone: true,
  selector: 'app-driver',
  imports: [CommonModule],
  templateUrl: './driver.component.html',
  styleUrls: ['./driver.component.css']
})
export class DriverComponent {

  offer: DriverOffer | null = null;
  trip: Trip | null = null;
  driver!: Driver;
  private offerTimeout: any;
  private tripTimeout: any;

  toastMessage: string | null = null;
  private toastTimeout: any;


  constructor(
    private ws: WebSocketService,
    private driverService: DriverService,
    private zone: NgZone
  ) {
    this.loadDriver();
    this.listenToNotify();
  }

  loadDriver() {
    const email = sessionStorage.getItem('userEmail')!;
    this.driverService.getDriverDetails(email)
      .subscribe(driver => this.driver = driver);
  }

  listenToNotify() {
    this.ws.getMessages().subscribe(msg => {
      if (msg.type === NotificationType.DRIVER_OFFER) {

        this.zone.run(() => {
          console.log('Setting offer:', msg.data);

          this.offer = msg.data as DriverOffer;

          if (this.offerTimeout) {
            clearTimeout(this.offerTimeout);
          }

          this.offerTimeout = setTimeout(() => {
            this.zone.run(() => {
              this.offer = null;
              console.log('Offer expired');
            });
          }, 4_500);
        });
      }

      if (msg.type === NotificationType.PAYMENT_SUCCESS) {
        this.zone.run(() => {
          const { amount, riderName } = msg.data;

          this.showToast(`₹${amount} received from ${riderName}`);
        });
      }
    });


  }

  acceptRide() {
    if (this.offer) {
      this.driverService
        .acceptRide(this.driver.id, this.offer.rideId)
        .subscribe(trip => {
          this.trip = trip;
          this.offer = null;
        });
    }
  }

  rejectRide() {
    if (this.offer) {
      this.driverService
        .rejectRide(this.driver.id, this.offer.rideId)
        .subscribe(() => {
          this.offer = null;
        });
    }
  }

  endTrip() {
    if (!this.trip) return;

    this.driverService.endTrip(this.trip.id)
      .subscribe(updatedTrip => {
        this.trip = updatedTrip;
        console.log('Trip completed:', updatedTrip);

        // Clear previous timer if any
        if (this.tripTimeout) {
          clearTimeout(this.tripTimeout);
        }

        // Auto-clear trip after 30 seconds
        this.tripTimeout = setTimeout(() => {
          this.trip = null;
          console.log('Trip cleared');
        }, 5_000);
      });
  }

  private showToast(message: string) {
    this.toastMessage = message;

    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }

    this.toastTimeout = setTimeout(() => {
      this.toastMessage = null;
    }, 3_000);
  }

}


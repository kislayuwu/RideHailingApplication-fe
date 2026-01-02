import { Injectable } from '@angular/core';
import { Client, IMessage, Stomp } from '@stomp/stompjs';
import { Subject } from 'rxjs';
import { NotificationMessage } from '../models/notification-message';

@Injectable({ providedIn: 'root' })
export class WebSocketService {
    private client!: Client;
    private messages$ = new Subject<NotificationMessage>();

    constructor() {
        const email = sessionStorage.getItem('userEmail');
        if (!email) {
            console.error('User email not found in sessionStorage');
            return;
        }
        this.client = new Client({
            brokerURL: 'ws://localhost:8081/ws',
            reconnectDelay: 5000
        });

        this.client.onConnect = () => {
            console.log('WebSocket connected');
            this.client.subscribe(`/topic/notifications/${email}`, (msg: IMessage) => {
                console.log('Notification received:', msg.body);
                this.messages$.next(JSON.parse(msg.body));
            });
        };

        this.client.activate();
    }


    getMessages() {
        return this.messages$.asObservable();
    }
}

import { NotificationType } from './notification-type';

export interface NotificationMessage {
    userId: string;
    type: NotificationType;
    message: string;
    data: any;
}

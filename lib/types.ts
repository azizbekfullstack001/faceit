export interface AppUser {
  id: string;
  name: string;
  email: string;
  password: string;
  image?: string;
  online?: boolean;
  lastSeen?: Date;
}

export interface CallHistoryItem {
  id: string;
  participantId: string;
  participantName: string;
  participantImage?: string;
  type: 'audio' | 'video';
  direction: 'incoming' | 'outgoing' | 'missed';
  date: Date;
  duration?: number; // seconds
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: Date;
}

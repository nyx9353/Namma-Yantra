export type MachineType = 'Tractor' | 'Harvester' | 'Sprayer' | 'Plow' | 'Seeder';

export interface Machine {
  id: string;
  name: string;
  type: MachineType;
  hourlyRate: number;
  condition: number;
  lastServiceDate: string;
  totalUsageHours: number;
  serviceIntervalHours: number;
  ownerId: string;
  ownerName: string;
  location: { lat: number; lng: number };
  isAvailable: boolean;
  image?: string;
  images?: string[];
}

export interface RentalRequest {
  id: string;
  machineId: string;
  requesterId: string;
  requesterName: string;
  ownerId: string;
  startDate: string;
  durationHours: number;
  totalCost: number;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

export interface Message {
  id?: string;
  conversationId: string;
  senderId: string;
  participants: string[];
  text: string;
  createdAt: any;
}

export interface Conversation {
  id: string;
  participants: string[];
  participantNames: { [uid: string]: string };
  lastMessage?: string;
  lastUpdatedAt: any;
  machineId?: string;
}

export interface IssueReport {
  id?: string;
  reporterId: string;
  reporterEmail: string;
  type: 'bug' | 'feature' | 'ux' | 'other';
  description: string;
  status: 'open' | 'resolved';
  createdAt: any;
}

export interface UserProfile {
  id?: string;
  userId: string;
  displayName: string;
  email: string;
  photoURL?: string;
  bio?: string;
  location?: string;
  farmerType?: 'Owner' | 'Renter' | 'Both';
  joinedAt: any;
}

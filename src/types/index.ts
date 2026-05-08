export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  xp: number;
  level: number;
  streak: {
    current: number;
    max: number;
    lastActiveDate: string | null;
  };
  settings: {
    focusTime: number; // in minutes
    shortBreak: number;
    longBreak: number;
  };
  blocklist?: string[];
  totalSessions: number;
  createdAt: string;
  updatedAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

export type SessionType = 'focus' | 'short_break' | 'long_break';
export type SessionStatus = 'completed' | 'interrupted';

export interface FocusSession {
  id?: string;
  userId: string;
  startTime: string;
  duration: number; // in seconds
  type: SessionType;
  status: SessionStatus;
  xpEarned: number;
  challengeId?: string;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface Plant {
  id?: string;
  userId: string;
  type: string;
  stage: number; // 0 to 5
  totalFocusTime: number; // in seconds
  createdAt: string;
}

export interface Task {
  id?: string;
  userId: string;
  title: string;
  completed: boolean;
  dueDate?: string | null;
  createdAt: string;
}

export interface Challenge {
  id?: string;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  status: 'pending' | 'accepted' | 'completed';
  message: string;
  createdAt: string;
}

export interface LeaderboardEntry extends UserProfile {
  rank?: number;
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

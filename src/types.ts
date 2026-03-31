import { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'user' | 'guest';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  employeeId: string;
  role: UserRole;
  approved: boolean;
  createdAt: Timestamp;
}

export interface Post {
  id?: string;
  title: string;
  content: string;
  authorId?: string;
  authorName: string;
  authorPhone?: string;
  category: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  attachments?: string[];
  viewCount?: number;
}

export interface MealMenu {
  id?: string;
  date: string; // YYYY-MM-DD
  breakfast?: string[];
  lunch?: string[];
  dinner?: string[];
}

export interface Photo {
  id?: string;
  url: string;
  title: string;
  description?: string;
  category: 'homepage_hero' | 'executives' | 'org_chart';
  order?: number;
  createdAt: Timestamp;
}

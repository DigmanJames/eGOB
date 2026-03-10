
import { Zap, Droplets, Construction, AlertTriangle, CheckCircle2, MessageSquare } from 'lucide-react';
import React from 'react';

// Types representing our DB schemas
export interface Report {
  id: string;
  type: string;
  category: string;
  date: string;
  rawDate: number; // timestamp for sorting
  status: 'Pending Review' | 'In Progress' | 'Resolved';
  progress: number;
  color: string;
  location: string;
  description: string;
  upvotes: number;
  downvotes: number;
  userVote?: 'up' | 'down';
  image?: string;
  residentName: string;
  assignedTo?: OfficialRole;
}

export interface Notification {
  id: string;
  title: string;
  desc: string;
  time: string;
  read: boolean;
  type: 'success' | 'info' | 'warning';
}

export type OfficialRole = 
  | 'Helpdesk' 
  | 'Barangay Tanod' 
  | 'Clean and Green Committee' 
  | 'Health Committee' 
  | 'BDRRMC' 
  | 'VAWCC' 
  | 'Committee on Infrastructure';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: 'citizen' | 'official';
  officialRole?: OfficialRole;
  barangay?: string;
}

const STORAGE_KEY = 'egob_local_db';

const INITIAL_REPORTS: Report[] = [
  { id: '8821', type: 'Broken Streetlight', category: 'Lighting', date: 'Oct 24, 2023', rawDate: new Date('2023-10-24').getTime(), status: 'In Progress', progress: 65, color: 'text-white bg-gradient-to-br from-yellow-400 to-orange-500', location: 'Rizal Ave, Purok 4', description: 'The light is flickering and eventually goes out.', upvotes: 12, downvotes: 0, residentName: 'Juan Dela Cruz', assignedTo: 'Committee on Infrastructure' },
  { id: '8755', type: 'Clogged Drainage', category: 'Sanitation', date: 'Oct 20, 2023', rawDate: new Date('2023-10-20').getTime(), status: 'Resolved', progress: 100, color: 'text-white bg-gradient-to-br from-blue-400 to-indigo-500', location: 'Main St. Corner 5th', description: 'Drainage is blocked by plastic waste.', upvotes: 24, downvotes: 1, residentName: 'Juan Dela Cruz', assignedTo: 'Clean and Green Committee' },
  { id: '8620', type: 'Road Pothole', category: 'Infrastructure', date: 'Oct 15, 2023', rawDate: new Date('2023-10-15').getTime(), status: 'Pending Review', progress: 15, color: 'text-white bg-gradient-to-br from-orange-400 to-red-500', location: 'Jupiter Street', description: 'Deep hole in the middle of the road.', upvotes: 5, downvotes: 0, residentName: 'Juan Dela Cruz', assignedTo: 'Committee on Infrastructure' },
];

const INITIAL_NOTIFS: Notification[] = [
  { id: '1', title: 'Report Resolved', desc: 'Your report #8755 regarding Clogged Drainage has been marked as resolved.', time: '1 hr ago', read: false, type: 'success' },
  { id: '2', title: 'New Comment', desc: 'Barangay Captain commented on your report #8821.', time: '3 hrs ago', read: false, type: 'info' },
  { id: '3', title: 'Community Alert', desc: 'Scheduled power interruption tomorrow from 9AM to 5PM.', time: '1 day ago', read: false, type: 'warning' },
];

const INITIAL_USERS: User[] = [
  { id: 'u1', name: 'Juan Dela Cruz', email: 'citizen@egob.ph', password: 'password123', role: 'citizen', barangay: 'Barangay San Antonio' },
  { id: 'u2', name: 'Admin Helpdesk', email: 'helpdesk@egob.ph', password: 'password123', role: 'official', officialRole: 'Helpdesk', barangay: 'Barangay San Antonio' },
  { id: 'u3', name: 'Officer Tanod', email: 'tanod@egob.ph', password: 'password123', role: 'official', officialRole: 'Barangay Tanod', barangay: 'Barangay San Antonio' },
  { id: 'u4', name: 'Engineer Infra', email: 'infra@egob.ph', password: 'password123', role: 'official', officialRole: 'Committee on Infrastructure', barangay: 'Barangay San Antonio' },
];

class LocalDatabase {
  private data: { reports: Report[]; notifications: Notification[]; users: User[] };

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      this.data = JSON.parse(saved);
    } else {
      this.data = { reports: INITIAL_REPORTS, notifications: INITIAL_NOTIFS, users: INITIAL_USERS };
      this.save();
    }
  }

  private save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }

  async login(email: string, pass: string): Promise<User | null> {
    const user = this.data.users.find(u => u.email === email && u.password === pass);
    if (user) {
      const { password, ...userWithoutPass } = user;
      return userWithoutPass as User;
    }
    return null;
  }

  async register(userData: Omit<User, 'id'>): Promise<User> {
    const newUser: User = {
      ...userData,
      id: 'u' + Math.random().toString(36).substr(2, 9),
    };
    this.data.users.push(newUser);
    this.save();
    const { password, ...userWithoutPass } = newUser;
    return userWithoutPass as User;
  }

  async getReports(): Promise<Report[]> {
    return [...this.data.reports].sort((a, b) => b.rawDate - a.rawDate);
  }

  // Fix: Implemented the missing fields for the Report object and ensured the method returns the created report
  async addReport(reportData: Partial<Report>): Promise<Report> {
    const newReport: Report = {
      id: Math.floor(1000 + Math.random() * 9000).toString(),
      type: reportData.type || 'General Issue',
      category: reportData.category || 'Other',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      rawDate: Date.now(),
      status: reportData.status || 'Pending Review',
      progress: reportData.progress || 0,
      color: reportData.color || 'text-white bg-slate-500',
      location: reportData.location || 'Unknown Location',
      description: reportData.description || '',
      upvotes: 0,
      downvotes: 0,
      residentName: reportData.residentName || 'Anonymous',
      image: reportData.image,
      assignedTo: reportData.assignedTo
    };
    this.data.reports.push(newReport);
    this.save();
    return newReport;
  }

  async getNotifications(): Promise<Notification[]> {
    return [...this.data.notifications];
  }

  async markNotifAsRead(id: string): Promise<void> {
    const notif = this.data.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
      this.save();
    }
  }
}

export const localDb = new LocalDatabase();

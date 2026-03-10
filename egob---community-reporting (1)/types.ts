export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export enum ReportStatus {
  SUBMITTED = 'Submitted',
  REVIEWING = 'Reviewing',
  IN_PROGRESS = 'In Progress',
  RESOLVED = 'Resolved'
}

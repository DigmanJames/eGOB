
import React, { useState, useEffect, useMemo } from 'react';
import { auth, db } from '../services/firebase'; // Added db import
import { doc, getDoc } from 'firebase/firestore'; // Added doc/getDoc
import { 
  subscribeToReports, 
  subscribeToUserReports, 
  subscribeToNotifications, 
  subscribeToOfficialNotifications,
  ReportData 
} from '../services/reportService';
import CitizenDashboard from './CitizenDashboard';
import HelpdeskDashboard from './HelpdeskDashboard';
import TanodDashboard from './TanodDashboard';
import CleanGreenDashboard from './CleanGreenDashboard';
import HealthDashboard from './HealthDashboard';
import BDRRMCDashboard from './BDRRMCDashboard';
import VAWCCDashboard from './VAWCCDashboard';
import InfrastructureDashboard from './InfrastructureDashboard';

interface DashboardPageProps {
  onAction: (action: string) => void;
  userRole: 'citizen' | 'official';
  officialRole?: string;
  userName?: string;
  onLogout: () => void;
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ 
  onAction, userRole, officialRole, userName = "Citizen", onLogout, darkMode, setDarkMode 
}) => {
  const [reports, setReports] = useState<ReportData[]>([]);
  const [allReports, setAllReports] = useState<ReportData[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [userVerificationStatus, setUserVerificationStatus] = useState<string>('unverified');

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Fetch user status once on mount or user change
    const fetchUserStatus = async () => {
        try {
            const userDoc = await getDoc(doc(db, "users", user.uid));
            if (userDoc.exists()) {
                setUserVerificationStatus((userDoc.data() as any).verificationStatus || 'unverified');
            }
        } catch (e) {
            console.error("Failed to fetch user status", e);
        }
    };
    fetchUserStatus();

    const unsubUserReports = subscribeToUserReports(user.uid, setReports);
    const unsubAllReports = subscribeToReports(setAllReports);
    
    // Officials see the shared "OFFICIAL_BROADCAST" stream for new reports
    const unsubNotifs = userRole === 'official' 
      ? subscribeToOfficialNotifications(setNotifications)
      : subscribeToNotifications(user.uid, setNotifications);

    return () => {
      unsubUserReports();
      unsubAllReports();
      unsubNotifs();
    };
  }, [userRole]);

  const filteredOfficialReports = useMemo(() => {
    if (userRole !== 'official') return [];
    if (officialRole === 'Helpdesk') return allReports;
    
    // Update role mapping to match new expanded categories
    const roleMapping: Record<string, string[]> = {
      "Barangay Tanod": ["Crime-related", "Public Disturbance", "Illegal Activities", "Safety"],
      "Clean and Green Committee": ["Illegal Dumping", "Pollution", "Sanitation Issues", "Uncollected Garbage"],
      "Health Committee": ["Health Hazard", "Health Hazards"],
      "BDRRMC": ["Flooding / Drainage", "Disaster", "Hazard"],
      "VAWCC": ["Domestic Violence (VAWCC)", "Child Protection", "Violence"],
      "Committee on Infrastructure": ["Road Damage", "Power Outage", "Water Supply Issue", "Public Facility Damage", "Broken Streetlight", "Pothole / Road Damage", "Water Leak"]
    };
    
    const categories = roleMapping[officialRole || ""] || [];
    // Include 'Others' for Helpdesk or if unassigned mostly, but specific roles check strictly.
    // Allow partial match for legacy compatibility
    return allReports.filter(r => categories.some(cat => r.category.includes(cat) || cat.includes(r.category)));
  }, [allReports, userRole, officialRole]);

  if (userRole === 'official') {
    const commonProps = {
      onAction,
      userName,
      officialRole: officialRole || "Official",
      reports: filteredOfficialReports,
      notifications: notifications,
      onLogout,
      darkMode,
      setDarkMode
    };

    switch (officialRole) {
      case 'Helpdesk':
        return <HelpdeskDashboard {...commonProps} />;
      case 'Barangay Tanod':
        return <TanodDashboard {...commonProps} />;
      case 'Clean and Green Committee':
        return <CleanGreenDashboard {...commonProps} />;
      case 'Health Committee':
        return <HealthDashboard {...commonProps} />;
      case 'BDRRMC':
        return <BDRRMCDashboard {...commonProps} />;
      case 'VAWCC':
        return <VAWCCDashboard {...commonProps} />;
      case 'Committee on Infrastructure':
        return <InfrastructureDashboard {...commonProps} />;
      default:
        return <HelpdeskDashboard {...commonProps} />;
    }
  }

  return (
    <CitizenDashboard 
      onAction={onAction}
      userName={userName}
      reports={reports}
      notifications={notifications}
      onLogout={onLogout}
      darkMode={darkMode}
      setDarkMode={setDarkMode}
      userVerificationStatus={userVerificationStatus}
    />
  );
};

export default DashboardPage;

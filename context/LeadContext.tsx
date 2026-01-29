import React, { createContext, useContext, useState, useEffect } from 'react';
import { Lead, LeadStatus, UserRole, NotificationType } from '../types';
import { MOCK_LEADS } from '../constants';
import { useNotifications } from './NotificationContext';

interface LeadContextType {
  leads: Lead[];
  addLead: (leadData: Partial<Lead>) => Promise<Lead | null>;
  updateLead: (id: string, updatedData: Partial<Lead>) => Promise<void>;
  getLeadById: (id: string) => Lead | undefined;
}

const LeadContext = createContext<LeadContextType | undefined>(undefined);

export const LeadProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [leads, setLeads] = useState<Lead[]>(() => {
    const savedLeads = localStorage.getItem('slfs_leads');
    if (savedLeads) return JSON.parse(savedLeads);

    // Default mock lead from db.json
    return [{
      id: "L-1001",
      applicantName: "Rajesh Kumar",
      mobile1: "9876543210",
      pinCode: "518001",
      state: "Andhra Pradesh",
      leadType: "Fresh",
      leadSource: "Direct",
      loanType: "Home Loan",
      subLoanType: "Purchase",
      requestedAmount: 4500000,
      branch: "Kurnool",
      status: LeadStatus.NEW,
      createdAt: "2026-01-24T05:01:05.123Z",
      createdBy: "U-103",
      comments: [
        {
          id: "init-1",
          user: "System",
          role: "Employee / Agent" as any,
          text: "New Application logged into portal.",
          timestamp: "2026-01-24T05:01:05.123Z"
        }
      ],
      checklist: {}
    }] as Lead[];
  });

  const { addNotification } = useNotifications();

  useEffect(() => {
    localStorage.setItem('slfs_leads', JSON.stringify(leads));
  }, [leads]);

  // Removed fetchLeads

  const addLead = async (leadData: Partial<Lead>) => {
    const nextIdNumber = 1000 + leads.length + 1;
    const newLeadId = `L-${nextIdNumber}`;
    const newLead: Lead = {
      ...leadData,
      id: newLeadId,
      status: LeadStatus.NEW,
      createdAt: new Date().toISOString(),
      comments: [{
        id: 'init-' + Date.now(),
        user: 'System',
        role: 'Employee / Agent' as any,
        text: 'New Application logged into portal.',
        timestamp: new Date().toISOString()
      }],
      requestedAmount: Number(leadData.requestedAmount),
      checklist: {},
    } as Lead;

    setLeads(prev => [newLead, ...prev]);

    // Notification Triggers...
    addNotification({
      title: 'New Lead Created',
      message: `New lead created – Lead ID ${newLeadId}. Awaiting verification assignment.`,
      leadId: newLeadId,
      type: NotificationType.INFO,
      roleTarget: UserRole.LEAD,
      branchTarget: newLead.branch
    });

    return newLead;
  };

  const updateLead = async (id: string, updatedData: Partial<Lead>) => {
    const oldLead = leads.find(l => l.id === id);
    if (!oldLead) return;

    const savedLead = { ...oldLead, ...updatedData };

    setLeads(prev => prev.map(l =>
      l.id === id ? savedLead : l
    ));

    // Notification Trigger Logic...
    if (updatedData.status && updatedData.status !== oldLead.status) {
      if (updatedData.status === LeadStatus.UNDER_VERIFICATION && oldLead.status === LeadStatus.NEW) {
        addNotification({
          title: 'Verification Started',
          message: `Verification started for Lead ${id}.`,
          leadId: id,
          type: NotificationType.INFO,
          roleTarget: UserRole.EMPLOYEE,
          userTarget: oldLead.createdBy
        });
      }

      if (updatedData.status === LeadStatus.APPROVED) {
        addNotification({
          title: 'Lead Approved',
          message: `Lead ${id} has been APPROVED by ${updatedData.branch || 'Manager'}.`,
          leadId: id,
          type: NotificationType.SUCCESS,
          roleTarget: UserRole.EMPLOYEE,
          userTarget: oldLead.createdBy
        });
      }

      if (updatedData.status === LeadStatus.REJECTED) {
        addNotification({
          title: 'Lead Rejected',
          message: `Lead ${id} has been REJECTED. Check comments for details.`,
          leadId: id,
          type: NotificationType.ERROR,
          roleTarget: UserRole.EMPLOYEE,
          userTarget: oldLead.createdBy
        });
      }
    }
  };

  const getLeadById = (id: string) => {
    return leads.find(l => l.id === id);
  };

  return (
    <LeadContext.Provider value={{ leads, addLead, updateLead, getLeadById }}>
      {children}
    </LeadContext.Provider>
  );
};

export const useLeads = () => {
  const context = useContext(LeadContext);
  if (!context) throw new Error('useLeads must be used within a LeadProvider');
  return context;
};

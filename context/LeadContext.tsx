
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Lead, LeadStatus, UserRole, NotificationType } from '../types';
import { MOCK_LEADS } from '../constants';
import { useNotifications } from './NotificationContext';

interface LeadContextType {
  leads: Lead[];
  addLead: (leadData: Partial<Lead>) => Lead;
  updateLead: (id: string, updatedData: Partial<Lead>) => void;
  getLeadById: (id: string) => Lead | undefined;
}

const LeadContext = createContext<LeadContextType | undefined>(undefined);

export const LeadProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const { addNotification } = useNotifications();

  useEffect(() => {
    const savedLeads = localStorage.getItem('slfs_leads_v2');
    if (savedLeads) {
      try {
        setLeads(JSON.parse(savedLeads));
      } catch (e) {
        setLeads(MOCK_LEADS);
      }
    } else {
      setLeads(MOCK_LEADS);
    }
  }, []);

  useEffect(() => {
    if (leads.length > 0) {
      localStorage.setItem('slfs_leads_v2', JSON.stringify(leads));
    }
  }, [leads]);

  const addLead = (leadData: Partial<Lead>) => {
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

    // Notification Trigger 1: Lead Created
    addNotification({
      title: 'New Lead Created',
      message: `New lead created – Lead ID ${newLeadId}. Awaiting verification assignment.`,
      leadId: newLeadId,
      type: NotificationType.INFO,
      roleTarget: UserRole.LEAD,
      branchTarget: newLead.branch
    });
    addNotification({
      title: 'New Lead Alert',
      message: `Global: Lead ${newLeadId} created by ${newLead.createdBy} in ${newLead.branch}.`,
      leadId: newLeadId,
      type: NotificationType.INFO,
      roleTarget: UserRole.ADMIN
    });

    return newLead;
  };

  const updateLead = (id: string, updatedData: Partial<Lead>) => {
    const oldLead = leads.find(l => l.id === id);
    if (!oldLead) return;

    setLeads(prev => prev.map(l => 
      l.id === id ? { ...l, ...updatedData } : l
    ));

    // Notification Trigger Logic based on Status Changes
    if (updatedData.status && updatedData.status !== oldLead.status) {
      const status = updatedData.status;

      // Verification Started
      if (status === LeadStatus.UNDER_VERIFICATION && oldLead.status === LeadStatus.NEW) {
        addNotification({
          title: 'Verification Started',
          message: `Verification started for Lead ${id}.`,
          leadId: id,
          type: NotificationType.INFO,
          roleTarget: UserRole.EMPLOYEE,
          userTarget: oldLead.createdBy
        });
      }

      // Correction Required
      if (status === LeadStatus.CORRECTION) {
        addNotification({
          title: 'Correction Required',
          message: `Correction required for Lead ${id}. Please update the application details.`,
          leadId: id,
          type: NotificationType.WARNING,
          roleTarget: UserRole.EMPLOYEE,
          userTarget: oldLead.createdBy
        });
      }

      // Lead Resubmitted After Correction
      if (status === LeadStatus.UNDER_VERIFICATION && oldLead.status === LeadStatus.CORRECTION) {
        addNotification({
          title: 'Lead Resubmitted',
          message: `Lead ${id} has been updated and resubmitted for verification.`,
          leadId: id,
          type: NotificationType.INFO,
          roleTarget: UserRole.LEAD,
          branchTarget: oldLead.branch
        });
      }

      // Verification Completed
      if (status === LeadStatus.VERIFIED || status === LeadStatus.APPROVED) {
        addNotification({
          title: 'Verification Completed',
          message: `Lead ${id} verified and ready for bank dispatch.`,
          leadId: id,
          type: NotificationType.SUCCESS,
          roleTarget: UserRole.ADMIN
        });
      }

      // Partner Dispatch Completed
      if (status === LeadStatus.SENT_TO_BANK) {
        addNotification({
          title: 'Dispatch Successful',
          message: `Lead ${id} has been dispatched to bank successfully.`,
          leadId: id,
          type: NotificationType.SUCCESS,
          roleTarget: UserRole.EMPLOYEE,
          userTarget: oldLead.createdBy
        });
        addNotification({
          title: 'Dispatch Confirmed',
          message: `Lead ${id} moved to banking phase.`,
          leadId: id,
          type: NotificationType.SUCCESS,
          roleTarget: UserRole.LEAD,
          branchTarget: oldLead.branch
        });
      }

      // Lead Rejected
      if (status === LeadStatus.REJECTED) {
        addNotification({
          title: 'Lead Rejected',
          message: `Lead ${id} rejected. Please review rejection reason.`,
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

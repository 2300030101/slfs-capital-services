import React, { createContext, useContext, useState, useEffect } from 'react';
import { Lead, LeadStatus, UserRole, NotificationType } from '../types';
import { supabase } from '../src/supabase';
import { useNotifications } from './NotificationContext';
import { useAuth } from './AuthContext';

interface LeadContextType {
  leads: Lead[];
  addLead: (leadData: Partial<Lead>) => Promise<Lead | null>;
  updateLead: (id: string, updatedData: Partial<Lead>) => Promise<void>;
  getLeadById: (id: string) => Lead | undefined;
  loading: boolean;
}

const LeadContext = createContext<LeadContextType | undefined>(undefined);

export const LeadProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotifications();
  const { user } = useAuth();

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('leads')
        .select(`
          *,
          comments:comments(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const mappedLeads: Lead[] = data.map(l => ({
          id: l.id,
          leadIdReadable: l.lead_id_readable || '',
          applicantName: l.applicant_name,
          panNumber: l.pan_number || '',
          aadhaarNumber: l.aadhaar_number || '',
          mobile1: l.mobile1,
          mobile2: l.mobile2 || '',
          address: l.address || '',
          employmentType: l.employment_type || '',
          coApplicantName: l.co_applicant_name || '',
          coApplicantPan: l.co_applicant_pan || '',
          coApplicantAadhaar: l.co_applicant_aadhaar || '',
          coApplicantMobile1: l.co_applicant_mobile1 || '',
          coApplicantMobile2: l.co_applicant_mobile2 || '',
          pinCode: l.pin_code || '',
          state: l.state || '',
          leadType: l.lead_type as any || 'Fresh',
          leadSource: l.lead_source || '',
          generatorMobile: l.generator_mobile || '',
          loanType: l.loan_type || '',
          subLoanType: l.sub_loan_type || '',
          requestedAmount: Number(l.requested_amount),
          branch: l.branch,
          status: l.status as LeadStatus,
          createdAt: l.created_at,
          createdBy: l.created_by,
          checklist: l.checklist || {},
          // Map bank details from JSONB
          selectedBank: l.bank_details?.selected_bank,
          bankManagerName: l.bank_details?.manager_name,
          bankManagerMobile: l.bank_details?.manager_mobile,
          whatsappSentAt: l.bank_details?.whatsapp_sent_at,
          // Map comments from join
          comments: (l.comments || []).map((c: any) => ({
            id: c.id,
            user: c.role === 'System' ? 'System' : (c.user_id === user?.id ? (user?.name || 'You') : 'Team Member'),
            role: c.role,
            text: c.content,
            timestamp: c.created_at
          }))
        }));
        setLeads(mappedLeads);
      }
    } catch (err) {
      console.error('Error fetching leads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchLeads();
    } else {
      setLeads([]);
      setLoading(false);
    }
  }, [user]);

  const addLead = async (leadData: Partial<Lead>) => {
    if (!user) return null;

    try {
      // Generate a readable ID based on count
      const { count } = await supabase.from('leads').select('*', { count: 'exact', head: true });
      const nextIdNumber = 1000 + (count || 0) + 1;
      const leadIdReadable = `L-${nextIdNumber}`;

      const insertData = {
        applicant_name: leadData.applicantName,
        lead_id_readable: leadIdReadable,
        pan_number: leadData.panNumber,
        aadhaar_number: leadData.aadhaarNumber,
        mobile1: leadData.mobile1,
        mobile2: leadData.mobile2,
        address: leadData.address,
        employment_type: leadData.employmentType,
        co_applicant_name: leadData.coApplicantName,
        co_applicant_pan: leadData.coApplicantPan,
        co_applicant_aadhaar: leadData.coApplicantAadhaar,
        co_applicant_mobile1: leadData.coApplicantMobile1,
        co_applicant_mobile2: leadData.coApplicantMobile2,
        pin_code: leadData.pinCode,
        state: leadData.state,
        lead_type: leadData.leadType,
        lead_source: leadData.leadSource,
        generator_mobile: leadData.generatorMobile,
        loan_type: leadData.loanType,
        sub_loan_type: leadData.subLoanType,
        requested_amount: Number(leadData.requestedAmount),
        branch: leadData.branch, // This will now be validated by the database FK
        status: LeadStatus.NEW,
        created_by: user.id,
        checklist: leadData.checklist || {}
      };

      const { data, error } = await supabase
        .from('leads')
        .insert(insertData)
        .select()
        .single();

      if (error) throw error;

      if (data) {
        // Also add initial comment
        await supabase.from('comments').insert({
          lead_id: data.id,
          user_id: user.id,
          role: user.role,
          content: 'New Application logged into portal.',
          type: 'status_change'
        });

        await fetchLeads();

        addNotification({
          title: 'New Lead Created',
          message: `New lead created – Lead ID ${leadIdReadable}. Awaiting verification assignment.`,
          leadId: data.id,
          type: NotificationType.INFO,
          roleTarget: UserRole.LEAD,
          branchTarget: data.branch
        });

        return data;
      }
    } catch (err) {
      console.error('Error adding lead:', err);
    }
    return null;
  };

  const updateLead = async (id: string, updatedData: Partial<Lead>) => {
    if (!user) return;

    try {
      const oldLead = leads.find(l => l.id === id);
      if (!oldLead) return;

      const updatePayload: any = {};
      if (updatedData.status) updatePayload.status = updatedData.status;
      if (updatedData.checklist) updatePayload.checklist = updatedData.checklist;

      // Persist profile edits if provided
      if (updatedData.applicantName) updatePayload.applicant_name = updatedData.applicantName;
      if (updatedData.panNumber) updatePayload.pan_number = updatedData.panNumber;
      if (updatedData.aadhaarNumber) updatePayload.aadhaar_number = updatedData.aadhaarNumber;
      if (updatedData.mobile1) updatePayload.mobile1 = updatedData.mobile1;
      if (updatedData.requestedAmount) updatePayload.requested_amount = updatedData.requestedAmount;
      if (updatedData.loanType) updatePayload.loan_type = updatedData.loanType;
      if (updatedData.subLoanType) updatePayload.sub_loan_type = updatedData.subLoanType;

      // Handle Bank Details Persistence
      if (updatedData.selectedBank || updatedData.bankManagerName || updatedData.bankManagerMobile) {
        updatePayload.bank_details = {
          ...(oldLead.selectedBank || oldLead.bankManagerName ? {
            selected_bank: oldLead.selectedBank,
            manager_name: oldLead.bankManagerName,
            manager_mobile: oldLead.bankManagerMobile,
            whatsapp_sent_at: oldLead.whatsappSentAt
          } : {}),
          ...(updatedData.selectedBank ? { selected_bank: updatedData.selectedBank } : {}),
          ...(updatedData.bankManagerName ? { manager_name: updatedData.bankManagerName } : {}),
          ...(updatedData.bankManagerMobile ? { manager_mobile: updatedData.bankManagerMobile } : {}),
          ...(updatedData.whatsappSentAt ? { whatsapp_sent_at: updatedData.whatsappSentAt } : {})
        };
      }

      const { error } = await supabase
        .from('leads')
        .update(updatePayload)
        .eq('id', id);

      if (error) throw error;

      // Handle notifications
      if (updatedData.status && updatedData.status !== oldLead.status) {
        // Add status change comment
        await supabase.from('comments').insert({
          lead_id: id,
          user_id: user.id,
          role: user.role,
          content: `Status changed from ${oldLead.status} to ${updatedData.status}.`,
          type: 'status_change'
        });

        if (updatedData.status === LeadStatus.UNDER_VERIFICATION) {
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
            message: `Lead ${id} has been APPROVED.`,
            leadId: id,
            type: NotificationType.SUCCESS,
            roleTarget: UserRole.EMPLOYEE,
            userTarget: oldLead.createdBy
          });
        }
      }

      await fetchLeads();
    } catch (err) {
      console.error('Error updating lead:', err);
    }
  };

  const getLeadById = (id: string) => {
    return leads.find(l => l.id === id);
  };

  return (
    <LeadContext.Provider value={{ leads, addLead, updateLead, getLeadById, loading }}>
      {children}
    </LeadContext.Provider>
  );
};

export const useLeads = () => {
  const context = useContext(LeadContext);
  if (!context) throw new Error('useLeads must be used within a LeadProvider');
  return context;
};

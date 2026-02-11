
import React, { createContext, useContext, useState, useEffect } from 'react';
import { LoanType, SubLoanType, Branch, SystemConfig, ChecklistItemSetting, PartnerBank, BankManager, BankType, ProcessingSpeed } from '../types';
import { LOAN_TYPES, BRANCHES, MANDATORY_CHECKLIST, CONDITIONAL_CHECKLIST } from '../constants';

interface SettingsContextType {
  allLoanTypes: LoanType[];
  allSubLoanTypes: SubLoanType[];
  allBranches: Branch[];
  allChecklistItems: ChecklistItemSetting[];
  allPartnerBanks: PartnerBank[];
  allBankManagers: BankManager[];
  systemConfig: SystemConfig;
  loading: boolean;
  addLoanType: (name: string) => Promise<void>;
  deleteLoanType: (id: string) => Promise<void>;
  addSubLoanType: (name: string, parentLoanType: string) => Promise<void>;
  deleteSubLoanType: (id: string) => Promise<void>;
  addBranch: (name: string) => Promise<void>;
  deleteBranch: (id: string) => Promise<void>;
  addChecklistItem: (name: string, mandatory: boolean) => Promise<void>;
  deleteChecklistItem: (id: string) => Promise<void>;
  addPartnerBank: (bank: Omit<PartnerBank, 'id'>) => Promise<void>;
  updatePartnerBank: (id: string, bank: Partial<PartnerBank>) => Promise<void>;
  deletePartnerBank: (id: string) => Promise<void>;
  addBankManager: (manager: Omit<BankManager, 'id'>) => Promise<void>;
  updateBankManager: (id: string, manager: Partial<BankManager>) => Promise<void>;
  deleteBankManager: (id: string) => Promise<void>;
  updateSystemConfig: (config: SystemConfig) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const HOME_LOAN_SUBS = ['Home Purchase', 'Construction', 'Mortgage', 'BT Top Up', 'Renovation', 'Extension', 'Vendor BT', 'Improvement', 'OD (Overdraft)'];
const VEHICLE_SUBS = ['New Vehicle', 'Used Vehicle', 'BT Top Up', 'Top Up'];

const NEW_SUB_LOAN_MAPPING: Record<string, string[]> = {
  'Home Loan': HOME_LOAN_SUBS,
  'Personal Loan': ['BT Top Up', 'Over Draft', 'Pensioner Loan'],
  'Business Loan': ['ITR Program', 'ITR & GST Program', 'Vintage Program', 'House Tax Based', 'OD', 'BT Top Up', 'Partnership Program'],
  'Commercial Property Loan': HOME_LOAN_SUBS,
  'Education Loan': ['Secure', 'Unsecure', 'Abroad', 'India'],
  'Schools & College Loan': [...HOME_LOAN_SUBS, 'Unsecure'],
  'Doctor’s Loan': ['Secure', 'Unsecure'],
  'Hospital Equipment Loan': ['Purchase Loan', 'Mortgage Loan'],
  'Hospital Loan': HOME_LOAN_SUBS,
  'Agriculture Crop Loan': ['Farmer Income Program', 'ITR with Property Mortgage Program (OD)'],
  'Open Plot Loan': ['Purchase', 'Mortgage', 'Purchase Cum Construction'],
  'Vehicle Loan (Commercial)': VEHICLE_SUBS,
  'Car Loan': VEHICLE_SUBS,
  'Life Insurance': ['Term Insurance', 'Children Policy', 'Senior Citizen Policy', 'Money Back Policy', 'ULIP', 'Endowment Policy'],
  'Health Insurance': ['Regular', 'Accidental'],
  'Repair My CIBIL': ['Return Of', 'Settlement', 'Source File', 'Other CIBIL Issue']
};

const seedLoanTypes = () => {
  const saved = localStorage.getItem('slfs_master_lt');
  if (saved) return JSON.parse(saved);
  return LOAN_TYPES.map((name, index) => ({
    id: `lt-seed-${index}-${Date.now()}`,
    name,
    active: true,
    origin: 'custom' as const
  }));
};

const seedSubLoanTypes = () => {
  const saved = localStorage.getItem('slfs_master_slt_v3');
  if (saved) return JSON.parse(saved);
  const initialSubs: SubLoanType[] = [];
  Object.entries(NEW_SUB_LOAN_MAPPING).forEach(([loanType, subs]) => {
    subs.forEach((subName, idx) => {
      initialSubs.push({
        id: `slt-${loanType.replace(/\s+/g, '')}-${idx}-${Date.now()}`,
        name: subName,
        parentLoanType: loanType,
        active: true,
        origin: 'system'
      });
    });
  });
  return initialSubs;
};

const seedBranches = () => {
  const saved = localStorage.getItem('slfs_master_br');
  if (saved) return JSON.parse(saved);
  return BRANCHES.map((name, index) => ({
    id: `br-seed-${index}-${Date.now()}`,
    name,
    active: true,
    origin: 'custom' as const
  }));
};

const seedPartnerBanks = () => {
  const saved = localStorage.getItem('slfs_master_pb');
  if (saved) return JSON.parse(saved);
  return [
    {
      id: 'pb-1',
      name: 'HDFC Bank',
      type: BankType.PRIVATE,
      loanCategories: ['Home Loan', 'Personal Loan', 'Business Loan'],
      subLoanTypes: ['Home Purchase', 'Construction', 'Mortgage'],
      speedTag: ProcessingSpeed.FAST,
      isRecommended: true,
      active: true
    },
    {
      id: 'pb-2',
      name: 'SBI',
      type: BankType.PUBLIC,
      loanCategories: ['Home Loan', 'Agriculture Crop Loan'],
      subLoanTypes: ['Home Purchase', 'Farmer Income Program'],
      speedTag: ProcessingSpeed.NORMAL,
      isRecommended: false,
      active: true
    }
  ];
};

const seedBankManagers = () => {
  const saved = localStorage.getItem('slfs_master_bm');
  if (saved) return JSON.parse(saved);
  return [
    {
      id: 'bm-1',
      name: 'Suresh Kumar',
      mobile: '9000012345',
      bankId: 'pb-1',
      loanCategories: ['Home Loan'],
      active: true
    }
  ];
};

const seedChecklist = () => {
  const saved = localStorage.getItem('slfs_master_cl');
  if (saved) return JSON.parse(saved);
  const mandatory = MANDATORY_CHECKLIST.map((name, i) => ({ id: `cl-m-${i}-${Date.now()}`, name, mandatory: true }));
  const conditional = CONDITIONAL_CHECKLIST.map((name, i) => ({ id: `cl-c-${i}-${Date.now()}`, name, mandatory: false }));
  return [...mandatory, ...conditional];
};

import { supabase } from '../src/supabase';

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allLoanTypes, setAllLoanTypes] = useState<LoanType[]>([]);
  const [allSubLoanTypes, setAllSubLoanTypes] = useState<SubLoanType[]>([]);
  const [allBranches, setAllBranches] = useState<Branch[]>([]);
  const [allChecklistItems, setAllChecklistItems] = useState<ChecklistItemSetting[]>([]);
  const [allPartnerBanks, setAllPartnerBanks] = useState<PartnerBank[]>([]);
  const [allBankManagers, setAllBankManagers] = useState<BankManager[]>([]);
  const [systemConfig, setSystemConfig] = useState<SystemConfig>({ whatsappEnabled: true, leadCreationEnabled: true });
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const { data: loans } = await supabase.from('loan_types').select('*');
      const { data: subs } = await supabase.from('sub_loan_types').select('*');
      const { data: branches } = await supabase.from('branches').select('*');
      const { data: docs } = await supabase.from('checklist_items').select('*');
      const { data: banks } = await supabase.from('partner_banks').select('*');
      const { data: managers } = await supabase.from('bank_managers').select('*');
      const { data: config } = await supabase.from('system_config').select('*').eq('id', 'global').single();

      if (loans) setAllLoanTypes(loans.map(l => ({ ...l, origin: l.origin as 'system' | 'custom' })));
      if (subs) setAllSubLoanTypes(subs.map(s => ({ ...s, parentLoanType: s.parent_loan_type, origin: s.origin as 'system' | 'custom' })));
      if (branches) setAllBranches(branches.map(b => ({ ...b, origin: b.origin as 'system' | 'custom' })));
      if (docs) setAllChecklistItems(docs);
      if (banks) setAllPartnerBanks(banks.map(b => ({
        ...b,
        loanCategories: b.loan_categories,
        subLoanTypes: b.sub_loan_types,
        speedTag: b.speed_tag as ProcessingSpeed
      })));
      if (managers) setAllBankManagers(managers.map(m => ({
        ...m,
        bankId: m.bank_id,
        loanCategories: m.loan_categories
      })));
      if (config) setSystemConfig({
        whatsappEnabled: config.whatsapp_enabled,
        leadCreationEnabled: config.lead_creation_enabled
      });
    } catch (err) {
      console.error('Error fetching settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const addLoanType = async (name: string) => {
    const { error } = await supabase.from('loan_types').insert([{ name: name.trim(), active: true, origin: 'custom' }]);
    if (error) console.error(error);
    await fetchSettings();
  };

  const deleteLoanType = async (id: string) => {
    const { error } = await supabase.from('loan_types').delete().eq('id', id);
    if (error) console.error(error);
    await fetchSettings();
  };

  const addSubLoanType = async (name: string, parentLoanType: string) => {
    const { error } = await supabase.from('sub_loan_types').insert([{
      name: name.trim(),
      parent_loan_type: parentLoanType,
      active: true,
      origin: 'custom'
    }]);
    if (error) {
      alert('Error adding sub loan type: likely already exists.');
      return;
    }
    await fetchSettings();
  };

  const deleteSubLoanType = async (id: string) => {
    const { error } = await supabase.from('sub_loan_types').delete().eq('id', id);
    if (error) console.error(error);
    await fetchSettings();
  };

  const addBranch = async (name: string) => {
    const { error } = await supabase.from('branches').insert([{ name: name.trim(), active: true, origin: 'custom' }]);
    if (error) console.error(error);
    await fetchSettings();
  };

  const deleteBranch = async (id: string) => {
    const { error } = await supabase.from('branches').delete().eq('id', id);
    if (error) console.error(error);
    await fetchSettings();
  };

  const addChecklistItem = async (name: string, mandatory: boolean) => {
    const { error } = await supabase.from('checklist_items').insert([{ name: name.trim(), mandatory }]);
    if (error) console.error(error);
    await fetchSettings();
  };

  const deleteChecklistItem = async (id: string) => {
    const { error } = await supabase.from('checklist_items').delete().eq('id', id);
    if (error) console.error(error);
    await fetchSettings();
  };

  const addPartnerBank = async (bank: Omit<PartnerBank, 'id'>) => {
    const { error } = await supabase.from('partner_banks').insert([{
      name: bank.name,
      type: bank.type,
      loan_categories: bank.loanCategories,
      sub_loan_types: bank.subLoanTypes,
      speed_tag: bank.speedTag,
      is_recommended: bank.isRecommended,
      active: bank.active
    }]);
    if (error) console.error(error);
    await fetchSettings();
  };

  const updatePartnerBank = async (id: string, bank: Partial<PartnerBank>) => {
    const updateData: any = {};
    if (bank.name !== undefined) updateData.name = bank.name;
    if (bank.type !== undefined) updateData.type = bank.type;
    if (bank.loanCategories !== undefined) updateData.loan_categories = bank.loanCategories;
    if (bank.subLoanTypes !== undefined) updateData.sub_loan_types = bank.subLoanTypes;
    if (bank.speedTag !== undefined) updateData.speed_tag = bank.speedTag;
    if (bank.isRecommended !== undefined) updateData.is_recommended = bank.isRecommended;
    if (bank.active !== undefined) updateData.active = bank.active;

    const { error } = await supabase.from('partner_banks').update(updateData).eq('id', id);
    if (error) console.error(error);
    await fetchSettings();
  };

  const deletePartnerBank = async (id: string) => {
    const { error } = await supabase.from('partner_banks').delete().eq('id', id);
    if (error) console.error(error);
    await fetchSettings();
  };

  const addBankManager = async (manager: Omit<BankManager, 'id'>) => {
    const { error } = await supabase.from('bank_managers').insert([{
      name: manager.name,
      mobile: manager.mobile,
      bank_id: manager.bankId,
      loan_categories: manager.loanCategories,
      active: manager.active
    }]);
    if (error) console.error(error);
    await fetchSettings();
  };

  const updateBankManager = async (id: string, manager: Partial<BankManager>) => {
    const updateData: any = {};
    if (manager.name !== undefined) updateData.name = manager.name;
    if (manager.mobile !== undefined) updateData.mobile = manager.mobile;
    if (manager.bankId !== undefined) updateData.bank_id = manager.bankId;
    if (manager.loanCategories !== undefined) updateData.loan_categories = manager.loanCategories;
    if (manager.active !== undefined) updateData.active = manager.active;

    const { error } = await supabase.from('bank_managers').update(updateData).eq('id', id);
    if (error) console.error(error);
    await fetchSettings();
  };

  const deleteBankManager = async (id: string) => {
    const { error } = await supabase.from('bank_managers').delete().eq('id', id);
    if (error) console.error(error);
    await fetchSettings();
  };

  const updateSystemConfig = async (cfg: SystemConfig) => {
    const { error } = await supabase.from('system_config').update({
      whatsapp_enabled: cfg.whatsappEnabled,
      lead_creation_enabled: cfg.leadCreationEnabled,
      updated_at: new Date().toISOString()
    }).eq('id', 'global');
    if (error) console.error(error);
    await fetchSettings();
  };

  return (
    <SettingsContext.Provider value={{
      allLoanTypes, allSubLoanTypes, allBranches, allChecklistItems, allPartnerBanks, allBankManagers, systemConfig, loading,
      addLoanType, deleteLoanType, addSubLoanType, deleteSubLoanType,
      addBranch, deleteBranch, addChecklistItem, deleteChecklistItem,
      addPartnerBank, updatePartnerBank, deletePartnerBank,
      addBankManager, updateBankManager, deleteBankManager,
      updateSystemConfig
    }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within SettingsProvider');
  return context;
};

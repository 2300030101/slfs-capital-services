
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
  addLoanType: (name: string) => void;
  deleteLoanType: (id: string) => void;
  addSubLoanType: (name: string, parentLoanType: string) => void;
  deleteSubLoanType: (id: string) => void;
  addBranch: (name: string) => void;
  deleteBranch: (id: string) => void;
  addChecklistItem: (name: string, mandatory: boolean) => void;
  deleteChecklistItem: (id: string) => void;
  addPartnerBank: (bank: Omit<PartnerBank, 'id'>) => void;
  updatePartnerBank: (id: string, bank: Partial<PartnerBank>) => void;
  deletePartnerBank: (id: string) => void;
  addBankManager: (manager: Omit<BankManager, 'id'>) => void;
  updateBankManager: (id: string, manager: Partial<BankManager>) => void;
  deleteBankManager: (id: string) => void;
  updateSystemConfig: (config: SystemConfig) => void;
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

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allLoanTypes, setAllLoanTypes] = useState<LoanType[]>(seedLoanTypes);
  const [allSubLoanTypes, setAllSubLoanTypes] = useState<SubLoanType[]>(seedSubLoanTypes);
  const [allBranches, setAllBranches] = useState<Branch[]>(seedBranches);
  const [allChecklistItems, setAllChecklistItems] = useState<ChecklistItemSetting[]>(seedChecklist);
  const [allPartnerBanks, setAllPartnerBanks] = useState<PartnerBank[]>(seedPartnerBanks);
  const [allBankManagers, setAllBankManagers] = useState<BankManager[]>(seedBankManagers);
  const [systemConfig, setSystemConfig] = useState<SystemConfig>(() => {
    const cfg = localStorage.getItem('slfs_sys_cfg');
    return cfg ? JSON.parse(cfg) : { whatsappEnabled: true, leadCreationEnabled: true };
  });

  useEffect(() => { localStorage.setItem('slfs_master_lt', JSON.stringify(allLoanTypes)); }, [allLoanTypes]);
  useEffect(() => { localStorage.setItem('slfs_master_slt_v3', JSON.stringify(allSubLoanTypes)); }, [allSubLoanTypes]);
  useEffect(() => { localStorage.setItem('slfs_master_br', JSON.stringify(allBranches)); }, [allBranches]);
  useEffect(() => { localStorage.setItem('slfs_master_cl', JSON.stringify(allChecklistItems)); }, [allChecklistItems]);
  useEffect(() => { localStorage.setItem('slfs_master_pb', JSON.stringify(allPartnerBanks)); }, [allPartnerBanks]);
  useEffect(() => { localStorage.setItem('slfs_master_bm', JSON.stringify(allBankManagers)); }, [allBankManagers]);
  useEffect(() => { localStorage.setItem('slfs_sys_cfg', JSON.stringify(systemConfig)); }, [systemConfig]);

  const addLoanType = (name: string) => {
    const newItem: LoanType = { id: `lt-${Date.now()}`, name: name.trim(), active: true, origin: 'custom' };
    setAllLoanTypes(prev => [...prev, newItem]);
  };

  const deleteLoanType = (id: string) => { setAllLoanTypes(prev => prev.filter(lt => lt.id !== id)); };

  const addSubLoanType = (name: string, parentLoanType: string) => {
    const exists = allSubLoanTypes.some(s => s.name === name.trim() && s.parentLoanType === parentLoanType);
    if (exists) { alert('This sub loan type already exists for the selected loan category.'); return; }
    const newItem: SubLoanType = { id: `slt-${Date.now()}`, name: name.trim(), parentLoanType, active: true, origin: 'custom' };
    setAllSubLoanTypes(prev => [...prev, newItem]);
  };

  const deleteSubLoanType = (id: string) => { setAllSubLoanTypes(prev => prev.filter(slt => slt.id !== id)); };

  const addBranch = (name: string) => {
    const newItem: Branch = { id: `br-${Date.now()}`, name: name.trim(), active: true, origin: 'custom' };
    setAllBranches(prev => [...prev, newItem]);
  };

  const deleteBranch = (id: string) => { setAllBranches(prev => prev.filter(br => br.id !== id)); };

  const addChecklistItem = (name: string, mandatory: boolean) => {
    const newItem: ChecklistItemSetting = { id: `cl-${Date.now()}`, name: name.trim(), mandatory };
    setAllChecklistItems(prev => [...prev, newItem]);
  };

  const deleteChecklistItem = (id: string) => { setAllChecklistItems(prev => prev.filter(item => item.id !== id)); };

  const addPartnerBank = (bank: Omit<PartnerBank, 'id'>) => {
    setAllPartnerBanks(prev => [...prev, { ...bank, id: `pb-${Date.now()}` }]);
  };

  const updatePartnerBank = (id: string, bank: Partial<PartnerBank>) => {
    setAllPartnerBanks(prev => prev.map(b => b.id === id ? { ...b, ...bank } : b));
  };

  const deletePartnerBank = (id: string) => { setAllPartnerBanks(prev => prev.filter(b => b.id !== id)); };

  const addBankManager = (manager: Omit<BankManager, 'id'>) => {
    setAllBankManagers(prev => [...prev, { ...manager, id: `bm-${Date.now()}` }]);
  };

  const updateBankManager = (id: string, manager: Partial<BankManager>) => {
    setAllBankManagers(prev => prev.map(m => m.id === id ? { ...m, ...manager } : m));
  };

  const deleteBankManager = (id: string) => { setAllBankManagers(prev => prev.filter(m => m.id !== id)); };

  const updateSystemConfig = (cfg: SystemConfig) => { setSystemConfig(cfg); };

  return (
    <SettingsContext.Provider value={{
      allLoanTypes, allSubLoanTypes, allBranches, allChecklistItems, allPartnerBanks, allBankManagers, systemConfig,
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

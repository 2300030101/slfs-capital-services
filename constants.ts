
import { LeadStatus } from './types';

export const COLORS = {
  primary: '#0f172a', // Slate-900
  accent: '#2563eb',  // Blue-600
  surface: '#ffffff',
  background: '#f8fafc',
  border: '#e2e8f0',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444'
};

export const BRANCHES = [
  'Kurnool', 'Nellore', 'Tirupathi', 'Adoni', 'Guntakal', 'Wanaparthy', 'Gadwal'
];

export const LOAN_TYPES = [
  'Home Loan',
  'Personal Loan',
  'Business Loan',
  'Commercial Property Loan',
  'Education Loan',
  'Schools & College Loan',
  'Doctor’s Loan',
  'Hospital Equipment Loan',
  'Hospital Loan',
  'Agriculture Crop Loan',
  'Open Plot Loan',
  'Vehicle Loan (Commercial)',
  'Car Loan',
  'Life Insurance',
  'Health Insurance',
  'Repair My CIBIL'
];

export const SUB_LOAN_TYPES = [
  'LAP (Loan Against Property)',
  'Purchase',
  'Construction',
  'BT Top-Up',
  'OD (Overdraft)',
  'Plot Purchase cum Construction',
  'Agriculture OD',
  'Vendor BT',
  'Home Extension',
  'Renovation',
  'Improvement',
  'Term Insurance',
  'Regular Insurance',
  'Return of Settlement',
  'Suit File',
  'Other CIBIL Issues',
  'Infra Development'
];

export const MANDATORY_CHECKLIST = [
  'Applicant KYC (PAN & Aadhaar)',
  'Co-Applicant KYC',
  'Income Proof Verified',
  'Bank Statement Vetting',
  'Digital KYC Check',
  'Property Documents',
  'Link Documents',
  'Property Photos',
  'Business Photos'
];

export const CONDITIONAL_CHECKLIST = [
  'Previous Bank Statement (If BT)',
  'Previous Bank LOD',
  'Sanction Letter'
];

export const STATES = [
  'Andhra Pradesh', 'Telangana', 'Karnataka', 'Tamil Nadu', 'Maharashtra', 'Kerala', 'Gujarat'
];

export const BANK_SUGGESTIONS: Record<string, { name: string, managerName: string, managerMobile: string, type: string, badge: string }[]> = {
  'Home Loan': [
    { name: 'HDFC Bank', managerName: 'Suresh Kumar', managerMobile: '9000012345', type: 'recommended', badge: 'Fastest' },
    { name: 'State Bank of India', managerName: 'Ramesh Rao', managerMobile: '9000054321', type: 'value', badge: 'Low ROI' }
  ],
  'default': [
    { name: 'ICICI Bank', managerName: 'Anil Varma', managerMobile: '9000088888', type: 'general', badge: 'Standard' },
    { name: 'Axis Bank', managerName: 'Priya Sharma', managerMobile: '9000077777', type: 'fast', badge: 'Easy Processing' }
  ]
};

export const MOCK_LEADS: any[] = [
  {
    id: 'L-1001',
    applicantName: 'Rajesh Kumar',
    mobile1: '9876543210',
    pinCode: '518001',
    state: 'Andhra Pradesh',
    leadType: 'Fresh',
    leadSource: 'Direct',
    loanType: 'Home Loan',
    subLoanType: 'Purchase',
    requestedAmount: 4500000,
    branch: 'Kurnool',
    status: LeadStatus.NEW,
    createdAt: new Date().toISOString(),
    createdBy: 'EMP-01',
    comments: [
      {
        id: 'init-1',
        user: 'System',
        role: 'Employee / Agent',
        text: 'New Application logged into portal.',
        timestamp: new Date().toISOString()
      }
    ],
    checklist: {}
  }
];

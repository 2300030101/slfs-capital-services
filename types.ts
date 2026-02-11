
export enum UserRole {
  ADMIN = 'Admin',
  LEAD = 'Lead / Manager',
  EMPLOYEE = 'Employee / Agent'
}

// User operational status
export enum UserStatus {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive',
  ARCHIVED = 'Archived'
}

export enum LeadStatus {
  NEW = 'New',
  UNDER_VERIFICATION = 'Under Verification',
  CORRECTION = 'Correction Required',
  VERIFIED = 'Verified',
  APPROVED = 'Approved',
  SENT_TO_BANK = 'Sent to Bank',
  REJECTED = 'Rejected'
}

export enum BankType {
  PUBLIC = 'Public',
  PRIVATE = 'Private',
  NBFC = 'NBFC'
}

export enum ProcessingSpeed {
  FAST = 'Fast',
  NORMAL = 'Normal',
  PRIORITY = 'Priority'
}

export interface PartnerBank {
  id: string;
  name: string;
  type: BankType;
  loanCategories: string[];
  subLoanTypes: string[];
  speedTag: ProcessingSpeed;
  isRecommended: boolean;
  active: boolean;
}

export interface BankManager {
  id: string;
  name: string;
  mobile: string;
  bankId: string;
  loanCategories: string[];
  branchId?: string;
  active: boolean;
}

export interface Lead {
  id: string;
  leadIdReadable: string;
  applicantName: string;
  panNumber: string;
  aadhaarNumber: string;
  mobile1: string;
  mobile2?: string;
  address?: string;
  employmentType: string;

  coApplicantName?: string;
  coApplicantPan?: string;
  coApplicantAadhaar?: string;
  coApplicantMobile1?: string;
  coApplicantMobile2?: string;

  pinCode: string;
  state: string;
  leadType: 'Fresh' | 'Re-login' | 'BT';
  leadSource: string;
  generatorMobile: string;

  loanType: string;
  subLoanType: string;
  requestedAmount: number;
  branch: string;
  status: LeadStatus;
  createdAt: string;
  createdBy: string;
  comments: Comment[];
  checklist: Record<string, boolean>;
  selectedBank?: string;
  whatsappSentAt?: string;

  bankManagerName?: string;
  bankManagerMobile?: string;
}

export interface Comment {
  id: string;
  user: string;
  role: UserRole;
  text: string;
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  branch: string;
  // Added for account management and identification
  email: string;
  status: UserStatus;
  lastLogin?: string;
  password?: string;
}

// Settings and Master Data Types
export interface LoanType {
  id: string;
  name: string;
  active: boolean;
  origin: 'system' | 'custom';
}

export interface SubLoanType {
  id: string;
  name: string;
  parentLoanType: string; // The primary loan category this belongs to
  active: boolean;
  origin: 'system' | 'custom';
}

export interface Branch {
  id: string;
  name: string;
  active: boolean;
  origin: 'system' | 'custom';
}

export interface ChecklistItemSetting {
  id: string;
  name: string;
  mandatory: boolean;
}

export interface SystemConfig {
  whatsappEnabled: boolean;
  leadCreationEnabled: boolean;
}

export type OptionOrigin = 'system' | 'custom';

// Notification System Types
export enum NotificationType {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error'
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  leadId?: string;
  type: NotificationType;
  roleTarget: UserRole | 'ALL';
  branchTarget?: string; // Optional: Only notify users in this branch
  userTarget?: string;   // Optional: Only notify a specific user (the owner)
  isRead: boolean;
  createdAt: string;
}

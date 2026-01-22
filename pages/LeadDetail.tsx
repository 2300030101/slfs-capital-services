
import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLeads } from '../context/LeadContext';
import { useSettings } from '../context/SettingsContext';
import { UserRole, LeadStatus, Lead, Comment, PartnerBank, BankManager } from '../types';

interface ChecklistItemProps {
  item: string;
  isChecked: boolean;
  canToggle: boolean;
  mandatory?: boolean;
  onToggle: () => void;
}

const ChecklistItem: React.FC<ChecklistItemProps> = ({ item, isChecked, canToggle, mandatory, onToggle }) => {
  return (
    <div 
      onClick={() => canToggle && onToggle()}
      className={`group flex items-center p-3 rounded-xl border transition-all cursor-pointer ${
        isChecked 
          ? 'bg-green-50 border-green-100' 
          : canToggle ? 'hover:border-slate-300 border-slate-100' : 'border-slate-50 opacity-60'
      }`}
    >
      <div className={`w-5 h-5 rounded flex items-center justify-center mr-3 border-2 transition-colors ${
        isChecked ? 'bg-green-500 border-green-500 text-white' : 'border-slate-200 bg-white'
      }`}>
        {isChecked && <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
      </div>
      <div className="flex-1">
        <p className={`text-[10px] font-black leading-tight uppercase tracking-tight ${isChecked ? 'text-green-700 line-through opacity-60' : 'text-slate-600'}`}>
          {item}
        </p>
        {mandatory && !isChecked && <span className="text-[8px] font-black text-red-400 uppercase tracking-widest mt-0.5">Mandatory</span>}
      </div>
    </div>
  );
};

const LeadDetail: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { getLeadById, updateLead } = useLeads();
  const { allLoanTypes, allSubLoanTypes, allChecklistItems, allPartnerBanks, allBankManagers } = useSettings();
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'REJECT' | 'CORRECTION' | 'VERIFY' | 'BANK_SUBMIT' | 'APPROVE' | null>(null);
  const [reason, setReason] = useState('');
  
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Lead>>({});

  const lead = getLeadById(id || '');

  // Partner Dispatch Module State
  const [dispatchData, setDispatchData] = useState({
    selectedBankId: '',
    selectedBankName: '',
    selectedManagerId: '',
    managerName: '',
    managerMobile: '',
    remarks: ''
  });

  if (!lead) return <div className="p-20 text-center text-slate-400 font-bold">Application Record Not Found.</div>;

  // Filter Eligible Banks based on Customer Lead Info
  // A bank should appear ONLY IF it matches BOTH Loan Type and Sub Loan Type configured by Admin
  const eligibleBanks = useMemo(() => {
    return allPartnerBanks.filter(bank => 
      bank.active && 
      bank.loanCategories.includes(lead.loanType) &&
      (bank.subLoanTypes.length === 0 || bank.subLoanTypes.includes(lead.subLoanType))
    );
  }, [allPartnerBanks, lead.loanType, lead.subLoanType]);

  // Filter Managers for the selected bank
  // Only ACTIVE managers for that bank and matched Loan Category appear
  const availableManagers = useMemo(() => {
    if (!dispatchData.selectedBankId) return [];
    return allBankManagers.filter(manager => 
      manager.active && 
      manager.bankId === dispatchData.selectedBankId &&
      (manager.loanCategories.length === 0 || manager.loanCategories.includes(lead.loanType))
    );
  }, [allBankManagers, dispatchData.selectedBankId, lead.loanType]);

  const mandatoryItems = allChecklistItems.filter(i => i.mandatory);
  const conditionalItems = allChecklistItems.filter(i => !i.mandatory);

  const isAdmin = user?.role === UserRole.ADMIN;
  const isManager = user?.role === UserRole.LEAD;
  const isEmployee = user?.role === UserRole.EMPLOYEE;

  if (!isAdmin && lead.branch !== user?.branch) {
     return <div className="p-20 text-center text-red-500 font-bold uppercase tracking-widest">Unauthorized Access to this Branch Record.</div>;
  }

  const isBT = lead.subLoanType.includes('BT');
  const isChecklistComplete = mandatoryItems.every(item => !!lead.checklist[item.name]);
  const isVerificationActive = lead.status === LeadStatus.UNDER_VERIFICATION;
  const isCorrectionRequired = lead.status === LeadStatus.CORRECTION;
  const isVerificationFinished = [LeadStatus.APPROVED, LeadStatus.SENT_TO_BANK, LeadStatus.VERIFIED].includes(lead.status);

  const handleStatusUpdate = (status: LeadStatus, commentText: string, extraData: Partial<Lead> = {}) => {
    const newComment: Comment = {
      id: Date.now().toString(),
      user: user?.name || 'User',
      role: user?.role || UserRole.EMPLOYEE,
      text: commentText,
      timestamp: new Date().toISOString()
    };
    
    const updatedLeadData: Partial<Lead> = { 
      status, 
      comments: [...lead.comments, newComment],
      ...extraData
    };

    if (status === LeadStatus.CORRECTION) {
      updatedLeadData.checklist = {};
    }

    updateLead(lead.id, updatedLeadData);
    setIsModalOpen(false);
    setReason('');
  };

  const startVerification = () => {
    if (!isManager) return;
    handleStatusUpdate(LeadStatus.UNDER_VERIFICATION, "Verification process initiated by Lead Manager.");
  };

  const toggleChecklistItem = (item: string) => {
    if (!isManager || !isVerificationActive) return;
    const newChecklist = { ...lead.checklist, [item]: !lead.checklist[item] };
    updateLead(lead.id, { checklist: newChecklist });
  };

  const handleStartEdit = () => {
    setEditForm({
      applicantName: lead.applicantName,
      mobile1: lead.mobile1,
      panNumber: lead.panNumber,
      aadhaarNumber: lead.aadhaarNumber,
      employmentType: lead.employmentType,
      loanType: lead.loanType,
      subLoanType: lead.subLoanType,
      requestedAmount: lead.requestedAmount,
      address: lead.address,
      coApplicantName: lead.coApplicantName,
      coApplicantPan: lead.coApplicantPan,
      coApplicantMobile1: lead.coApplicantMobile1,
      pinCode: lead.pinCode,
      state: lead.state
    });
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    const nextStatus = lead.status === LeadStatus.CORRECTION ? LeadStatus.UNDER_VERIFICATION : lead.status;
    handleStatusUpdate(nextStatus, "Lead Profile Summary updated by Employee. Record sent back for re-verification.", editForm);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditForm({});
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: name === 'requestedAmount' ? Number(value) : value }));
  };

  const handleDispatch = () => {
    const targetBank = dispatchData.selectedBankName || lead.selectedBank;
    const targetManager = dispatchData.managerName || lead.bankManagerName;
    const targetMobile = dispatchData.managerMobile || lead.bankManagerMobile;

    if (!targetBank || !targetManager || !targetMobile) {
      alert("Please complete bank partner details before dispatch.");
      return;
    }

    if (!/^\d{10}$/.test(targetMobile)) {
      alert("Invalid Bank Manager mobile number format.");
      return;
    }

    const message = `Application ${lead.id} dispatched to ${targetBank} (Manager: ${targetManager}). Remarks: ${dispatchData.remarks}`;
    
    // Construct WhatsApp Message
    const summary = `*SLFS CAPITAL - LOAN APPLICATION DISPATCH*\n\n` +
      `*Lead ID:* ${lead.id}\n` +
      `*Bank:* ${targetBank}\n` +
      `*Manager:* ${targetManager}\n` +
      `*Applicant:* ${lead.applicantName}\n` +
      `*Product:* ${lead.loanType} (${lead.subLoanType})\n` +
      `*Amount:* ₹${lead.requestedAmount.toLocaleString()}\n` +
      `*Branch:* ${lead.branch}\n` +
      (dispatchData.remarks ? `*Internal Remarks:* ${dispatchData.remarks}\n` : '') +
      `\nPlease process this application at the earliest.`;

    const waLink = `https://wa.me/91${targetMobile}?text=${encodeURIComponent(summary)}`;

    handleStatusUpdate(LeadStatus.SENT_TO_BANK, message, {
      selectedBank: targetBank,
      bankManagerName: targetManager,
      bankManagerMobile: targetMobile,
      whatsappSentAt: new Date().toISOString()
    });

    window.open(waLink, '_blank');
    alert(`WhatsApp dispatch triggered for ${targetBank}.`);
  };

  const editInputClass = "w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent";

  const trackerSteps = [
    { label: 'Initiated', active: true },
    { label: 'Verified', active: [LeadStatus.VERIFIED, LeadStatus.APPROVED, LeadStatus.SENT_TO_BANK].includes(lead.status) },
    { label: 'Approved', active: [LeadStatus.APPROVED, LeadStatus.SENT_TO_BANK].includes(lead.status) },
    { label: 'Sent to Bank', active: lead.status === LeadStatus.SENT_TO_BANK }
  ];

  return (
    <div className="max-w-[1400px] mx-auto pb-24 px-4 animate-in fade-in duration-500">
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl border border-slate-200">
            <h2 className="text-xl font-black text-slate-800 mb-2 uppercase tracking-tight">
              {modalType === 'CORRECTION' ? 'Correction Required' : modalType === 'REJECT' ? 'Application Rejection' : modalType === 'APPROVE' ? 'Final Approval Decision' : 'Manual Vetting Confirmation'}
            </h2>
            <p className="text-[10px] font-black text-slate-400 mb-6 uppercase tracking-widest">Audit Reason Required</p>
            <textarea className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm mb-6 outline-none focus:ring-2 focus:ring-slate-800 font-medium placeholder:text-slate-300" placeholder="State the findings for this record..." value={reason} onChange={(e) => setReason(e.target.value)} />
            <div className="flex space-x-3">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 py-3 font-bold text-slate-500 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors uppercase text-[10px]">Cancel</button>
              <button onClick={() => {
                if (!reason) { alert('Reason is mandatory.'); return; }
                if (modalType === 'CORRECTION') handleStatusUpdate(LeadStatus.CORRECTION, `CORRECTION NEEDED: ${reason}`);
                if (modalType === 'REJECT') handleStatusUpdate(LeadStatus.REJECTED, `APPLICATION REJECTED: ${reason}`);
                if (modalType === 'VERIFY') handleStatusUpdate(LeadStatus.VERIFIED, `Compliance vetting completed by Lead Manager. Reason: ${reason}`);
                if (modalType === 'APPROVE') handleStatusUpdate(LeadStatus.APPROVED, `Final application approval granted. Status moved to Approved. Reason: ${reason}`);
              }} className={`flex-1 py-3 font-bold text-white rounded-xl shadow-lg transition-transform active:scale-95 uppercase text-[10px] ${modalType === 'CORRECTION' || modalType === 'REJECT' ? 'bg-orange-500' : 'bg-slate-900'}`}>Confirm Decision</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-center space-x-6">
          <button onClick={() => navigate('/leads')} className="w-10 h-10 flex items-center justify-center bg-slate-50 border border-slate-100 rounded-xl text-slate-400 hover:text-slate-900 transition-colors">←</button>
          <div className="h-10 w-px bg-slate-100 hidden md:block"></div>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">{isEditing ? <input name="applicantName" value={editForm.applicantName} onChange={handleInputChange} className={editInputClass} /> : lead.applicantName}</h1>
              <span className="bg-indigo-50 text-indigo-600 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-tighter">{lead.id}</span>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Branch: <span className="text-slate-600">{lead.branch}</span></p>
          </div>
        </div>
        <div className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border shadow-sm flex items-center ${lead.status === LeadStatus.NEW ? 'bg-blue-50 text-blue-600 border-blue-100' : lead.status === LeadStatus.VERIFIED || lead.status === LeadStatus.APPROVED ? 'bg-green-50 text-green-600 border-green-100' : lead.status === LeadStatus.SENT_TO_BANK ? 'bg-indigo-600 text-white border-indigo-700' : lead.status === LeadStatus.UNDER_VERIFICATION ? 'bg-yellow-50 text-yellow-600 border-yellow-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
          <span className={`w-1.5 h-1.5 rounded-full mr-2 ${lead.status === LeadStatus.UNDER_VERIFICATION ? 'bg-yellow-500 animate-pulse' : 'bg-current'}`}></span>
          {lead.status}
        </div>
      </div>

      <div className="mb-10 bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
        <div className="flex items-center justify-between w-full max-w-4xl mx-auto relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 z-0"></div>
          {trackerSteps.map((step, index) => (
            <div key={step.label} className="flex flex-col items-center relative z-10 w-24">
              <div className={`w-8 h-8 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${step.active ? 'bg-blue-600 border-blue-100 text-white shadow-lg shadow-blue-100' : 'bg-white border-slate-100 text-slate-200'}`}>
                {step.active ? <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg> : <span className="text-[10px] font-black">{index + 1}</span>}
              </div>
              <p className={`mt-3 text-[9px] font-black uppercase tracking-widest text-center ${step.active ? 'text-blue-600' : 'text-slate-300'}`}>{step.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="max-w-[1200px] mx-auto space-y-8">
        
        {/* Top Grid: Lead Profile and Compliance Check Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center"><span className="w-3 h-3 bg-indigo-600 rounded mr-3"></span>Lead Profile Summary</h3>
                {isCorrectionRequired && isEmployee && !isEditing && (
                  <button onClick={handleStartEdit} className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-4 py-1.5 rounded-xl hover:bg-indigo-100 transition-colors animate-pulse shadow-lg shadow-indigo-100">Modify Data (Required)</button>
                )}
                {isEditing && (
                  <div className="flex space-x-2">
                    <button onClick={handleCancelEdit} className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4 py-1.5">Cancel</button>
                    <button onClick={handleSaveEdit} className="text-[10px] font-black text-white uppercase tracking-widest bg-indigo-600 px-4 py-1.5 rounded-xl">Save & Submit for Re-Vetting</button>
                  </div>
                )}
              </div>
              <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-y-8 gap-x-12">
                <div className="space-y-1">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Applicant Contact</p>
                  {isEditing ? <input name="mobile1" value={editForm.mobile1} onChange={handleInputChange} className={editInputClass} placeholder="Mobile" /> : <p className="text-sm font-bold text-slate-800">{lead.mobile1}</p>}
                  {!isEditing && <p className="text-[10px] font-mono text-slate-500 uppercase">{lead.panNumber} / {lead.aadhaarNumber}</p>}
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Loan Product</p>
                  {isEditing ? (
                    <>
                      <select name="loanType" value={editForm.loanType} onChange={handleInputChange} className={editInputClass}>
                        <option value="">Select Type</option>
                        {allLoanTypes.map(lt => <option key={lt.id} value={lt.name}>{lt.name}</option>)}
                      </select>
                      <select name="subLoanType" value={editForm.subLoanType} onChange={handleInputChange} className={`${editInputClass} mt-1`}>
                        <option value="">Select Sub-Type</option>
                        {allSubLoanTypes.map(st => <option key={st.id} value={st.name}>{st.name}</option>)}
                      </select>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-bold text-slate-800">{lead.loanType}</p>
                      <p className="text-[10px] text-indigo-600 font-bold uppercase">{lead.subLoanType}</p>
                    </>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Principal Requested</p>
                  {isEditing ? <input name="requestedAmount" type="number" value={editForm.requestedAmount} onChange={handleInputChange} className={editInputClass} /> : <p className="text-lg font-black text-indigo-600">₹{lead.requestedAmount.toLocaleString()}</p>}
                </div>
              </div>
            </div>

            {/* Partner Dispatch Module - CENTERED (Only for Admins when Approved or Sent to Bank) */}
            {isAdmin && (lead.status === LeadStatus.APPROVED || lead.status === LeadStatus.SENT_TO_BANK) && (
              <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
                <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/20 flex items-center">
                  <span className="w-5 h-5 bg-blue-600 rounded-lg flex items-center justify-center text-white text-[10px] mr-3">🚀</span>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em]">Partner Dispatch Module</h3>
                </div>
                <div className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    <div className="space-y-6">
                      <div>
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Lending Partner Selection</label>
                        <select 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-[right_0.5rem_center] bg-no-repeat"
                          value={dispatchData.selectedBankId || ''}
                          disabled={lead.status === LeadStatus.SENT_TO_BANK}
                          onChange={(e) => {
                            const bank = eligibleBanks.find(b => b.id === e.target.value);
                            setDispatchData({
                              ...dispatchData,
                              selectedBankId: e.target.value,
                              selectedBankName: bank?.name || '',
                              selectedManagerId: '',
                              managerName: '',
                              managerMobile: ''
                            });
                          }}
                        >
                          <option value="">Choose Bank Partner</option>
                          {eligibleBanks.map(bank => (
                            <option key={bank.id} value={bank.id}>{bank.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Assign Bank Manager</label>
                        <select 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-[right_0.5rem_center] bg-no-repeat"
                          value={dispatchData.selectedManagerId || ''}
                          disabled={!dispatchData.selectedBankId || lead.status === LeadStatus.SENT_TO_BANK}
                          onChange={(e) => {
                            const manager = availableManagers.find(m => m.id === e.target.value);
                            setDispatchData({
                              ...dispatchData,
                              selectedManagerId: e.target.value,
                              managerName: manager?.name || '',
                              managerMobile: manager?.mobile || ''
                            });
                          }}
                        >
                          <option value="">Choose Official Manager</option>
                          {availableManagers.map(manager => (
                            <option key={manager.id} value={manager.id}>{manager.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Primary Mobile Contact (Direct Edit)</label>
                        <input 
                          type="tel"
                          placeholder="10-digit number"
                          disabled={lead.status === LeadStatus.SENT_TO_BANK}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                          value={dispatchData.managerMobile || lead.bankManagerMobile || ''}
                          onChange={(e) => setDispatchData({...dispatchData, managerMobile: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div>
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Application Snapshot (Read-only)</label>
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-3">
                          <div className="flex justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">PRODUCT</span>
                            <span className="text-[10px] font-black text-slate-800 uppercase">{lead.loanType}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">SUB-TYPE</span>
                            <span className="text-[10px] font-black text-slate-800 uppercase">{lead.subLoanType}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">PRINCIPAL</span>
                            <span className="text-[10px] font-black text-blue-600">₹{lead.requestedAmount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">BRANCH</span>
                            <span className="text-[10px] font-black text-slate-800 uppercase">{lead.branch}</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Internal Dispatch Remarks</label>
                        <textarea 
                          placeholder="Optional notes for bank partner..."
                          disabled={lead.status === LeadStatus.SENT_TO_BANK}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none disabled:opacity-50"
                          value={dispatchData.remarks}
                          onChange={(e) => setDispatchData({...dispatchData, remarks: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="pt-6 border-t border-slate-50 flex justify-end">
                    <button 
                      onClick={handleDispatch}
                      disabled={lead.status === LeadStatus.SENT_TO_BANK}
                      className={`px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center ${
                        lead.status === LeadStatus.SENT_TO_BANK ? 'bg-indigo-50 text-indigo-400 shadow-none cursor-not-allowed' : 'bg-slate-900 hover:bg-black text-white shadow-slate-100'
                      }`}
                    >
                      <span className="mr-3">{lead.status === LeadStatus.SENT_TO_BANK ? '✓' : '📤'}</span> {lead.status === LeadStatus.SENT_TO_BANK ? 'Dispatched to Bank' : 'Dispatch WhatsApp Sequence'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Operational Audit Trail */}
            <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/20">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-[0.3em] italic">Operational Audit Trail</h3>
              </div>
              <div className="p-8 max-h-[500px] overflow-y-auto custom-scrollbar">
                <div className="space-y-6">
                  {lead.comments.slice().reverse().map((c, i) => (
                    <div key={i} className="flex gap-6 items-start pb-6 border-b border-slate-50 last:border-0 animate-in fade-in duration-300">
                      <div className="text-[9px] font-black text-slate-300 uppercase w-32 shrink-0 pt-1">
                        {new Date(c.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-700 leading-tight mb-1">{c.text}</p>
                        <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest">{c.user} • {c.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar: Compliance Check */}
          <div className="lg:col-span-4 space-y-8 sticky top-24">
            <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/20 flex items-center justify-between">
                <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.2em]">Compliance Check</h3>
                {isVerificationActive && (
                  <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded animate-pulse">Live Vetting</span>
                )}
              </div>
              
              <div className="p-6 space-y-6">
                  {!isVerificationActive && !isVerificationFinished && isManager && !isCorrectionRequired && lead.status !== LeadStatus.VERIFIED && lead.status !== LeadStatus.REJECTED && (
                    <button onClick={startVerification} className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-[1.25rem] text-[11px] uppercase tracking-widest shadow-xl shadow-blue-200 transition-all active:scale-[0.98]">Begin Verification Process</button>
                  )}

                  {(isVerificationActive || isVerificationFinished) && (
                    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                      <div className="mb-4">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Mandatory Verification</p>
                        <div className="space-y-2">
                          {mandatoryItems.map(item => (
                            <ChecklistItem 
                              key={item.id} 
                              item={item.name} 
                              isChecked={!!lead.checklist[item.name]}
                              canToggle={isManager && isVerificationActive}
                              onToggle={() => toggleChecklistItem(item.name)}
                              mandatory 
                            />
                          ))}
                        </div>
                      </div>
                      
                      {isBT && (
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Balance Transfer Specific</p>
                          <div className="space-y-2">
                            {conditionalItems.map(item => (
                              <ChecklistItem 
                                key={item.id} 
                                item={item.name} 
                                isChecked={!!lead.checklist[item.name]}
                                canToggle={isManager && isVerificationActive}
                                onToggle={() => toggleChecklistItem(item.name)}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {isVerificationActive && isManager && (
                    <div className="pt-6 space-y-4 border-t border-slate-50">
                      <button 
                        disabled={!isChecklistComplete} 
                        onClick={() => { setModalType('VERIFY'); setIsModalOpen(true); }} 
                        className={`w-full py-5 font-black rounded-[1.25rem] text-[11px] uppercase tracking-widest shadow-xl transition-all flex items-center justify-center space-x-2 ${
                          isChecklistComplete ? 'bg-slate-900 hover:bg-black text-white shadow-slate-200' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {isChecklistComplete ? '✓ Complete Vetting Process' : 'Pending Mandatory Items'}
                      </button>
                      <button 
                        onClick={() => { setModalType('CORRECTION'); setIsModalOpen(true); }} 
                        className="w-full py-4 bg-white border border-orange-200 text-orange-600 font-black rounded-[1.25rem] text-[10px] uppercase tracking-widest hover:bg-orange-50 transition-all"
                      >
                        Return for Correction
                      </button>
                    </div>
                  )}

                  {lead.status === LeadStatus.VERIFIED && (
                    <div className="space-y-4 animate-in fade-in duration-500">
                      <div className="p-4 bg-green-50 border border-green-100 rounded-2xl">
                        <p className="text-[10px] font-black text-green-700 uppercase tracking-widest text-center">✓ Application Compliance Verified</p>
                      </div>
                      
                      {(isAdmin || isManager) && (
                        <div className="pt-4 space-y-3 border-t border-slate-50">
                          <button 
                            onClick={() => { setModalType('APPROVE'); setIsModalOpen(true); }}
                            className="w-full py-5 bg-green-600 hover:bg-green-700 text-white font-black rounded-[1.25rem] text-[11px] uppercase tracking-widest shadow-xl shadow-green-100 transition-all active:scale-95"
                          >
                            Approve Application
                          </button>
                          <button 
                            onClick={() => { setModalType('REJECT'); setIsModalOpen(true); }}
                            className="w-full py-4 bg-white border border-red-200 text-red-600 font-black rounded-[1.25rem] text-[10px] uppercase tracking-widest hover:bg-red-50 transition-all"
                          >
                            Reject Application
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {lead.status === LeadStatus.APPROVED && (
                     <div className="space-y-4 animate-in zoom-in duration-300">
                        <div className="p-5 bg-blue-600 rounded-2xl shadow-xl shadow-blue-100 text-center">
                           <p className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Application Approved</p>
                           <p className="text-[9px] font-bold text-blue-200 mt-1 uppercase">Ready for Bank Submission</p>
                        </div>
                     </div>
                  )}

                  {lead.status === LeadStatus.SENT_TO_BANK && (
                     <div className="p-5 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-100 text-center animate-in zoom-in duration-300">
                        <p className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Sent to {lead.selectedBank}</p>
                        <p className="text-[9px] font-bold text-indigo-200 mt-1 uppercase">Manager: {lead.bankManagerName}</p>
                     </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetail;

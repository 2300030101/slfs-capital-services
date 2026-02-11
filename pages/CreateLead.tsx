
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLeads } from '../context/LeadContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { STATES } from '../constants';

const FormRow = ({ label, required, error, children }: { label: string, required?: boolean, error?: string, children?: React.ReactNode }) => (
  <div className="flex flex-col md:flex-row md:items-start py-4 border-b border-gray-50 last:border-0">
    <label className="w-full md:w-1/3 text-sm font-semibold text-slate-700 mb-2 md:mb-0 pt-2.5">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="w-full md:w-2/3">
      {children}
      {error && <p className="text-[10px] text-red-500 font-bold mt-1 uppercase tracking-wider">{error}</p>}
    </div>
  </div>
);

const SectionHeader = ({ title }: { title: string }) => (
  <div className="mt-8 mb-4">
    <h3 className="text-[11px] font-black text-blue-600 uppercase tracking-[0.15em] flex items-center">
      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
      {title}
    </h3>
    <div className="h-[1px] bg-slate-100 w-full mt-3"></div>
  </div>
);

const CreateLead: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addLead } = useLeads();
  const { allLoanTypes, allSubLoanTypes, allBranches, loading } = useSettings();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-sm font-bold text-slate-400 uppercase tracking-widest">Loading Loan Options...</p>
      </div>
    );
  }

  const [formData, setFormData] = useState({
    leadType: 'Fresh' as 'Fresh' | 'Re-login' | 'BT',
    applicantName: '',
    panNumber: '',
    aadhaarNumber: '',
    employmentType: '',
    mobile1: '',
    mobile2: '',
    address: '',
    coApplicantName: '',
    coApplicantPan: '',
    coApplicantAadhaar: '',
    coApplicantMobile1: '',
    coApplicantMobile2: '',
    leadSource: 'Direct' as 'Direct' | 'Reference' | 'Walk-in' | 'Telecalling' | 'Digital',
    generatorMobile: '',
    loanType: '',
    subLoanType: '',
    requestedAmount: '',
    pinCode: '',
    state: ''
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'loanType' ? { subLoanType: '' } : {})
    }));
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const isMandatoryMobileValid = (num: string) => /^\d{10}$/.test(num);
  const isPanValid = (pan: string) => /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.trim().toUpperCase());
  const isAadhaarValid = (aadhaar: string) => /^\d{12}$/.test(aadhaar.trim());
  const isPinValid = (pin: string) => /^\d{6}$/.test(pin.trim());

  const getErrors = () => {
    const errors: Record<string, string> = {};
    if (!formData.applicantName) errors.applicantName = 'Name is required';
    if (!formData.panNumber) errors.panNumber = 'PAN is required';
    else if (!isPanValid(formData.panNumber)) errors.panNumber = 'Format: ABCDE1234F';
    if (!formData.aadhaarNumber) errors.aadhaarNumber = 'Aadhaar is required';
    else if (!isAadhaarValid(formData.aadhaarNumber)) errors.aadhaarNumber = 'Exactly 12 digits required';
    if (!formData.employmentType) errors.employmentType = 'Employment type is required';
    if (!formData.mobile1) errors.mobile1 = 'Mobile is required';
    else if (!isMandatoryMobileValid(formData.mobile1)) errors.mobile1 = 'Exactly 10 digits required';

    // Optional co-applicant mobile validation
    if (formData.coApplicantMobile1 && !isMandatoryMobileValid(formData.coApplicantMobile1)) {
      errors.coApplicantMobile1 = 'Exactly 10 digits required if provided';
    }

    if (!formData.generatorMobile) errors.generatorMobile = 'Generator mobile required';
    else if (!isMandatoryMobileValid(formData.generatorMobile)) errors.generatorMobile = 'Exactly 10 digits required';
    if (!formData.loanType) errors.loanType = 'Select loan type';
    if (!formData.subLoanType) errors.subLoanType = 'Select sub loan type';
    if (!formData.requestedAmount || Number(formData.requestedAmount) <= 0) errors.requestedAmount = 'Valid amount required';
    if (!formData.pinCode) errors.pinCode = 'PIN code required';
    else if (!isPinValid(formData.pinCode)) errors.pinCode = 'Exactly 6 digits required';
    if (!formData.state) errors.state = 'Select state';
    return errors;
  };

  const errors = getErrors();
  const isFormValid = Object.keys(errors).length === 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const allTouched: Record<string, boolean> = {};
    Object.keys(formData).forEach(k => allTouched[k] = true);
    setTouched(allTouched);

    if (!isFormValid) {
      const firstErrorField = Object.keys(errors)[0];
      alert(`Validation error in ${firstErrorField}: ${errors[firstErrorField]}`);
      return;
    }

    const assignedBranch = (user?.branch && allBranches.some(b => b.name === user.branch)) ? user.branch : (allBranches[0]?.name || 'Default');

    addLead({
      ...formData,
      panNumber: formData.panNumber.trim().toUpperCase(),
      coApplicantPan: formData.coApplicantPan.trim().toUpperCase(),
      aadhaarNumber: formData.aadhaarNumber.trim(),
      pinCode: formData.pinCode.trim(),
      requestedAmount: Number(formData.requestedAmount),
      branch: assignedBranch,
      createdBy: user?.id || 'Unknown'
    });

    alert('Application logged successfully. Lead ID generated.');
    navigate('/leads');
  };

  const getInputClasses = (name: string) => {
    const base = "w-full px-4 py-2.5 bg-white border rounded-lg focus:ring-2 outline-none transition-all text-sm font-medium placeholder:text-slate-300";
    const status = touched[name] && errors[name]
      ? "border-red-500 focus:ring-red-200 text-red-900"
      : "border-slate-200 focus:ring-blue-500 focus:border-blue-500 text-slate-800";
    return `${base} ${status}`;
  };

  const getSelectClasses = (name: string) => {
    const base = "w-full px-4 py-2.5 bg-white border rounded-lg focus:ring-2 outline-none transition-all text-sm font-medium appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-[right_0.5rem_center] bg-no-repeat";
    const status = touched[name] && errors[name]
      ? "border-red-500 focus:ring-red-200 text-red-700"
      : "border-slate-200 focus:ring-blue-500 text-slate-700";
    return `${base} ${status}`;
  };

  // Filter sub loans based on selected loan type from global settings
  const filteredSubLoans = allSubLoanTypes.filter(s =>
    s.active && s.parentLoanType === formData.loanType
  );

  return (
    <div className="max-w-4xl mx-auto pb-24 animate-in fade-in duration-700">
      <div className="mb-10 px-4">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Generate New Lead</h1>
        <p className="text-sm font-medium text-slate-400 mt-1">Initialize a new loan application process.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-[1.5rem] shadow-xl p-8 md:p-12">
        <SectionHeader title="LEAD DETAILS" />
        <FormRow label="Lead Type" required error={touched.leadType ? errors.leadType : undefined}>
          <select name="leadType" value={formData.leadType} onChange={handleChange} onBlur={() => handleBlur('leadType')} className={getSelectClasses('leadType')}>
            <option value="Fresh">Fresh</option>
            <option value="Re-login">Re-login</option>
            <option value="BT">BT (Balance Transfer)</option>
          </select>
        </FormRow>

        <SectionHeader title="APPLICANT DETAILS" />
        <FormRow label="Applicant Full Name" required error={touched.applicantName ? errors.applicantName : undefined}>
          <input name="applicantName" value={formData.applicantName} onChange={handleChange} onBlur={() => handleBlur('applicantName')} placeholder="Enter Applicant Name" className={getInputClasses('applicantName')} />
        </FormRow>
        <FormRow label="PAN Number" required error={touched.panNumber ? errors.panNumber : undefined}>
          <input name="panNumber" value={formData.panNumber} onChange={handleChange} onBlur={() => handleBlur('panNumber')} maxLength={10} placeholder="ABCDE1234F" className={`${getInputClasses('panNumber')} uppercase font-mono`} />
        </FormRow>
        <FormRow label="Aadhaar Number" required error={touched.aadhaarNumber ? errors.aadhaarNumber : undefined}>
          <input name="aadhaarNumber" value={formData.aadhaarNumber} onChange={handleChange} onBlur={() => handleBlur('aadhaarNumber')} maxLength={12} placeholder="12 Digit Aadhaar Number" className={getInputClasses('aadhaarNumber')} />
        </FormRow>
        <FormRow label="Employment Type" required error={touched.employmentType ? errors.employmentType : undefined}>
          <select name="employmentType" value={formData.employmentType} onChange={handleChange} onBlur={() => handleBlur('employmentType')} className={getSelectClasses('employmentType')}>
            <option value="">Select Employment Type</option>
            <option value="Salaried">Salaried</option>
            <option value="Self-Employed (Business)">Self-Employed (Business)</option>
            <option value="Self-Employed (Professional)">Self-Employed (Professional)</option>
          </select>
        </FormRow>
        <FormRow label="Primary Mobile" required error={touched.mobile1 ? errors.mobile1 : undefined}>
          <input name="mobile1" value={formData.mobile1} onChange={handleChange} onBlur={() => handleBlur('mobile1')} type="tel" maxLength={10} placeholder="Enter Mobile Number 1" className={getInputClasses('mobile1')} />
        </FormRow>
        <FormRow label="Address">
          <textarea name="address" value={formData.address} onChange={handleChange} placeholder="Full Communication Address" className={`${getInputClasses('address')} min-h-[100px] resize-none`} />
        </FormRow>

        <SectionHeader title="CO-APPLICANT DETAILS" />
        <FormRow label="Co-Applicant Name" error={touched.coApplicantName ? errors.coApplicantName : undefined}>
          <input name="coApplicantName" value={formData.coApplicantName} onChange={handleChange} onBlur={() => handleBlur('coApplicantName')} placeholder="Enter Co-Applicant Name" className={getInputClasses('coApplicantName')} />
        </FormRow>
        <FormRow label="Co-Applicant Mobile Number" error={touched.coApplicantMobile1 ? errors.coApplicantMobile1 : undefined}>
          <input name="coApplicantMobile1" value={formData.coApplicantMobile1} onChange={handleChange} onBlur={() => handleBlur('coApplicantMobile1')} type="tel" maxLength={10} placeholder="Enter Co-Applicant Mobile Number" className={getInputClasses('coApplicantMobile1')} />
        </FormRow>

        <SectionHeader title="SOURCE DETAILS" />
        <FormRow label="Lead Source" required error={touched.leadSource ? errors.leadSource : undefined}>
          <select name="leadSource" value={formData.leadSource} onChange={handleChange} onBlur={() => handleBlur('leadSource')} className={getSelectClasses('leadSource')}>
            <option value="Direct">Direct</option>
            <option value="Reference">Reference</option>
            <option value="Walk-in">Walk-in</option>
            <option value="Telecalling">Telecalling</option>
            <option value="Digital">Digital</option>
          </select>
        </FormRow>
        <FormRow label="Lead Generator Mobile" required error={touched.generatorMobile ? errors.generatorMobile : undefined}>
          <input name="generatorMobile" type="tel" maxLength={10} value={formData.generatorMobile} onChange={handleChange} onBlur={() => handleBlur('generatorMobile')} placeholder="Enter Lead Generator Mobile" className={getInputClasses('generatorMobile')} />
        </FormRow>

        <SectionHeader title="LOAN DETAILS" />
        <FormRow label="Loan Type" required error={touched.loanType ? errors.loanType : undefined}>
          <select name="loanType" value={formData.loanType} onChange={handleChange} onBlur={() => handleBlur('loanType')} className={getSelectClasses('loanType')}>
            <option value="">Select Loan Type</option>
            {allLoanTypes.map(lt => <option key={lt.id} value={lt.name}>{lt.name}</option>)}
          </select>
        </FormRow>
        <FormRow label="Sub Loan Type" required error={touched.subLoanType ? errors.subLoanType : undefined}>
          <select name="subLoanType" value={formData.subLoanType} onChange={handleChange} onBlur={() => handleBlur('subLoanType')} className={getSelectClasses('subLoanType')} disabled={!formData.loanType}>
            <option value="">Select Sub Loan Type</option>
            {filteredSubLoans.map(st => <option key={st.id} value={st.name}>{st.name}</option>)}
          </select>
        </FormRow>
        <FormRow label="Requested Amount" required error={touched.requestedAmount ? errors.requestedAmount : undefined}>
          <input name="requestedAmount" type="number" value={formData.requestedAmount} onChange={handleChange} onBlur={() => handleBlur('requestedAmount')} placeholder="Enter Requested Amount" className={getInputClasses('requestedAmount')} />
        </FormRow>

        <SectionHeader title="LOCATION" />
        <FormRow label="PIN Code" required error={touched.pinCode ? errors.pinCode : undefined}>
          <input name="pinCode" value={formData.pinCode} onChange={handleChange} onBlur={() => handleBlur('pinCode')} maxLength={6} placeholder="6 Digit PIN Code" className={getInputClasses('pinCode')} />
        </FormRow>
        <FormRow label="State" required error={touched.state ? errors.state : undefined}>
          <select name="state" value={formData.state} onChange={handleChange} onBlur={() => handleBlur('state')} className={getSelectClasses('state')}>
            <option value="">Select State</option>
            {STATES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </FormRow>
        <FormRow label="Branch (Auto-assigned)">
          <div className="px-4 py-2.5 bg-gray-50 border border-slate-100 rounded-lg text-slate-500 font-bold text-sm">
            {user?.branch || (allBranches[0]?.name || 'N/A')}
          </div>
        </FormRow>

        <div className="flex flex-col items-center mt-12 pt-8 border-t border-gray-100">
          <button type="submit" className={`w-full md:w-auto px-12 py-4 rounded-xl font-black text-sm uppercase tracking-widest transition-all active:scale-[0.98] ${isFormValid ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 hover:bg-blue-700 hover:-translate-y-0.5' : 'bg-slate-200 text-slate-400 cursor-pointer'}`}>
            Create Lead
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateLead;

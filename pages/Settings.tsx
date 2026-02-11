
import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { BankType, ProcessingSpeed, PartnerBank, BankManager } from '../types';

const SettingItem: React.FC<{ item: any, onDelete?: (id: string) => void }> = ({ item, onDelete }) => (
  <div className={`p-4 bg-white border rounded-2xl flex items-center justify-between shadow-sm transition-all border-slate-100 hover:border-slate-200`}>
    <div className="flex flex-col">
      <span className="font-bold text-slate-800 text-sm">{item.name}</span>
      {item.parentLoanType && <span className="text-[10px] text-slate-400 font-bold uppercase">{item.parentLoanType}</span>}
      {item.mobile && <span className="text-[10px] text-blue-600 font-bold">{item.mobile}</span>}
    </div>
    {onDelete && (
      <button
        onClick={() => onDelete(item.id)}
        className="text-[10px] font-black text-red-400 hover:text-red-600 uppercase tracking-widest px-2 py-1 transition-colors"
      >
        Remove
      </button>
    )}
  </div>
);

const Settings: React.FC = () => {
  const {
    allLoanTypes, addLoanType, deleteLoanType,
    allSubLoanTypes, addSubLoanType, deleteSubLoanType,
    allBranches, addBranch, deleteBranch,
    allChecklistItems, addChecklistItem, deleteChecklistItem,
    allPartnerBanks, addPartnerBank, updatePartnerBank, deletePartnerBank,
    allBankManagers, addBankManager, updateBankManager, deleteBankManager,
    systemConfig, updateSystemConfig, loading
  } = useSettings();

  const [activeTab, setActiveTab] = useState('loans');
  const [isAdding, setIsAdding] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [selectedParentLoan, setSelectedParentLoan] = useState('');

  // Bank Form State
  const [bankForm, setBankForm] = useState<Omit<PartnerBank, 'id'>>({
    name: '',
    type: BankType.PRIVATE,
    loanCategories: [],
    subLoanTypes: [],
    speedTag: ProcessingSpeed.NORMAL,
    isRecommended: false,
    active: true
  });

  // Manager Form State
  const [managerForm, setManagerForm] = useState<Omit<BankManager, 'id'>>({
    name: '',
    mobile: '',
    bankId: '',
    loanCategories: [],
    active: true
  });

  const handleAddItem = async (type: string) => {
    if (type === 'bank') {
      if (!bankForm.name) return;
      await addPartnerBank(bankForm);
      setBankForm({ name: '', type: BankType.PRIVATE, loanCategories: [], subLoanTypes: [], speedTag: ProcessingSpeed.NORMAL, isRecommended: false, active: true });
    } else if (type === 'manager') {
      if (!managerForm.name || !managerForm.bankId) return;
      await addBankManager(managerForm);
      setManagerForm({ name: '', mobile: '', bankId: '', loanCategories: [], active: true });
    } else if (newItemName.trim()) {
      if (type === 'loan') await addLoanType(newItemName);
      else if (type === 'sub-loan') {
        if (!selectedParentLoan) { alert('Please select a parent Loan Type'); return; }
        await addSubLoanType(newItemName, selectedParentLoan);
      }
      else if (type === 'branch') await addBranch(newItemName);
      else if (type === 'doc-mandatory') await addChecklistItem(newItemName, true);
      else if (type === 'doc-conditional') await addChecklistItem(newItemName, false);
      setNewItemName('');
    }
    setIsAdding(null);
  };

  const tabs = [
    { id: 'overview', label: 'Product Overview', icon: '📊' },
    { id: 'branches', label: 'Branch Network', icon: '📍' },
    { id: 'system', label: 'System Controls', icon: '🛠' },
    { id: 'loans', label: 'Loans', icon: '📁' },
    { id: 'sub-loans', label: 'Sub Loans', icon: '📑' },
    { id: 'banks', label: 'Partner Banks', icon: '🏦' },
    { id: 'managers', label: 'Bank Managers', icon: '👤' },
    { id: 'documents', label: 'Documents', icon: '📄' },
  ];

  const InputClass = "w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-sm font-bold text-slate-400 uppercase tracking-widest">Accessing Master Data...</span>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500 max-w-5xl mx-auto pb-20">
      <div className="mb-10">
        <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center">
          <span className="mr-3">⚙️</span> Settings & Master Data
        </h1>
        <p className="text-sm font-medium text-slate-400 mt-1">Manage system expansion and global operational rules.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-64 space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setIsAdding(null); }}
              className={`w-full flex items-center space-x-3 p-4 rounded-2xl font-bold text-sm transition-all ${activeTab === tab.id ? 'bg-slate-900 text-white shadow-xl' : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100'
                }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm min-h-[500px]">
          {activeTab === 'banks' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Partner Banks</h3>
                <button onClick={() => setIsAdding('bank')} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase shadow-lg shadow-blue-100">Add Bank</button>
              </div>

              {isAdding === 'bank' && (
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 mb-6 space-y-6 animate-in slide-in-from-top-4 duration-300">
                  <div className="grid grid-cols-2 gap-4">
                    <input placeholder="Bank Name" className={InputClass} value={bankForm.name} onChange={e => setBankForm({ ...bankForm, name: e.target.value })} />
                    <select className={InputClass} value={bankForm.type} onChange={e => setBankForm({ ...bankForm, type: e.target.value as BankType })}>
                      {Object.values(BankType).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase text-slate-400">Supported Loan Categories</label>
                    <div className="flex flex-wrap gap-2">
                      {allLoanTypes.map(lt => (
                        <button
                          key={lt.id}
                          type="button"
                          onClick={() => {
                            const newCategories = bankForm.loanCategories.includes(lt.name)
                              ? bankForm.loanCategories.filter(c => c !== lt.name)
                              : [...bankForm.loanCategories, lt.name];
                            setBankForm({
                              ...bankForm,
                              loanCategories: newCategories,
                              // Also filter out sub-loans if category is removed
                              subLoanTypes: bankForm.subLoanTypes.filter(slt => {
                                const sub = allSubLoanTypes.find(x => x.name === slt);
                                return sub && newCategories.includes(sub.parentLoanType);
                              })
                            });
                          }}
                          className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition-all ${bankForm.loanCategories.includes(lt.name) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200'}`}
                        >
                          {lt.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {bankForm.loanCategories.length > 0 && (
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase text-slate-400">Supported Sub-Loan Types</label>
                      <div className="flex flex-wrap gap-2">
                        {allSubLoanTypes.filter(slt => bankForm.loanCategories.includes(slt.parentLoanType)).map(slt => (
                          <button
                            key={slt.id}
                            type="button"
                            onClick={() => setBankForm({
                              ...bankForm,
                              subLoanTypes: bankForm.subLoanTypes.includes(slt.name)
                                ? bankForm.subLoanTypes.filter(c => c !== slt.name)
                                : [...bankForm.subLoanTypes, slt.name]
                            })}
                            className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition-all ${bankForm.subLoanTypes.includes(slt.name) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}`}
                          >
                            {slt.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end space-x-2">
                    <button onClick={() => setIsAdding(null)} className="px-4 py-2 rounded-xl text-[10px] font-black uppercase text-slate-400">Cancel</button>
                    <button onClick={() => handleAddItem('bank')} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase">Save Bank</button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {allPartnerBanks.map(bank => (
                  <div key={bank.id} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-slate-200 transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm">{bank.name}</h4>
                        <span className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{bank.type}</span>
                      </div>
                      <button onClick={async () => await deletePartnerBank(bank.id)} className="text-red-400 hover:text-red-600 text-[10px] font-black uppercase">Delete</button>
                    </div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase truncate">Categories: {bank.loanCategories.join(', ')}</p>
                    <p className="text-[9px] text-slate-300 font-bold uppercase truncate mt-1">Sub-Loans: {bank.subLoanTypes.length > 0 ? bank.subLoanTypes.join(', ') : 'All'}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'managers' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Bank Managers</h3>
                <button onClick={() => setIsAdding('manager')} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase shadow-lg shadow-blue-100">Add Manager</button>
              </div>

              {isAdding === 'manager' && (
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 mb-6 space-y-4 animate-in slide-in-from-top-4 duration-300">
                  <div className="grid grid-cols-2 gap-4">
                    <input placeholder="Full Name" className={InputClass} value={managerForm.name} onChange={e => setManagerForm({ ...managerForm, name: e.target.value })} />
                    <input placeholder="Mobile Number" className={InputClass} value={managerForm.mobile} onChange={e => setManagerForm({ ...managerForm, mobile: e.target.value })} />
                  </div>
                  <select className={InputClass} value={managerForm.bankId} onChange={e => setManagerForm({ ...managerForm, bankId: e.target.value })}>
                    <option value="">Select Bank</option>
                    {allPartnerBanks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>

                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase text-slate-400">Assigned Loan Categories</label>
                    <div className="flex flex-wrap gap-2">
                      {allLoanTypes.map(lt => (
                        <button
                          key={lt.id}
                          type="button"
                          onClick={() => setManagerForm({
                            ...managerForm,
                            loanCategories: managerForm.loanCategories.includes(lt.name)
                              ? managerForm.loanCategories.filter(c => c !== lt.name)
                              : [...managerForm.loanCategories, lt.name]
                          })}
                          className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition-all ${managerForm.loanCategories.includes(lt.name) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200'}`}
                        >
                          {lt.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2">
                    <button onClick={() => setIsAdding(null)} className="px-4 py-2 rounded-xl text-[10px] font-black uppercase text-slate-400">Cancel</button>
                    <button onClick={() => handleAddItem('manager')} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase">Save Manager</button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {allBankManagers.map(manager => {
                  const bank = allPartnerBanks.find(b => b.id === manager.bankId);
                  return (
                    <div key={manager.id} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-slate-200 transition-all">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">{manager.name}</h4>
                          <p className="text-[10px] font-bold text-blue-600">{manager.mobile}</p>
                        </div>
                        <button onClick={async () => await deleteBankManager(manager.id)} className="text-red-400 hover:text-red-600 text-[10px] font-black uppercase">Delete</button>
                      </div>
                      <p className="text-[9px] font-black uppercase text-slate-400">Bank: {bank?.name || 'Unknown'}</p>
                      <p className="text-[9px] text-slate-300 font-bold uppercase truncate mt-1">Expertise: {manager.loanCategories.join(', ')}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {['overview', 'branches', 'system', 'loans', 'sub-loans', 'documents'].includes(activeTab) && (
            <div className="space-y-6">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <h2 className="text-xl font-black text-slate-800">Master Catalog</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allLoanTypes.map(lt => <SettingItem key={lt.id} item={lt} />)}
                  </div>
                </div>
              )}
              {activeTab === 'loans' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Loans Configuration</h3>
                    {isAdding === 'loan' ? (
                      <div className="flex items-center space-x-2">
                        <input className={InputClass} value={newItemName} onChange={e => setNewItemName(e.target.value)} />
                        <button onClick={() => handleAddItem('loan')} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-[10px] font-black">Save</button>
                      </div>
                    ) : (
                      <button onClick={() => setIsAdding('loan')} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase">Add Custom Label</button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allLoanTypes.map(lt => <SettingItem key={lt.id} item={lt} onDelete={async (id) => await deleteLoanType(id)} />)}
                  </div>
                </div>
              )}
              {activeTab === 'sub-loans' && (
                <div className="space-y-10">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Sub-Loans Configuration</h3>
                    {isAdding === 'sub-loan' ? (
                      <div className="flex items-center space-x-2">
                        <select className={InputClass} value={selectedParentLoan} onChange={e => setSelectedParentLoan(e.target.value)}>
                          <option value="">Parent Loan</option>
                          {allLoanTypes.map(lt => <option key={lt.id} value={lt.name}>{lt.name}</option>)}
                        </select>
                        <input className={InputClass} value={newItemName} onChange={e => setNewItemName(e.target.value)} />
                        <button onClick={() => handleAddItem('sub-loan')} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-[10px] font-black">Save</button>
                      </div>
                    ) : (
                      <button onClick={() => setIsAdding('sub-loan')} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase">Add Custom Label</button>
                    )}
                  </div>
                  {allLoanTypes.map(lt => {
                    const subs = allSubLoanTypes.filter(s => s.parentLoanType === lt.name);
                    if (subs.length === 0) return null;
                    return (
                      <div key={lt.id} className="space-y-3">
                        <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] bg-blue-50/50 px-3 py-1 rounded inline-block">{lt.name}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {subs.map(slt => <SettingItem key={slt.id} item={slt} onDelete={deleteSubLoanType} />)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {activeTab === 'branches' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Branch Network</h3>
                    {isAdding === 'branch' ? (
                      <div className="flex items-center space-x-2">
                        <input className={InputClass} value={newItemName} onChange={e => setNewItemName(e.target.value)} />
                        <button onClick={() => handleAddItem('branch')} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-[10px] font-black">Save</button>
                      </div>
                    ) : (
                      <button onClick={() => setIsAdding('branch')} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase">Add Branch</button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allBranches.map(br => <SettingItem key={br.id} item={br} onDelete={deleteBranch} />)}
                  </div>
                </div>
              )}
              {activeTab === 'documents' && (
                <div className="space-y-12">
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Mandatory Documents</h3>
                      {isAdding === 'doc-mandatory' ? (
                        <div className="flex items-center space-x-2">
                          <input className={InputClass} value={newItemName} onChange={e => setNewItemName(e.target.value)} />
                          <button onClick={() => handleAddItem('doc-mandatory')} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-[10px] font-black">Save</button>
                        </div>
                      ) : (
                        <button onClick={() => setIsAdding('doc-mandatory')} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase">Add Label</button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {allChecklistItems.filter(i => i.mandatory).map(item => <SettingItem key={item.id} item={item} onDelete={deleteChecklistItem} />)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;

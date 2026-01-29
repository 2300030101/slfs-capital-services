
import React, { useState } from 'react';
import { useUsers } from '../context/UserContext';
import { UserRole, UserStatus } from '../types';
import { BRANCHES } from '../constants';

const UserManagement: React.FC = () => {
  const { users, addUser, toggleUserStatus, archiveUser } = useUsers();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All Active');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [archiveConfirmId, setArchiveConfirmId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: UserRole.EMPLOYEE,
    branch: BRANCHES[0]
  });

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());

    if (statusFilter === 'All Active') {
      return matchesSearch && (u.status === UserStatus.ACTIVE || u.status === UserStatus.INACTIVE);
    }
    if (statusFilter === 'Archived') {
      return matchesSearch && u.status === UserStatus.ARCHIVED;
    }

    return matchesSearch;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) return;
    addUser(formData);
    setIsModalOpen(false);
    setFormData({ name: '', email: '', password: '', role: UserRole.EMPLOYEE, branch: BRANCHES[0] });
  };

  const handleConfirmArchive = () => {
    if (archiveConfirmId) {
      archiveUser(archiveConfirmId);
      setArchiveConfirmId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight italic">Personnel Controls</h1>
          <p className="text-sm font-medium text-slate-400 mt-1 uppercase tracking-widest">Internal Access Audit</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-black py-3 px-8 rounded-xl shadow-xl shadow-blue-100 flex items-center transition-all active:scale-95"
        >
          <span className="mr-2">👤+</span> Onboard Employee
        </button>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-5 items-center">
        <div className="flex-1 flex items-center bg-slate-50 px-4 rounded-xl border border-slate-100">
          <span className="mr-3 text-slate-400">🔍</span>
          <input
            type="text"
            placeholder="Search Staff Identity..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full py-3 bg-transparent outline-none text-sm font-medium"
          />
        </div>
        <div className="w-full md:w-64">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 focus:ring-2 focus:ring-blue-500"
          >
            <option value="All Active">Working Staff</option>
            <option value="Archived">Historical Records</option>
            <option value="All">Full Directory</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
            <tr>
              <th className="px-8 py-5">Employee Identity</th>
              <th className="px-8 py-5">System Role</th>
              <th className="px-8 py-5">Jurisdiction</th>
              <th className="px-8 py-5">Access State</th>
              <th className="px-8 py-5 text-right">Operational Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map((u) => {
              const isArchived = u.status === UserStatus.ARCHIVED;
              return (
                <tr key={u.id} className={`transition-colors ${isArchived ? 'bg-slate-50/50 grayscale opacity-40' : 'hover:bg-slate-50/30'}`}>
                  <td className="px-8 py-6">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs ${isArchived ? 'bg-slate-200 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                        {u.name[0]}
                      </div>
                      <div>
                        <p className={`text-sm font-black tracking-tight ${isArchived ? 'text-slate-400' : 'text-slate-800'}`}>{u.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 italic">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`text-[9px] font-black px-3 py-1 rounded uppercase tracking-widest ${u.role === UserRole.ADMIN ? 'text-purple-600 bg-purple-50' :
                        u.role === UserRole.LEAD ? 'text-blue-600 bg-blue-50' : 'text-slate-600 bg-slate-100'
                      }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-[11px] font-black text-slate-600 uppercase tracking-tighter">{u.branch}</td>
                  <td className="px-8 py-6">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${u.status === UserStatus.ACTIVE ? 'bg-green-100 text-green-700' :
                        u.status === UserStatus.INACTIVE ? 'bg-red-100 text-red-700' :
                          'bg-slate-200 text-slate-500'
                      }`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    {!isArchived ? (
                      <div className="flex items-center justify-end space-x-3">
                        <button
                          onClick={() => toggleUserStatus(u.id)}
                          className={`text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl border transition-all ${u.status === UserStatus.ACTIVE
                              ? 'border-red-100 text-red-500 hover:bg-red-50'
                              : 'border-green-100 text-green-600 hover:bg-green-50'
                            }`}
                        >
                          {u.status === UserStatus.ACTIVE ? 'Suspend' : 'Reinstate'}
                        </button>
                        <button
                          onClick={() => setArchiveConfirmId(u.id)}
                          className="text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl bg-slate-100 text-slate-400 hover:bg-slate-900 hover:text-white transition-all"
                        >
                          Archive
                        </button>
                      </div>
                    ) : <span className="text-[10px] font-black uppercase text-slate-300 italic">Locked Record</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl animate-in zoom-in duration-200 border border-slate-100">
            <h2 className="text-xl font-black text-slate-800 mb-2 italic">Onboard Personnel</h2>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8">System Access Provisioning</p>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Legal Name</label>
                <input required type="text" placeholder="John Doe" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full mt-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">System Email</label>
                <input required type="email" placeholder="john@slfs.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full mt-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Login Password</label>
                <input required type="text" placeholder="Set temporary password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="w-full mt-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Permission Role</label>
                  <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })} className="w-full mt-1 px-3 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-blue-500">
                    {Object.values(UserRole).map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Assigned Branch</label>
                  <select value={formData.branch} onChange={(e) => setFormData({ ...formData, branch: e.target.value })} className="w-full mt-1 px-3 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-blue-500">
                    {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex space-x-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 font-bold text-slate-400 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all uppercase tracking-widest text-[10px]">Cancel</button>
                <button type="submit" className="flex-1 py-4 font-black text-white bg-blue-600 hover:bg-blue-700 rounded-2xl shadow-xl shadow-blue-100 transition-all uppercase tracking-widest text-[10px]">Add Personnel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {archiveConfirmId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full shadow-2xl border border-slate-100 text-center">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-8 shadow-inner shadow-red-100">⚠️</div>
            <h2 className="text-xl font-black text-slate-800 mb-2 italic">Revoke Access?</h2>
            <p className="text-xs text-slate-500 font-bold mb-10 leading-relaxed uppercase tracking-tighter">
              Archiving will permanently disable system entry for this identity.
            </p>
            <div className="flex space-x-3">
              <button onClick={() => setArchiveConfirmId(null)} className="flex-1 py-4 font-black text-slate-400 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all text-[10px] uppercase tracking-widest">Cancel</button>
              <button onClick={handleConfirmArchive} className="flex-1 py-4 font-black text-white bg-slate-900 rounded-2xl shadow-xl transition-all text-[10px] uppercase tracking-widest">Confirm Archive</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;

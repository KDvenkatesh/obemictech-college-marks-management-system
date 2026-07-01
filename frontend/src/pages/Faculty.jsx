import React, { useEffect, useMemo, useState } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { Search, X, GraduationCap, Mail, User, BookOpen, Plus, Edit2, Trash2, RefreshCw, Lock, ToggleLeft, ToggleRight } from 'lucide-react';

const emptyForm = {
  username: '',
  email: '',
  first_name: '',
  last_name: '',
  password: '',
  is_active: true,
};

const Faculty = () => {
  const [faculty, setFaculty] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const { addToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [facRes, assignRes] = await Promise.all([
        client.get('/api/auth/faculty/'),
        client.get('/api/subjects/assignments/')
      ]);
      setFaculty(facRes.data);
      setAssignments(assignRes.data);
    } catch {
      addToast('Failed to fetch faculty list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const startCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const startEdit = (fac) => {
    setEditingId(fac.id);
    setForm({
      username: fac.username || '',
      email: fac.email || '',
      first_name: fac.first_name || '',
      last_name: fac.last_name || '',
      password: '',
      is_active: fac.is_active,
    });
    setSelectedFaculty(fac);
  };

  const saveFaculty = async (e) => {
    e.preventDefault();
    if (!form.username.trim()) {
      addToast('Username is required.', 'warning');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        username: form.username.trim(),
        email: form.email.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        is_active: form.is_active,
        role: 'FACULTY',
      };
      if (form.password.trim()) payload.password = form.password;
      if (editingId) {
        const res = await client.patch(`/api/auth/faculty/${editingId}/`, payload);
        setFaculty(prev => prev.map(f => f.id === editingId ? res.data : f));
        addToast('Faculty updated successfully.', 'success');
      } else {
        if (!form.password.trim()) {
          addToast('Password is required for new faculty.', 'warning');
          setSaving(false);
          return;
        }
        const res = await client.post('/api/auth/faculty/', payload);
        setFaculty(prev => [res.data, ...prev]);
        addToast('Faculty created successfully.', 'success');
      }
      startCreate();
    } catch (err) {
      addToast(err.response?.data?.detail || 'Failed to save faculty.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteFaculty = async (id) => {
    if (!window.confirm('Delete this faculty user?')) return;
    try {
      await client.delete(`/api/auth/faculty/${id}/`);
      setFaculty(prev => prev.filter(f => f.id !== id));
      addToast('Faculty deleted.', 'success');
    } catch (err) {
      addToast(err.response?.data?.detail || 'Failed to delete faculty.', 'error');
    }
  };

  const resetPassword = async (id) => {
    const password = window.prompt('Enter new password for this faculty member:', 'Temp@12345');
    if (password === null) return;
    try {
      await client.post(`/api/auth/faculty/${id}/reset-password/`, { password });
      addToast('Password reset successfully.', 'success');
    } catch (err) {
      addToast(err.response?.data?.detail || 'Password reset failed.', 'error');
    }
  };

  const toggleActive = async (fac) => {
    try {
      const res = await client.post(`/api/auth/faculty/${fac.id}/toggle-active/`);
      setFaculty(prev => prev.map(f => f.id === fac.id ? res.data : f));
      if (selectedFaculty?.id === fac.id) setSelectedFaculty(res.data);
      addToast(res.data.is_active ? 'Faculty activated.' : 'Faculty deactivated.', 'success');
    } catch (err) {
      addToast(err.response?.data?.detail || 'Failed to update status.', 'error');
    }
  };

  const filtered = useMemo(() => faculty.filter(f => {
    const fullName = `${f.first_name || ''} ${f.last_name || ''}`.toLowerCase();
    const q = search.toLowerCase();
    const matchesSearch = f.username.toLowerCase().includes(q) || fullName.includes(q) || (f.email || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' ? true : statusFilter === 'active' ? f.is_active : !f.is_active;
    return matchesSearch && matchesStatus;
  }), [faculty, search, statusFilter]);

  const facultyAssignments = selectedFaculty ? assignments.filter(a => a.faculty === selectedFaculty.id) : [];

  return (
    <div className="flex gap-6 relative min-h-[calc(100vh-140px)]">
      <div className="flex-1 flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold text-slate-100">Faculty Management</h2>
            <p className="text-xs text-slate-500 mt-0.5">Create, update, reset passwords, and activate staff accounts</p>
          </div>
          <button onClick={loadData} className="flex items-center gap-2 text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 px-3.5 py-2 rounded-xl">
            <RefreshCw size={14} /> Reload
          </button>
        </div>

        <form onSubmit={saveFaculty} className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200">{editingId ? 'Edit Faculty' : 'Create Faculty'}</h3>
            {editingId && <button type="button" onClick={startCreate} className="text-xs text-slate-400 hover:text-slate-200">Cancel edit</button>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input value={form.username} onChange={e => setForm(v => ({ ...v, username: e.target.value }))} placeholder="Username" className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100" />
            <input value={form.email} onChange={e => setForm(v => ({ ...v, email: e.target.value }))} placeholder="Email" className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100" />
            <input value={form.password} onChange={e => setForm(v => ({ ...v, password: e.target.value }))} placeholder={editingId ? 'New password (optional)' : 'Password'} type="password" className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100" />
            <input value={form.first_name} onChange={e => setForm(v => ({ ...v, first_name: e.target.value }))} placeholder="First name" className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100" />
            <input value={form.last_name} onChange={e => setForm(v => ({ ...v, last_name: e.target.value }))} placeholder="Last name" className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100" />
            <label className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-300">
              <input type="checkbox" checked={form.is_active} onChange={e => setForm(v => ({ ...v, is_active: e.target.checked }))} />
              Active
            </label>
          </div>
          <div className="flex justify-end">
            <button disabled={saving} className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold px-4 py-2.5 rounded-xl">
              {editingId ? 'Save Changes' : 'Create Faculty'}
            </button>
          </div>
        </form>

        <div className="flex items-center gap-3 bg-slate-900 border border-slate-800/80 px-4 py-3 rounded-2xl w-full max-w-xl flex-wrap">
          <Search className="text-slate-500 shrink-0" size={16} />
          <input type="text" placeholder="Search by username, name, email..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-transparent border-none text-slate-200 placeholder-slate-500 text-sm focus:outline-none w-full sm:flex-1" />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300">
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          {search && <button onClick={() => setSearch('')} className="text-slate-500 hover:text-slate-300"><X size={14} /></button>}
        </div>

        {loading ? (
          <div className="h-[40vh] flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div></div>
        ) : filtered.length === 0 ? (
          <div className="h-[30vh] border border-slate-800 border-dashed rounded-2xl flex items-center justify-center text-slate-500 text-sm">No faculty members found.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(fac => {
              const facName = `${fac.first_name || ''} ${fac.last_name || ''}`.trim() || fac.username;
              const count = assignments.filter(a => a.faculty === fac.id).length;
              return (
                <div key={fac.id} onClick={() => setSelectedFaculty(fac)} className={`p-6 rounded-2xl border bg-slate-900/40 backdrop-blur-md flex flex-col justify-between hover:border-indigo-500/30 transition-all duration-300 cursor-pointer ${selectedFaculty?.id === fac.id ? 'border-indigo-500/60 shadow-indigo-650/5' : 'border-slate-800/80'}`}>
                  <div className="flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                      <div className="h-10 w-10 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-center text-indigo-400"><User size={18} /></div>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase border ${fac.is_active ? 'text-emerald-400 bg-emerald-950/40 border-emerald-500/20' : 'text-rose-400 bg-rose-950/40 border-rose-500/20'}`}>
                        {fac.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-200">{facName}</h3>
                      <p className="text-[10px] text-slate-500 font-semibold tracking-wide">ID: {fac.username}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500 border-t border-slate-800 pt-3.5">
                    <Mail size={12} className="text-slate-600" />
                    <span className="truncate">{fac.email || 'No email address registered'}</span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={(e) => { e.stopPropagation(); startEdit(fac); }} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs bg-slate-950 border border-slate-800 text-slate-300"><Edit2 size={12} /> Edit</button>
                    <button type="button" onClick={(e) => { e.stopPropagation(); resetPassword(fac.id); }} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs bg-slate-950 border border-slate-800 text-slate-300"><Lock size={12} /> Reset</button>
                    <button type="button" onClick={(e) => { e.stopPropagation(); toggleActive(fac); }} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs bg-slate-950 border border-slate-800 text-slate-300">{fac.is_active ? <ToggleRight size={12} /> : <ToggleLeft size={12} />} {fac.is_active ? 'Deactivate' : 'Activate'}</button>
                    <button type="button" onClick={(e) => { e.stopPropagation(); deleteFaculty(fac.id); }} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs bg-slate-950 border border-slate-800 text-slate-300"><Trash2 size={12} /> Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedFaculty && (
        <aside className="w-80 bg-slate-900 border-l border-slate-800 p-6 flex flex-col gap-6 animate-slide-in relative shrink-0">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-5 w-5 text-indigo-400" />
              <div>
                <h3 className="font-bold text-slate-200 text-sm leading-none">{selectedFaculty.first_name ? `${selectedFaculty.first_name} ${selectedFaculty.last_name}` : selectedFaculty.username}</h3>
                <span className="text-[10px] text-slate-500 font-semibold tracking-wide">ID: {selectedFaculty.username}</span>
              </div>
            </div>
            <button onClick={() => setSelectedFaculty(null)} className="text-slate-500 hover:text-slate-300 p-1 rounded-lg hover:bg-slate-850"><X size={16} /></button>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <BookOpen size={13} className="text-indigo-400" />
              <span>Assigned Subjects</span>
            </h4>
            {facultyAssignments.length === 0 ? (
              <div className="p-4 border border-slate-800 border-dashed rounded-xl text-center text-xs text-slate-500 leading-normal">No active subject assignments mapped to this teacher.</div>
            ) : (
              <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto pr-1">
                {facultyAssignments.map((asg) => (
                  <div key={asg.id} className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 flex flex-col gap-1.5">
                    <span className="text-[9px] font-bold text-indigo-400 bg-indigo-950/40 border border-indigo-500/20 px-2 py-0.5 rounded w-max uppercase">{asg.subject_detail.subject_code}</span>
                    <h5 className="text-xs font-bold text-slate-200">{asg.subject_detail.subject_name}</h5>
                    <p className="text-[10px] text-slate-500 font-semibold mt-0.5">{`AY: ${asg.academic_year} • Sem ${asg.semester} • Sec ${asg.section}`}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  );
};

export default Faculty;

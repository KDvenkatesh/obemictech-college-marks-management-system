import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { Plus, Edit2, Trash2, Search, X, Loader2, Calendar } from 'lucide-react';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Search
  const [search, setSearch] = useState('');

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);

  // Form states
  const [formSubject, setFormSubject] = useState('');
  const [formFaculty, setFormFaculty] = useState('');
  const [formYear, setFormYear] = useState('2026-2027');
  const [formSem, setFormSem] = useState(1);
  const [formSection, setFormSection] = useState('A');

  const { addToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [asgRes, facRes, subRes] = await Promise.all([
        client.get('/api/subjects/assignments/'),
        client.get('/api/auth/faculty/'),
        client.get('/api/subjects/')
      ]);
      setAssignments(asgRes.data);
      setFaculty(facRes.data);
      setSubjects(subRes.data);
    } catch (err) {
      addToast("Failed to load assignments datasets.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreate = () => {
    setEditItem(null);
    setFormSubject(subjects[0]?.id || '');
    setFormFaculty(faculty[0]?.id || '');
    setFormYear('2026-2027');
    setFormSem(1);
    setFormSection('A');
    setShowModal(true);
  };

  const handleOpenEdit = (asg) => {
    setEditItem(asg);
    setFormSubject(asg.subject);
    setFormFaculty(asg.faculty);
    setFormYear(asg.academic_year);
    setFormSem(asg.semester);
    setFormSection(asg.section);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formSubject || !formFaculty || !formYear.trim() || !formSection.trim()) {
      addToast("Required fields are empty.", "warning");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        subject: parseInt(formSubject),
        faculty: parseInt(formFaculty),
        academic_year: formYear.trim(),
        semester: parseInt(formSem),
        section: formSection.trim().toUpperCase()
      };

      if (editItem) {
        const res = await client.patch(`/api/subjects/assignments/${editItem.id}/`, payload);
        setAssignments(assignments.map(a => a.id === editItem.id ? res.data : a));
        addToast("Subject assignment reassigned successfully.", "success");
      } else {
        const res = await client.post('/api/subjects/assignments/', payload);
        setAssignments([res.data, ...assignments]);
        addToast("Subject assigned successfully.", "success");
      }
      setShowModal(false);
    } catch (err) {
      addToast(err.response?.data?.detail || "Failed to save assignment. Double check conflicts.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this subject assignment? This will wipe all associated student marks files!")) return;
    try {
      await client.delete(`/api/subjects/assignments/${id}/`);
      setAssignments(assignments.filter(a => a.id !== id));
      addToast("Assignment removed successfully.", "success");
    } catch (err) {
      addToast("Failed to delete assignment.", "error");
    }
  };

  // Search filter
  const filtered = assignments.filter(asg => {
    const matchCode = asg.subject_detail.subject_code.toLowerCase().includes(search.toLowerCase());
    const matchSubName = asg.subject_detail.subject_name.toLowerCase().includes(search.toLowerCase());
    const matchFacName = asg.faculty_detail.username.toLowerCase().includes(search.toLowerCase());
    return matchCode || matchSubName || matchFacName;
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Subject Assignments</h2>
          <p className="text-xs text-slate-500 mt-0.5">Allocate branches and courses to faculty members</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="flex items-center gap-2 text-xs font-semibold bg-indigo-650 hover:bg-indigo-600 text-white px-4 py-2.5 rounded-xl transition-all duration-200"
        >
          <Plus size={16} />
          Assign Subject
        </button>
      </div>

      {/* Search Header */}
      <div className="flex items-center gap-3 bg-slate-900 border border-slate-800/80 px-4 py-3 rounded-2xl w-full max-w-md">
        <Search className="text-slate-500 shrink-0" size={16} />
        <input 
          type="text"
          placeholder="Search subject code, name, faculty ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent border-none text-slate-200 placeholder-slate-500 text-sm focus:outline-none w-full"
        />
        {search && (
          <button onClick={() => setSearch('')} className="text-slate-500 hover:text-slate-300">
            <X size={14} />
          </button>
        )}
      </div>

      {/* Assignments List */}
      {loading ? (
        <div className="h-[40vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="h-[30vh] border border-slate-800 border-dashed rounded-2xl flex items-center justify-center text-slate-500 text-sm">
          No assignments found matching search parameters.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((asg) => {
            const facName = `${asg.faculty_detail.first_name || ''} ${asg.faculty_detail.last_name || ''}`.trim() || asg.faculty_detail.username;
            return (
              <div 
                key={asg.id}
                className="p-6 rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md flex flex-col justify-between hover:border-slate-700/80 transition-all duration-300"
              >
                <div className="flex flex-col gap-3.5 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold tracking-widest text-indigo-400 bg-indigo-950/60 border border-indigo-500/20 px-2.5 py-1 rounded-full uppercase">
                      {asg.subject_detail.subject_code}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">
                      Section {asg.section}
                    </span>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-bold text-slate-200 leading-snug">{asg.subject_detail.subject_name}</h3>
                    <p className="text-xs text-slate-500 font-semibold mt-1">
                      Faculty: <span className="text-slate-350">{facName}</span>
                    </p>
                    <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                      AY: {asg.academic_year} • Semester {asg.semester}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-800 pt-4">
                  <button 
                    onClick={() => handleOpenEdit(asg)}
                    className="p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all duration-200"
                    title="Reassign / Edit"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button 
                    onClick={() => handleDelete(asg.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200"
                    title="Remove Allocation"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Editor Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-slide-in">
            <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
              <h3 className="font-bold text-slate-200 text-sm tracking-wide">
                {editItem ? "Modify Assignment" : "Assign Subject"}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-slate-300">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-semibold tracking-wide">Course / Subject</label>
                <select 
                  value={formSubject} 
                  onChange={(e) => setFormSubject(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.subject_code} - {s.subject_name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-semibold tracking-wide">Faculty Member</label>
                <select 
                  value={formFaculty} 
                  onChange={(e) => setFormFaculty(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                >
                  {faculty.map(f => (
                    <option key={f.id} value={f.id}>{f.first_name ? `${f.first_name} ${f.last_name}` : f.username} ({f.username})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-semibold tracking-wide">Academic Year</label>
                  <input 
                    type="text"
                    placeholder="e.g. 2026-2027"
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-semibold tracking-wide">Semester</label>
                  <select 
                    value={formSem} 
                    onChange={(e) => setFormSem(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                  >
                    <option value="1">Sem 1</option>
                    <option value="2">Sem 2</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-semibold tracking-wide">Section</label>
                  <input 
                    type="text"
                    placeholder="e.g. A"
                    value={formSection}
                    onChange={(e) => setFormSection(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-4 border-t border-slate-800 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-300 text-xs rounded-xl transition-all duration-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-550 disabled:bg-indigo-700 text-white text-xs rounded-xl flex items-center gap-2 font-semibold transition-all duration-200"
                >
                  {saving && <Loader2 size={12} className="animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assignments;

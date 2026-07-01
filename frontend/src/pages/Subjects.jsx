import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { Plus, Edit2, Trash2, Search, X, Loader2, Filter } from 'lucide-react';

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filters
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterSem, setFilterSem] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 6;

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [saving, setSaving] = useState(false);
  
  // Form fields
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formCredits, setFormCredits] = useState(3.0);
  const [formYear, setFormYear] = useState(1);
  const [formSem, setFormSem] = useState(1);
  const [formType, setFormType] = useState('THEORY');
  const [formDept, setFormDept] = useState('');

  const { addToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [subRes, deptRes] = await Promise.all([
        client.get('/api/subjects/'),
        client.get('/api/departments/')
      ]);
      setSubjects(subRes.data);
      setDepartments(deptRes.data);
    } catch (err) {
      addToast("Failed to fetch subjects data.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreate = () => {
    setEditItem(null);
    setFormCode('');
    setFormName('');
    setFormCredits(3.0);
    setFormYear(1);
    setFormSem(1);
    setFormType('THEORY');
    setFormDept(departments[0]?.id || '');
    setShowModal(true);
  };

  const handleOpenEdit = (sub) => {
    setEditItem(sub);
    setFormCode(sub.subject_code);
    setFormName(sub.subject_name);
    setFormCredits(parseFloat(sub.credits));
    setFormYear(sub.year);
    setFormSem(sub.semester);
    setFormType(sub.subject_type);
    setFormDept(sub.department);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formCode.trim() || !formName.trim() || !formDept) {
      addToast("Required fields are empty.", "warning");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        subject_code: formCode.trim().toUpperCase(),
        subject_name: formName.trim(),
        credits: parseFloat(formCredits),
        year: parseInt(formYear),
        semester: parseInt(formSem),
        subject_type: formType,
        department: parseInt(formDept)
      };

      if (editItem) {
        const res = await client.patch(`/api/subjects/${editItem.id}/`, payload);
        // Map updated subject details (including nested dept metadata)
        setSubjects(subjects.map(s => s.id === editItem.id ? res.data : s));
        addToast("Subject updated successfully.", "success");
      } else {
        const res = await client.post('/api/subjects/', payload);
        setSubjects([res.data, ...subjects]);
        addToast("Subject created successfully.", "success");
      }
      setShowModal(false);
    } catch (err) {
      addToast(err.response?.data?.detail || "Operation failed. Code must be unique.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subject? This will delete all student marks records of this subject!")) return;
    try {
      await client.delete(`/api/subjects/${id}/`);
      setSubjects(subjects.filter(s => s.id !== id));
      addToast("Subject deleted successfully.", "success");
    } catch (err) {
      addToast("Failed to delete subject.", "error");
    }
  };

  // Filters application
  const filtered = subjects.filter(sub => {
    const matchSearch = 
      sub.subject_code.toLowerCase().includes(search.toLowerCase()) ||
      sub.subject_name.toLowerCase().includes(search.toLowerCase());
    const matchDept = filterDept ? sub.department === parseInt(filterDept) : true;
    const matchYear = filterYear ? sub.year === parseInt(filterYear) : true;
    const matchSem = filterSem ? sub.semester === parseInt(filterSem) : true;
    return matchSearch && matchDept && matchYear && matchSem;
  });

  const idxOfLast = currentPage * recordsPerPage;
  const idxOfFirst = idxOfLast - recordsPerPage;
  const currentRecords = filtered.slice(idxOfFirst, idxOfLast);
  const totalPages = Math.ceil(filtered.length / recordsPerPage);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Subjects</h2>
          <p className="text-xs text-slate-500 mt-0.5">Configure subjects, credits, and syllabus divisions</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="flex items-center gap-2 text-xs font-semibold bg-indigo-650 hover:bg-indigo-600 text-white px-4 py-2.5 rounded-xl transition-all duration-200"
        >
          <Plus size={16} />
          Add Subject
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl flex flex-col gap-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
          <Filter size={14} className="text-indigo-400" />
          <span>Filters & Search</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="relative bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
            <Search size={14} className="text-slate-500" />
            <input 
              type="text"
              placeholder="Search code or name..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="bg-transparent border-none text-xs text-slate-200 placeholder-slate-650 focus:outline-none w-full"
            />
          </div>

          <select 
            value={filterDept} 
            onChange={(e) => { setFilterDept(e.target.value); setCurrentPage(1); }}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.department_code}</option>
            ))}
          </select>

          <select 
            value={filterYear} 
            onChange={(e) => { setFilterYear(e.target.value); setCurrentPage(1); }}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Years</option>
            <option value="1">Year 1</option>
            <option value="2">Year 2</option>
            <option value="3">Year 3</option>
            <option value="4">Year 4</option>
          </select>

          <select 
            value={filterSem} 
            onChange={(e) => { setFilterSem(e.target.value); setCurrentPage(1); }}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Semesters</option>
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
          </select>
        </div>
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="h-[40vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
        </div>
      ) : currentRecords.length === 0 ? (
        <div className="h-[30vh] border border-slate-800 border-dashed rounded-2xl flex flex-col items-center justify-center text-slate-500 text-sm">
          No subjects found.
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {currentRecords.map((sub) => {
              const deptObj = departments.find(d => d.id === sub.department);
              return (
                <div 
                  key={sub.id}
                  className="p-6 rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md flex flex-col justify-between hover:border-slate-700/80 transition-all duration-300"
                >
                  <div className="flex flex-col gap-2.5 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold tracking-widest text-indigo-400 bg-indigo-950/60 border border-indigo-500/20 px-2.5 py-1 rounded-full uppercase">
                        {sub.subject_code}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500 uppercase">
                        {sub.subject_type} • {sub.credits} Credits
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-200 mt-1 leading-snug">{sub.subject_name}</h3>
                    <p className="text-xs text-slate-500 font-semibold mt-1">
                      Dept: {deptObj ? deptObj.department_code : 'N/A'} • Year {sub.year} • Sem {sub.semester}
                    </p>
                  </div>

                  <div className="flex justify-end gap-2 border-t border-slate-800 pt-4">
                    <button 
                      onClick={() => handleOpenEdit(sub)}
                      className="p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all duration-200"
                      title="Edit"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button 
                      onClick={() => handleDelete(sub.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-4">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3.5 py-1.5 text-xs bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500">
                Page {currentPage} of {totalPages}
              </span>
              <button 
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3.5 py-1.5 text-xs bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* Editor Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-slide-in">
            <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
              <h3 className="font-bold text-slate-200 text-sm tracking-wide">
                {editItem ? "Edit Subject" : "Add Subject"}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-slate-300">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-semibold tracking-wide">Subject Code</label>
                  <input 
                    type="text"
                    placeholder="e.g. R20-CS31"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-semibold tracking-wide">Credits</label>
                  <input 
                    type="number"
                    step="0.5"
                    value={formCredits}
                    onChange={(e) => setFormCredits(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-semibold tracking-wide">Subject Name</label>
                <input 
                  type="text"
                  placeholder="e.g. Operating Systems"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-semibold tracking-wide">Year</label>
                  <select 
                    value={formYear} 
                    onChange={(e) => setFormYear(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                  >
                    <option value="1">Year 1</option>
                    <option value="2">Year 2</option>
                    <option value="3">Year 3</option>
                    <option value="4">Year 4</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-semibold tracking-wide">Sem</label>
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
                  <label className="text-xs text-slate-400 font-semibold tracking-wide">Type</label>
                  <select 
                    value={formType} 
                    onChange={(e) => setFormType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                  >
                    <option value="THEORY">Theory</option>
                    <option value="PRACTICAL">Practical</option>
                    <option value="SEMINAR">Seminar</option>
                    <option value="PROJECT">Project</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-semibold tracking-wide">Department Branch</label>
                <select 
                  value={formDept} 
                  onChange={(e) => setFormDept(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Select Branch</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.department_name} ({d.department_code})</option>
                  ))}
                </select>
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

export default Subjects;

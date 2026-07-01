import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { Plus, Edit2, Trash2, Search, X, Loader2 } from 'lucide-react';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 6;

  // Modal States
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await client.get('/api/departments/');
      setDepartments(res.data);
    } catch (err) {
      addToast("Failed to fetch departments.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleOpenCreate = () => {
    setEditItem(null);
    setFormName('');
    setFormCode('');
    setShowModal(true);
  };

  const handleOpenEdit = (dept) => {
    setEditItem(dept);
    setFormName(dept.department_name);
    setFormCode(dept.department_code);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formName.trim() || !formCode.trim()) {
      addToast("All fields are required.", "warning");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        department_name: formName.trim(),
        department_code: formCode.trim().toUpperCase()
      };

      if (editItem) {
        const res = await client.patch(`/api/departments/${editItem.id}/`, payload);
        setDepartments(departments.map(d => d.id === editItem.id ? res.data : d));
        addToast("Department updated successfully.", "success");
      } else {
        const res = await client.post('/api/departments/', payload);
        setDepartments([res.data, ...departments]);
        addToast("Department created successfully.", "success");
      }
      setShowModal(false);
    } catch (err) {
      addToast(err.response?.data?.detail || "Operation failed. Code might already exist.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this department? This will delete all connected subjects and assignments!")) return;
    
    try {
      await client.delete(`/api/departments/${id}/`);
      setDepartments(departments.filter(d => d.id !== id));
      addToast("Department deleted successfully.", "success");
    } catch (err) {
      addToast("Failed to delete department.", "error");
    }
  };

  // Filter & Paginate
  const filtered = departments.filter(d => 
    d.department_name.toLowerCase().includes(search.toLowerCase()) ||
    d.department_code.toLowerCase().includes(search.toLowerCase())
  );

  const idxOfLast = currentPage * recordsPerPage;
  const idxOfFirst = idxOfLast - recordsPerPage;
  const currentRecords = filtered.slice(idxOfFirst, idxOfLast);
  const totalPages = Math.ceil(filtered.length / recordsPerPage);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Departments</h2>
          <p className="text-xs text-slate-500 mt-0.5">Manage academic units and branches</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="flex items-center gap-2 text-xs font-semibold bg-indigo-650 hover:bg-indigo-600 text-white px-4 py-2.5 rounded-xl transition-all duration-200"
        >
          <Plus size={16} />
          Add Department
        </button>
      </div>

      {/* Search Header */}
      <div className="flex items-center gap-3 bg-slate-900 border border-slate-800/80 px-4 py-3 rounded-2xl w-full max-w-md">
        <Search className="text-slate-500 shrink-0" size={16} />
        <input 
          type="text"
          placeholder="Search by name or code..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          className="bg-transparent border-none text-slate-200 placeholder-slate-500 text-sm focus:outline-none w-full"
        />
        {search && (
          <button onClick={() => setSearch('')} className="text-slate-500 hover:text-slate-300">
            <X size={14} />
          </button>
        )}
      </div>

      {/* List / Grid */}
      {loading ? (
        <div className="h-[40vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
        </div>
      ) : currentRecords.length === 0 ? (
        <div className="h-[30vh] border border-slate-800 border-dashed rounded-2xl flex flex-col items-center justify-center text-slate-500 text-sm">
          No departments found matching your criteria.
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {currentRecords.map((dept) => (
              <div 
                key={dept.id}
                className="p-6 rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md flex flex-col justify-between hover:border-slate-700/80 transition-all duration-300 group"
              >
                <div className="flex flex-col gap-1.5 mb-6">
                  <span className="text-[10px] font-bold tracking-widest text-indigo-400 bg-indigo-950/60 border border-indigo-500/20 px-2.5 py-1 rounded-full w-max uppercase">
                    {dept.department_code}
                  </span>
                  <h3 className="text-base font-bold text-slate-200 mt-1">{dept.department_name}</h3>
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-800 pt-4">
                  <button 
                    onClick={() => handleOpenEdit(dept)}
                    className="p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all duration-200"
                    title="Edit"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button 
                    onClick={() => handleDelete(dept.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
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
                {editItem ? "Edit Department" : "Add Department"}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-slate-300">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-semibold tracking-wide">Department Name</label>
                <input 
                  type="text"
                  placeholder="e.g. Computer Science Engineering"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-600 text-sm px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-semibold tracking-wide">Department Code</label>
                <input 
                  type="text"
                  placeholder="e.g. CSE"
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-600 text-sm px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                />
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

export default Departments;

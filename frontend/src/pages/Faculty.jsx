import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { Search, ChevronRight, X, GraduationCap, Mail, User, BookOpen } from 'lucide-react';

const Faculty = () => {
  const [faculty, setFaculty] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Slide drawer state
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  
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
    } catch (err) {
      addToast("Failed to fetch faculty list.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Search filter
  const filtered = faculty.filter(f => {
    const fullName = `${f.first_name} ${f.last_name}`.toLowerCase();
    return f.username.toLowerCase().includes(search.toLowerCase()) ||
           fullName.includes(search.toLowerCase()) ||
           (f.email && f.email.toLowerCase().includes(search.toLowerCase()));
  });

  // Query subject assignments matching selected faculty member
  const facultyAssignments = selectedFaculty 
    ? assignments.filter(a => a.faculty === selectedFaculty.id)
    : [];

  return (
    <div className="flex gap-6 relative min-h-[calc(100vh-140px)]">
      {/* Primary List Section */}
      <div className="flex-1 flex flex-col gap-6">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Faculty</h2>
          <p className="text-xs text-slate-500 mt-0.5">Manage teaching staff and query schedules</p>
        </div>

        {/* Search Header */}
        <div className="flex items-center gap-3 bg-slate-900 border border-slate-800/80 px-4 py-3 rounded-2xl w-full max-w-md">
          <Search className="text-slate-500 shrink-0" size={16} />
          <input 
            type="text"
            placeholder="Search by username, name, email..."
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

        {loading ? (
          <div className="h-[40vh] flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="h-[30vh] border border-slate-800 border-dashed rounded-2xl flex items-center justify-center text-slate-500 text-sm">
            No faculty members found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((fac) => {
              const facName = `${fac.first_name} ${fac.last_name}`.strip() || fac.username;
              const count = assignments.filter(a => a.faculty === fac.id).length;
              return (
                <div 
                  key={fac.id}
                  onClick={() => setSelectedFaculty(fac)}
                  className={`p-6 rounded-2xl border bg-slate-900/40 backdrop-blur-md flex flex-col justify-between hover:border-indigo-500/30 hover:scale-[1.01] transition-all duration-300 cursor-pointer ${
                    selectedFaculty?.id === fac.id ? 'border-indigo-500/60 shadow-indigo-650/5' : 'border-slate-800/80'
                  }`}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                      <div className="h-10 w-10 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-center text-indigo-400">
                        <User size={18} />
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-full uppercase">
                        {count} {count === 1 ? 'subject' : 'subjects'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-200">{facName}</h3>
                      <p className="text-[10px] text-slate-500 font-semibold tracking-wide">ID: {fac.username}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-500 border-t border-slate-800 mt-4 pt-3.5">
                    <Mail size={12} className="text-slate-600" />
                    <span className="truncate">{fac.email || 'No email address registered'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sliding Details Drawer (Desktop Side Drawer / Mobile Pop-up) */}
      {selectedFaculty && (
        <aside className="w-80 bg-slate-900 border-l border-slate-800 p-6 flex flex-col gap-6 animate-slide-in relative shrink-0">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-5 w-5 text-indigo-400" />
              <div>
                <h3 className="font-bold text-slate-200 text-sm leading-none">
                  {selectedFaculty.first_name ? `${selectedFaculty.first_name} ${selectedFaculty.last_name}` : selectedFaculty.username}
                </h3>
                <span className="text-[10px] text-slate-500 font-semibold tracking-wide">ID: {selectedFaculty.username}</span>
              </div>
            </div>
            <button 
              onClick={() => setSelectedFaculty(null)} 
              className="text-slate-500 hover:text-slate-300 p-1 rounded-lg hover:bg-slate-850"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <BookOpen size={13} className="text-indigo-400" />
              <span>Assigned Subjects</span>
            </h4>

            {facultyAssignments.length === 0 ? (
              <div className="p-4 border border-slate-800 border-dashed rounded-xl text-center text-xs text-slate-500 leading-normal">
                No active subject assignments mapped to this teacher.
              </div>
            ) : (
              <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto pr-1">
                {facultyAssignments.map((asg) => (
                  <div 
                    key={asg.id}
                    className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 flex flex-col gap-1.5"
                  >
                    <span className="text-[9px] font-bold text-indigo-400 bg-indigo-950/40 border border-indigo-500/20 px-2 py-0.5 rounded w-max uppercase">
                      {asg.subject_detail.subject_code}
                    </span>
                    <h5 className="text-xs font-bold text-slate-200">{asg.subject_detail.subject_name}</h5>
                    <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
                      AY: {asg.academic_year} • Sem {asg.semester} • Sec {asg.section}
                    </p>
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

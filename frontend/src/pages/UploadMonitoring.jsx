import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { RefreshCw, Search, CheckCircle, AlertTriangle, Monitor } from 'lucide-react';

const UploadMonitoring = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { addToast } = useToast();

  const fetchMonitoringData = async () => {
    setLoading(true);
    try {
      const res = await client.get('/api/uploads/monitoring/');
      setData(res.data);
    } catch (err) {
      addToast("Failed to fetch upload status metrics.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMonitoringData();
  }, []);

  const filtered = data.filter(item => 
    item.faculty_name.toLowerCase().includes(search.toLowerCase()) ||
    item.subject_code.toLowerCase().includes(search.toLowerCase()) ||
    item.subject_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Upload Monitoring Matrix</h2>
          <p className="text-xs text-slate-500 mt-0.5">Track faculty exam uploads completion status</p>
        </div>
        <button 
          onClick={fetchMonitoringData}
          className="flex items-center gap-2 text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 hover:bg-slate-850 px-3.5 py-2 rounded-xl transition-all duration-200"
        >
          <RefreshCw size={14} />
          Refresh Statuses
        </button>
      </div>

      {/* Search Header */}
      <div className="flex items-center gap-3 bg-slate-900 border border-slate-800/80 px-4 py-3 rounded-2xl w-full max-w-md">
        <Search className="text-slate-500 shrink-0" size={16} />
        <input 
          type="text"
          placeholder="Search by faculty, subject code or name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent border-none text-slate-200 placeholder-slate-500 text-sm focus:outline-none w-full"
        />
      </div>

      {/* Monitoring Grid / Table */}
      {loading ? (
        <div className="h-[40vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="h-[30vh] border border-slate-800 border-dashed rounded-2xl flex items-center justify-center text-slate-500 text-sm">
          No records matching search requirements.
        </div>
      ) : (
        <div className="border border-slate-800/60 rounded-2xl overflow-hidden shadow-xl bg-slate-900/20 backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Faculty Name</th>
                  <th className="py-4 px-6">Subject Code & Name</th>
                  <th className="py-4 px-6 text-center">Section</th>
                  <th className="py-4 px-6 text-center">Semester</th>
                  <th className="py-4 px-6 text-center">Mid-1 Status</th>
                  <th className="py-4 px-6 text-center">Mid-2 Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-sm text-slate-300">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-900/30 transition-colors duration-150">
                    <td className="py-4 px-6 font-semibold text-slate-200">{item.faculty_name}</td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-indigo-400">{item.subject_code}</span>
                        <span className="text-xs text-slate-400 mt-0.5 font-medium">{item.subject_name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center font-medium">{item.section}</td>
                    <td className="py-4 px-6 text-center font-medium">Sem {item.semester}</td>
                    
                    {/* Mid-1 Status Badge */}
                    <td className="py-4 px-6 text-center">
                      <div className="flex justify-center">
                        {item.mid1_uploaded ? (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 rounded-full text-xs font-semibold">
                            <CheckCircle size={12} />
                            Uploaded
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-rose-950/60 border border-rose-500/20 text-rose-400 rounded-full text-xs font-semibold">
                            <AlertTriangle size={12} />
                            Pending
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Mid-2 Status Badge */}
                    <td className="py-4 px-6 text-center">
                      <div className="flex justify-center">
                        {item.mid2_uploaded ? (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 rounded-full text-xs font-semibold">
                            <CheckCircle size={12} />
                            Uploaded
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-rose-950/60 border border-rose-500/20 text-rose-400 rounded-full text-xs font-semibold">
                            <AlertTriangle size={12} />
                            Pending
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadMonitoring;

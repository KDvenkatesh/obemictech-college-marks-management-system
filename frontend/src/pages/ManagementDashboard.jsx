import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { 
  Building, BookOpen, GraduationCap, Calendar, 
  CheckCircle, AlertTriangle, RefreshCw, BarChart3, Search, Filter 
} from 'lucide-react';

const ManagementDashboard = () => {
  const [stats, setStats] = useState(null);
  const [monitoring, setMonitoring] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filters
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterAY, setFilterAY] = useState('');

  const { addToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, monitorRes] = await Promise.all([
        client.get('/api/reports/dashboard-stats/'),
        client.get('/api/uploads/monitoring/')
      ]);
      setStats(statsRes.data);
      setMonitoring(monitorRes.data);
    } catch (err) {
      addToast("Failed to fetch management dashboard details.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  // Calculate unique departments & academic years from monitoring list to build filters
  const uniqueDepts = Array.from(new Set(monitoring.map(item => item.department_code).filter(Boolean)));
  const uniqueAYs = Array.from(new Set(monitoring.map(item => item.academic_year).filter(Boolean)));

  // Calculate department-wide progress
  const deptProgressMap = {};
  monitoring.forEach(item => {
    const code = item.department_code || 'GEN';
    if (!deptProgressMap[code]) {
      deptProgressMap[code] = { completed: 0, expected: 0 };
    }
    deptProgressMap[code].expected += 2;
    if (item.mid1_uploaded) deptProgressMap[code].completed += 1;
    if (item.mid2_uploaded) deptProgressMap[code].completed += 1;
  });

  const deptProgressList = Object.keys(deptProgressMap).map(code => {
    const { completed, expected } = deptProgressMap[code];
    const percentage = expected > 0 ? Math.round((completed / expected) * 100) : 0;
    return { code, completed, expected, percentage };
  }).sort((a, b) => b.percentage - a.percentage);

  // Overall statistics radial parameters
  const totalUploadsExpected = (stats?.total_assignments ?? 0) * 2;
  const totalUploadsCompleted = stats?.completed_uploads ?? 0;
  const overallPercentage = totalUploadsExpected > 0 
    ? Math.round((totalUploadsCompleted / totalUploadsExpected) * 100) 
    : 0;

  const radius = 55;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overallPercentage / 100) * circumference;

  // Filter monitoring table records
  const filteredRecords = monitoring.filter(item => {
    const matchSearch = 
      item.faculty_name.toLowerCase().includes(search.toLowerCase()) ||
      item.subject_code.toLowerCase().includes(search.toLowerCase()) ||
      item.subject_name.toLowerCase().includes(search.toLowerCase());
    const matchDept = filterDept ? item.department_code === filterDept : true;
    const matchAY = filterAY ? item.academic_year === filterAY : true;
    return matchSearch && matchDept && matchAY;
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Management Insights</h2>
          <p className="text-xs text-slate-500 mt-0.5">Read-only performance auditing and reports portal</p>
        </div>
        <button 
          onClick={loadData}
          className="flex items-center gap-2 text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 hover:bg-slate-850 px-3.5 py-2 rounded-xl transition-all duration-200"
        >
          <RefreshCw size={14} />
          Refresh Audit
        </button>
      </div>

      {/* Main Aggregations (Radial Chart + Department Progress) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Overall Circular Chart */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-xl flex flex-col gap-4 items-center justify-center">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider self-start flex items-center gap-2">
            <BarChart3 size={14} className="text-indigo-400" />
            <span>Fulfillment Progress</span>
          </h3>

          <div className="relative flex items-center justify-center my-3">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="text-slate-850 stroke-current"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="text-indigo-500 stroke-current transition-all duration-500"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-extrabold text-slate-100">{overallPercentage}%</span>
              <span className="text-[8px] text-slate-500 font-bold tracking-wider uppercase">Flipped</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full text-center text-xs font-semibold">
            <div className="bg-slate-950/60 border border-slate-850 p-2.5 rounded-xl">
              <span className="text-emerald-400 font-bold flex items-center justify-center gap-1">
                <CheckCircle size={11} /> {totalUploadsCompleted}
              </span>
              <span className="text-[9px] text-slate-500 mt-0.5 block uppercase tracking-wide">Completed</span>
            </div>
            <div className="bg-slate-950/60 border border-slate-850 p-2.5 rounded-xl">
              <span className="text-rose-400 font-bold flex items-center justify-center gap-1">
                <AlertTriangle size={11} /> {stats?.pending_uploads ?? 0}
              </span>
              <span className="text-[9px] text-slate-500 mt-0.5 block uppercase tracking-wide">Pending</span>
            </div>
          </div>
        </div>

        {/* Department Upload Progress Bars */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-xl flex flex-col gap-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Department-wide Completion Rates
          </h3>

          <div className="flex flex-col gap-4 max-h-[220px] overflow-y-auto pr-1">
            {deptProgressList.map((d, idx) => (
              <div key={idx} className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-200">Branch: {d.code}</span>
                  <span className="text-indigo-400">{d.completed} / {d.expected} Uploads ({d.percentage}%)</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${d.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filterable Faculty Status Table */}
      <div className="bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-xl flex flex-col gap-5">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Faculty Upload Status Logs
        </h3>

        {/* Filters bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
            <Search size={14} className="text-slate-500 shrink-0" />
            <input 
              type="text"
              placeholder="Search faculty or subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none text-xs text-slate-200 placeholder-slate-650 focus:outline-none w-full"
            />
          </div>

          <select 
            value={filterDept} 
            onChange={(e) => setFilterDept(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-350 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Branches</option>
            {uniqueDepts.map(code => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>

          <select 
            value={filterAY} 
            onChange={(e) => setFilterAY(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-350 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Academic Years</option>
            {uniqueAYs.map(ay => (
              <option key={ay} value={ay}>{ay}</option>
            ))}
          </select>
        </div>

        {/* Table list */}
        {filteredRecords.length === 0 ? (
          <div className="h-[20vh] border border-slate-800 border-dashed rounded-xl flex items-center justify-center text-slate-550 text-xs">
            No faculty upload schedules matched filters.
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-800/80 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Faculty Name</th>
                  <th className="py-3 px-4">Subject details</th>
                  <th className="py-3 px-4 text-center">Section</th>
                  <th className="py-3 px-4 text-center">MID1 Status</th>
                  <th className="py-3 px-4 text-center">MID2 Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-slate-300">
                {filteredRecords.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-950/20 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-200">{item.faculty_name}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-indigo-400">{item.subject_code}</span>
                        <span className="text-slate-450 truncate max-w-xs mt-0.5 font-medium">{item.subject_name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-medium">{item.section} (AY {item.academic_year})</td>
                    
                    {/* MID 1 Badge */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex justify-center">
                        {item.mid1_uploaded ? (
                          <span className="px-2 py-0.5 bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 rounded-full font-bold uppercase text-[9px]">
                            Uploaded
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-rose-950/60 border border-rose-500/20 text-rose-400 rounded-full font-bold uppercase text-[9px]">
                            Pending
                          </span>
                        )}
                      </div>
                    </td>

                    {/* MID 2 Badge */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex justify-center">
                        {item.mid2_uploaded ? (
                          <span className="px-2 py-0.5 bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 rounded-full font-bold uppercase text-[9px]">
                            Uploaded
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-rose-950/60 border border-rose-500/20 text-rose-400 rounded-full font-bold uppercase text-[9px]">
                            Pending
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagementDashboard;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { 
  Building, BookOpen, GraduationCap, Calendar, 
  CheckCircle, AlertTriangle, RefreshCw, BarChart2, ChevronRight, UserCheck
} from 'lucide-react';

const CounselorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [monitoring, setMonitoring] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, monitorRes] = await Promise.all([
        client.get('/api/reports/dashboard-stats/'),
        client.get('/api/uploads/monitoring/')
      ]);
      setStats(statsRes.data);
      setMonitoring(monitorRes.data);
    } catch (err) {
      addToast("Failed to fetch counselor dashboard statistics.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  // Calculate faculty progress
  const facultyProgressMap = {};
  monitoring.forEach(item => {
    const facName = item.faculty_name;
    if (!facultyProgressMap[facName]) {
      facultyProgressMap[facName] = { completed: 0, expected: 0 };
    }
    facultyProgressMap[facName].expected += 2; // Mid1 and Mid2
    if (item.mid1_uploaded) facultyProgressMap[facName].completed += 1;
    if (item.mid2_uploaded) facultyProgressMap[facName].completed += 1;
  });

  const facultyProgressList = Object.keys(facultyProgressMap).map(name => {
    const { completed, expected } = facultyProgressMap[name];
    const percentage = expected > 0 ? Math.round((completed / expected) * 100) : 0;
    return { name, completed, expected, percentage };
  }).sort((a, b) => b.percentage - a.percentage);

  // Chart parameters (Radial Progress)
  const totalUploadsExpected = (stats?.total_assignments ?? 0) * 2;
  const totalUploadsCompleted = stats?.completed_uploads ?? 0;
  const overallPercentage = totalUploadsExpected > 0 
    ? Math.round((totalUploadsCompleted / totalUploadsExpected) * 100) 
    : 0;

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overallPercentage / 100) * circumference;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex items-center gap-2.5">
          <UserCheck className="h-6 w-6 text-indigo-400" />
          <div>
            <h2 className="text-xl font-bold text-slate-100">Counselor Dashboard</h2>
            <p className="text-xs text-slate-500 mt-0.5">Operational statistics and upload tracking insights</p>
          </div>
        </div>
        <button 
          onClick={loadDashboardData}
          className="flex items-center gap-2 text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 hover:bg-slate-850 px-3.5 py-2 rounded-xl transition-all duration-200"
        >
          <RefreshCw size={14} />
          Reload Panel
        </button>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Departments</span>
            <span className="text-2xl font-extrabold text-slate-100">{stats?.total_departments ?? 0}</span>
          </div>
          <Building size={20} className="text-indigo-400" />
        </div>

        <div className="p-5 rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Active Subjects</span>
            <span className="text-2xl font-extrabold text-slate-100">{stats?.total_subjects ?? 0}</span>
          </div>
          <BookOpen size={20} className="text-sky-400" />
        </div>

        <div className="p-5 rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Faculty Assignments</span>
            <span className="text-2xl font-extrabold text-slate-100">{stats?.total_assignments ?? 0}</span>
          </div>
          <Calendar size={20} className="text-purple-400" />
        </div>

        <div className="p-5 rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Total Faculty</span>
            <span className="text-2xl font-extrabold text-slate-100">{stats?.total_faculty ?? 0}</span>
          </div>
          <GraduationCap size={20} className="text-emerald-400" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG Progress Gauge Chart */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-xl flex flex-col gap-5 items-center justify-center min-h-[300px]">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider self-start flex items-center gap-2">
            <BarChart2 size={14} className="text-indigo-400" />
            <span>Uploads Fulfillment</span>
          </h3>

          <div className="relative flex items-center justify-center mt-2">
            <svg className="w-36 h-36 transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="text-slate-850 stroke-current"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="text-indigo-500 stroke-current transition-all duration-500"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-extrabold text-slate-100">{overallPercentage}%</span>
              <span className="text-[9px] text-slate-500 font-bold tracking-wider uppercase">Uploaded</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full mt-2 text-center text-xs font-semibold">
            <div className="bg-slate-950/60 border border-slate-800/50 p-2.5 rounded-xl">
              <span className="text-[10px] text-emerald-400 font-bold flex items-center justify-center gap-1">
                <CheckCircle size={10} /> {totalUploadsCompleted}
              </span>
              <span className="text-[9px] text-slate-500 mt-0.5 block uppercase tracking-wide">Completed</span>
            </div>
            <div className="bg-slate-950/60 border border-slate-800/50 p-2.5 rounded-xl">
              <span className="text-[10px] text-rose-400 font-bold flex items-center justify-center gap-1">
                <AlertTriangle size={10} /> {stats?.pending_uploads ?? 0}
              </span>
              <span className="text-[9px] text-slate-500 mt-0.5 block uppercase tracking-wide">Pending</span>
            </div>
          </div>
        </div>

        {/* Faculty Progress Logs */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-xl flex flex-col gap-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Faculty Upload Completion Progress
          </h3>

          {facultyProgressList.length === 0 ? (
            <div className="h-[20vh] border border-slate-800 border-dashed rounded-xl flex items-center justify-center text-slate-500 text-xs">
              No faculty progress logs registered.
            </div>
          ) : (
            <div className="flex flex-col gap-4 max-h-[320px] overflow-y-auto pr-1">
              {facultyProgressList.map((f, idx) => (
                <div key={idx} className="bg-slate-950/60 border border-slate-805 p-4 rounded-xl flex flex-col gap-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-200">{f.name}</span>
                    <span className="text-indigo-400">{f.completed} / {f.expected} Uploads ({f.percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        f.percentage === 100 
                          ? 'bg-emerald-500' 
                          : f.percentage > 40 
                          ? 'bg-indigo-500' 
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${f.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick shortcuts */}
      <div className="bg-indigo-950/30 border border-indigo-500/15 p-6 rounded-2xl flex flex-col gap-4 mt-2">
        <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Quick Actions Portal</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <button 
            onClick={() => navigate('/assignments')}
            className="flex items-center justify-between p-4 bg-slate-900/60 border border-slate-800 hover:border-indigo-500/20 text-xs text-slate-300 rounded-xl transition-all duration-200 font-semibold text-left group"
          >
            <span>Reassign / Mapped Subjects</span>
            <ChevronRight size={14} className="text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
          </button>
          <button 
            onClick={() => navigate('/monitoring')}
            className="flex items-center justify-between p-4 bg-slate-900/60 border border-slate-800 hover:border-indigo-500/20 text-xs text-slate-300 rounded-xl transition-all duration-200 font-semibold text-left group"
          >
            <span>Upload Monitoring Status</span>
            <ChevronRight size={14} className="text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
          </button>
          <button 
            onClick={() => navigate('/reports')}
            className="flex items-center justify-between p-4 bg-slate-900/60 border border-slate-800 hover:border-indigo-500/20 text-xs text-slate-300 rounded-xl transition-all duration-200 font-semibold text-left group"
          >
            <span>Generate Official Reports</span>
            <ChevronRight size={14} className="text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CounselorDashboard;

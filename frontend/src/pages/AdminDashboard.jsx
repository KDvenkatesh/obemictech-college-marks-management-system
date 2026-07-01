import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { 
  Building, BookOpen, GraduationCap, Calendar, 
  CheckCircle, AlertTriangle, RefreshCw 
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await client.get('/api/reports/dashboard-stats/');
      setStats(res.data);
    } catch (err) {
      addToast(err.response?.data?.detail || "Failed to fetch dashboard metrics.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  const cardItems = [
    { 
      title: "Total Departments", 
      value: stats?.total_departments ?? 0, 
      icon: Building, 
      color: "text-indigo-400", 
      bg: "bg-indigo-500/10 border-indigo-500/20" 
    },
    { 
      title: "Total Subjects", 
      value: stats?.total_subjects ?? 0, 
      icon: BookOpen, 
      color: "text-sky-400", 
      bg: "bg-sky-500/10 border-sky-500/20" 
    },
    { 
      title: "Total Faculty", 
      value: stats?.total_faculty ?? 0, 
      icon: GraduationCap, 
      color: "text-emerald-400", 
      bg: "bg-emerald-500/10 border-emerald-500/20" 
    },
    { 
      title: "Total Assignments", 
      value: stats?.total_assignments ?? 0, 
      icon: Calendar, 
      color: "text-purple-400", 
      bg: "bg-purple-500/10 border-purple-500/20" 
    },
    { 
      title: "Completed Uploads", 
      value: stats?.completed_uploads ?? 0, 
      icon: CheckCircle, 
      color: "text-teal-400", 
      bg: "bg-teal-500/10 border-teal-500/20" 
    },
    { 
      title: "Pending Uploads", 
      value: stats?.pending_uploads ?? 0, 
      icon: AlertTriangle, 
      color: "text-rose-400", 
      bg: "bg-rose-500/10 border-rose-500/20" 
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Welcome to Admin Portal</h2>
          <p className="text-xs text-slate-500 mt-0.5">Quick insights and operational statistics</p>
        </div>
        <button 
          onClick={fetchStats}
          className="flex items-center gap-2 text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 hover:bg-slate-850 px-3.5 py-2 rounded-xl transition-all duration-200"
        >
          <RefreshCw size={14} />
          Reload Stats
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cardItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div 
              key={idx}
              className={`p-6 rounded-2xl border bg-slate-900/40 backdrop-blur-md flex items-center justify-between group hover:scale-[1.02] hover:-translate-y-0.5 transition-all duration-300 ${item.bg}`}
            >
              <div className="flex flex-col gap-1.5">
                <span className="text-xs text-slate-500 font-semibold tracking-wider uppercase">{item.title}</span>
                <span className="text-3xl font-extrabold text-slate-100">{item.value}</span>
              </div>
              <div className={`p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 ${item.color} group-hover:scale-110 transition-transform duration-300`}>
                <Icon size={24} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminDashboard;

import React, { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { Shield, BookOpen, UserCheck, BarChart3 } from 'lucide-react';

export const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
      <div className="flex items-center gap-3 mb-4">
        <Shield className="h-6 w-6 text-indigo-400" />
        <h2 className="text-xl font-bold text-slate-100">Admin Dashboard</h2>
      </div>
      <p className="text-slate-400 text-sm leading-relaxed">
        Welcome back, <span className="text-indigo-300 font-semibold">{user?.username}</span>! As an Administrator, you have full privileges to configure departments, subjects, faculty users, and subject assignments.
      </p>
    </div>
  );
};

export const CounselorDashboard = () => {
  const { user } = useContext(AuthContext);
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
      <div className="flex items-center gap-3 mb-4">
        <UserCheck className="h-6 w-6 text-emerald-400" />
        <h2 className="text-xl font-bold text-slate-100">Counselor Dashboard</h2>
      </div>
      <p className="text-slate-400 text-sm leading-relaxed">
        Welcome back, <span className="text-emerald-300 font-semibold">{user?.username}</span>! As a Counselor, you can view student marks, generate official templates, and assign subjects to faculty.
      </p>
    </div>
  );
};

export const ManagementDashboard = () => {
  const { user } = useContext(AuthContext);
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
      <div className="flex items-center gap-3 mb-4">
        <BarChart3 className="h-6 w-6 text-amber-400" />
        <h2 className="text-xl font-bold text-slate-100">Management Dashboard</h2>
      </div>
      <p className="text-slate-400 text-sm leading-relaxed">
        Welcome back, <span className="text-amber-300 font-semibold">{user?.username}</span>! You can review consolidated internal marks performance and inspect analytical reports across departments.
      </p>
    </div>
  );
};

export const FacultyDashboardPlaceholder = () => {
  const { user } = useContext(AuthContext);
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
      <div className="flex items-center gap-3 mb-4">
        <BookOpen className="h-6 w-6 text-indigo-400" />
        <h2 className="text-xl font-bold text-slate-100">Faculty Dashboard (Stub)</h2>
      </div>
      <p className="text-slate-400 text-sm leading-relaxed">
        Welcome, <span className="text-indigo-300 font-semibold">{user?.username}</span>! This is a stub for the Faculty Dashboard. In the next phase, you will be able to download templates and upload midterm exams.
      </p>
    </div>
  );
};

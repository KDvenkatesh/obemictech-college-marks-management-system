import React, { useState, useContext } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { useToast } from '../hooks/useToast';
import { 
  Menu, X, BookOpen, GraduationCap, Building, 
  Calendar, FileText, User, LogOut, Shield, ChevronRight 
} from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();

  const handleLogout = async () => {
    try {
      await logout();
      addToast("Successfully logged out.", "success");
      navigate('/login');
    } catch (e) {
      addToast("Error during logout.", "error");
    }
  };

  const getSidebarLinks = () => {
    if (!user) return [];
    
    const role = user.role;
    if (role === 'FACULTY') {
      return [
        { path: '/faculty', label: 'My Subjects', icon: BookOpen },
        { path: '/upload-history', label: 'Upload History', icon: Calendar },
        { path: '/my-reports', label: 'Generated Reports', icon: FileText },
      ];
    } else if (role === 'ADMIN' || role === 'COUNSELOR') {
      // Map routes for Admin & Counselor CRUD actions
      const baseRoute = role === 'ADMIN' ? '/admin' : '/counselor';
      return [
        { path: baseRoute, label: 'Dashboard', icon: Shield },
        { path: '/departments', label: 'Departments', icon: Building },
        { path: '/subjects', label: 'Subjects', icon: BookOpen },
        { path: '/faculty-list', label: 'Faculty Members', icon: GraduationCap },
        { path: '/assignments', label: 'Subject Assignments', icon: Calendar },
        { path: '/monitoring', label: 'Upload Monitoring', icon: Shield },
        { path: '/reports', label: 'Official Reports', icon: FileText },
      ];
    } else if (role === 'MANAGEMENT') {
      return [
        { path: '/management', label: 'Dashboard', icon: Shield },
        { path: '/reports', label: 'Marks Insights', icon: FileText },
      ];
    }
    return [];
  };

  const links = getSidebarLinks();

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-45 w-64 bg-slate-900 border-r border-slate-800/80 transform transition-transform duration-300 md:translate-x-0 md:opacity-100 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-indigo-400" />
            <span className="font-bold text-base text-slate-100 tracking-wider">Marks System</span>
          </div>
          <button className="md:hidden text-slate-400 hover:text-slate-200" onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <nav className="p-4 flex flex-col gap-1 h-[calc(100vh-140px)] overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive 
                    ? 'bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-600/15' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400 transition-colors'} />
                  <span className="text-sm tracking-wide">{link.label}</span>
                </div>
                <ChevronRight size={14} className={`opacity-0 group-hover:opacity-100 transition-opacity ${isActive ? 'text-white/60' : 'text-slate-500'}`} />
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-800 bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-indigo-950 border border-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold text-sm">
              {user?.username?.substring(0, 2).toUpperCase() || 'US'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-200 truncate">{user?.username}</p>
              <p className="text-[10px] text-slate-500 truncate capitalize font-medium">{user?.role?.toLowerCase()}</p>
            </div>
            <button 
              onClick={handleLogout} 
              className="text-slate-400 hover:text-rose-400 transition-colors p-1.5 rounded-lg hover:bg-rose-500/10" 
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        <header className="h-16 border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-850" 
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={18} />
            </button>
            <h1 className="text-sm font-bold text-slate-100 tracking-wider uppercase">
              {links.find(l => l.path === location.pathname)?.label || 'Internal Marks System'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-full py-1 pl-1.5 pr-4">
              <div className="h-6 w-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-indigo-400 font-bold">
                {user?.role?.substring(0, 2).toUpperCase()}
              </div>
              <span className="text-xs font-semibold text-slate-300">
                {user?.first_name ? `${user.first_name} ${user.last_name}` : user?.username}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 bg-slate-950">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

import React, { useState, useContext } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AuthContext } from '../contexts/AuthContext';
import { useToast } from '../hooks/useToast';
import { GraduationCap, Lock, User, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const { user, login } = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();
  const { addToast } = useToast();

  const { register, handleSubmit, formState: { errors } } = useForm();

  // Redirect instantly if the user is already authenticated
  if (user) {
    const role = user.role;
    if (role === 'FACULTY') return <Navigate to="/faculty" replace />;
    if (role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (role === 'COUNSELOR') return <Navigate to="/counselor" replace />;
    if (role === 'MANAGEMENT') return <Navigate to="/management" replace />;
  }

  const onSubmit = async (data) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const loggedUser = await login(data.username, data.password);
      addToast(`Successfully logged in as ${loggedUser.username}.`, "success");
      
      const role = loggedUser.role;
      if (role === 'FACULTY') navigate('/faculty');
      else if (role === 'ADMIN') navigate('/admin');
      else if (role === 'COUNSELOR') navigate('/counselor');
      else if (role === 'MANAGEMENT') navigate('/management');
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed');
      addToast(err.message || 'Login failed', "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glowing gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/60 border border-slate-800/80 p-8 rounded-3xl shadow-2xl backdrop-blur-xl relative z-10 flex flex-col items-center">
        <div className="h-14 w-14 rounded-2xl bg-indigo-650/15 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
          <GraduationCap size={32} />
        </div>
        <h2 className="text-xl font-extrabold text-slate-100 tracking-wide text-center">College Marks Portal</h2>
        <p className="text-xs text-slate-500 mt-1 mb-8 text-center tracking-wide">Enter your credentials to manage records</p>

        {errorMsg && (
          <div className="w-full bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs px-4 py-3 rounded-xl mb-5 flex items-center gap-2">
            <span className="font-semibold">Error:</span> {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="w-full flex flex-col gap-4">
          {/* Username Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-400 tracking-wide">Faculty ID / Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <User size={16} />
              </span>
              <input
                type="text"
                placeholder="Enter Username"
                className={`w-full bg-slate-950 border text-slate-100 text-sm pl-11 pr-4 py-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500 ${
                  errors.username ? 'border-rose-500 focus:ring-rose-500/50' : 'border-slate-800 focus:border-indigo-500/60'
                }`}
                {...register('username', { required: 'Username is required' })}
              />
            </div>
            {errors.username && <span className="text-[10px] text-rose-400 font-semibold">{errors.username.message}</span>}
          </div>

          {/* Password Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-400 tracking-wide">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className={`w-full bg-slate-950 border text-slate-100 text-sm pl-11 pr-11 py-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500 ${
                  errors.password ? 'border-rose-500 focus:ring-rose-500/50' : 'border-slate-800 focus:border-indigo-500/60'
                }`}
                {...register('password', { required: 'Password is required' })}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <span className="text-[10px] text-rose-400 font-semibold">{errors.password.message}</span>}
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-650 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/20 border-t-white" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;

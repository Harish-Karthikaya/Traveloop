import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Plane } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, loginWithGoogle } = useApp();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.firstName || !form.email || !form.password) { setError('Please fill in all required fields.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    const result = await register(form.email, form.password, form.firstName, form.lastName);
    setLoading(false);
    if (!result.success) { setError(result.error); return; }
    if (result.needsConfirmation) {
      setSuccess('✓ Account created! Check your email to confirm your account, then log in.');
    } else {
      navigate('/');
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    const result = await loginWithGoogle();
    if (!result.success) { setError(result.error); setGoogleLoading(false); }
  };

  const inputStyle = {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-950">
      {/* ── BACKGROUND IMAGE ── */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'url("/bg.png")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* ── CENTERED REGISTER CARD ── */}
      <div className="relative z-10 px-4 w-full flex justify-center py-10">
        <div className="w-full max-w-[460px] rounded-2xl p-8" style={{
          background: 'rgba(12, 20, 40, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(16px)',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.6)',
        }}>
          {/* logo */}
          <div className="flex justify-center mb-6">
            <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg" style={{ boxShadow: '0 8px 24px rgba(37, 99, 235, 0.4)' }}>
              <Plane className="w-7 h-7 text-white" style={{ transform: 'rotate(-35deg)' }}/>
            </div>
          </div>

          <div className="text-center mb-6">
            <h2 className="text-white font-bold text-2xl tracking-tight">Create Account</h2>
            <p className="text-slate-400 text-sm mt-1">Join Traveloop and start exploring</p>
          </div>

          {error && (
            <div className="mb-4 px-3 py-2 rounded-lg text-sm text-red-400 bg-red-500/10 border border-red-500/20">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 px-3 py-2 rounded-lg text-sm text-green-400 bg-green-500/10 border border-green-500/20">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-slate-300 text-xs font-semibold ml-1 uppercase tracking-wider">First Name</label>
                <div className="relative group">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors"/>
                  <input type="text" value={form.firstName} onChange={set('firstName')} placeholder="First name"
                    className="w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-all duration-200"
                    style={inputStyle} />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-slate-300 text-xs font-semibold ml-1 uppercase tracking-wider">Last Name</label>
                <div className="relative group">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors"/>
                  <input type="text" value={form.lastName} onChange={set('lastName')} placeholder="Last name"
                    className="w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-all duration-200"
                    style={inputStyle} />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-slate-300 text-xs font-semibold ml-1 uppercase tracking-wider">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors"/>
                <input type="email" value={form.email} onChange={set('email')} placeholder="Enter your email"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-all duration-200"
                  style={inputStyle} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-slate-300 text-xs font-semibold ml-1 uppercase tracking-wider">Password</label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors"/>
                <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder="Create a password (min 6 chars)"
                  className="w-full pl-11 pr-11 py-2.5 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-all duration-200"
                  style={inputStyle} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-slate-300 text-xs font-semibold ml-1 uppercase tracking-wider">Confirm Password</label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors"/>
                <input type="password" value={form.confirm} onChange={set('confirm')} placeholder="Confirm your password"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-all duration-200"
                  style={inputStyle} />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 mt-4 rounded-xl text-white font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98]"
              style={{ background: '#2563eb', boxShadow: '0 4px 20px rgba(37, 99, 235, 0.4)' }}>
              {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : 'Create Account'}
            </button>
          </form>

          {/* Social Register */}
          <div className="mt-8">
            <div className="relative flex items-center justify-center mb-6">
              <div className="flex-grow border-t border-slate-200/10"></div>
              <span className="flex-shrink mx-4 text-slate-500 text-xs font-semibold uppercase tracking-widest">Or sign up with</span>
              <div className="flex-grow border-t border-slate-200/10"></div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <button onClick={handleGoogle} disabled={googleLoading} className="flex items-center justify-center py-2.5 rounded-xl transition-all hover:bg-white/5 border border-white/10 disabled:opacity-60" title="Sign up with Google">
                {googleLoading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                ) : (
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z" fill="#EA4335"/>
                  </svg>
                )}
              </button>
              <button className="flex items-center justify-center py-2.5 rounded-xl transition-all hover:bg-white/5 border border-white/10" title="Sign up with Facebook">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#1877F2]" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </button>
              <button className="flex items-center justify-center py-2.5 rounded-xl transition-all hover:bg-white/5 border border-white/10" title="Sign up with Twitter">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#1DA1F2]" fill="currentColor">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.84 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                </svg>
              </button>
            </div>
          </div>

          <p className="text-center text-slate-400 text-sm mt-8 font-medium">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-bold transition-colors">Sign in</Link>
          </p>
          
          <div className="mt-6 pt-6 border-t border-slate-200/5 text-center">
            <p className="text-slate-600 text-xs tracking-wide uppercase font-semibold">© 2026 Traveloop. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

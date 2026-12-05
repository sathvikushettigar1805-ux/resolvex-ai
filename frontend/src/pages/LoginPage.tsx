import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Button, Card, CardContent, Input } from '../components/UI';
import { Mail, Lock, Shield, ArrowRight, AlertCircle, Eye } from 'lucide-react';
import { initializeDemoData, setCurrentUser } from '../services/storageService';
import type { Language } from '../types';

type UserRole = 'student' | 'admin';

interface LoginForm {
  email: string;
  password: string;
  role: UserRole;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/user';

  const [form, setForm] = useState<LoginForm>({
    email: '',
    password: '',
    role: 'student',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const adminDomains = ['admin.college.edu.in', 'college.edu.in'];

  const validateEmail = (email: string, role: UserRole) => {
    if (!email) return 'Email is required';
    if (!email.includes('@')) return 'Invalid email format';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Invalid email format';

    if (role === 'admin') {
      const domain = email.split('@')[1];
      if (!adminDomains.includes(domain)) {
        return 'Please use your admin email (@admin.college.edu.in or @college.edu.in)';
      }
    }
    return null;
  };

  const handleRoleChange = (role: UserRole) => {
    setForm(prev => ({ ...prev, role, email: '' }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const emailError = validateEmail(form.email, form.role);
    if (emailError) {
      setError(emailError);
      return;
    }
    if (!form.password) {
      setError('Password is required');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);

    await new Promise(resolve => setTimeout(resolve, 800));

    const usersKey = 'resolvex_users';
    const users = JSON.parse(localStorage.getItem(usersKey) || '[]');
    const existingUser = users.find((u: any) => u.email === form.email && u.role === form.role);

    if (!existingUser) {
      setError('Account not found. Please register first.');
      setIsLoading(false);
      return;
    }

    if (existingUser.password !== form.password) {
      setError('Invalid password');
      setIsLoading(false);
      return;
    }

    const { password, ...safeUser } = existingUser;
    setCurrentUser(safeUser);
    initializeDemoData();
    setIsLoading(false);
    navigate(from, { replace: true });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const emailError = validateEmail(form.email, form.role);
    if (emailError) {
      setError(emailError);
      return;
    }
    if (!form.password) {
      setError('Password is required');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);

    await new Promise(resolve => setTimeout(resolve, 800));

    const usersKey = 'resolvex_users';
    const users = JSON.parse(localStorage.getItem(usersKey) || '[]');
    const existingUser = users.find((u: any) => u.email === form.email && u.role === form.role);

    if (existingUser) {
      setError('Account already exists. Please sign in instead.');
      setIsLoading(false);
      return;
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      email: form.email,
      name: form.email.split('@')[0],
      role: form.role,
      password: form.password,
      verified: true,
      preferredLanguage: 'en' as Language,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    localStorage.setItem(usersKey, JSON.stringify(users));

    const { password, ...safeUser } = newUser;
    setCurrentUser(safeUser);
    initializeDemoData();
    setIsLoading(false);
    navigate(from, { replace: true });
  };

  const demoAccounts = [
    { email: 'student@gmail.com', password: 'student123', role: 'student' as UserRole },
    { email: 'admin@admin.college.edu.in', password: 'admin123', role: 'admin' as UserRole },
  ];

  const [isRegister, setIsRegister] = useState(false);

  return (
    <Layout showHeader={false} showSidebar={false}>
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <Link to="/" className="inline-flex items-center justify-center gap-3 mb-8">
              <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                <Shield className="w-8 h-8" />
              </div>
              <div className="text-left">
                <h1 className="text-2xl font-extrabold text-slate-900">Resolve<span className="text-blue-600">X</span></h1>
                <p className="text-xs text-blue-600 font-bold uppercase tracking-wider">Campus Intelligence</p>
              </div>
            </Link>

            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              {isRegister ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-slate-600">
              {isRegister
                ? 'Register for ResolveX campus support'
                : 'Sign in to access your campus support dashboard'}
            </p>
          </div>

          <div className="mb-6 p-4 rounded-xl bg-blue-50 border border-blue-100">
            <p className="text-xs font-bold text-blue-800 mb-3 flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-blue-500" />
              Demo Accounts (Auto-verified)
            </p>
            <div className="space-y-2 text-xs">
              {demoAccounts.map((acc, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setForm({ email: acc.email, password: acc.password, role: acc.role });
                    setIsRegister(false);
                    setError('');
                  }}
                  className="w-full text-left p-2 rounded-lg bg-white border border-blue-100 hover:bg-blue-50 transition-colors flex items-center justify-between"
                >
                  <span className="font-mono text-blue-700">{acc.email}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700 uppercase">
                    {acc.role}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <Card variant="elevated">
            <CardContent className="p-8 space-y-6">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-red-700 text-sm animate-slide-up">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {!isRegister ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Access Type</label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { value: 'student', label: 'Student', icon: '🎓', desc: 'AI Assistant & Tickets' },
                        { value: 'admin', label: 'Administrator', icon: '🛡️', desc: 'Command Dashboard' },
                      ].map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleRoleChange(opt.value as UserRole)}
                          className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                            form.role === opt.value
                              ? 'border-blue-500 bg-blue-50 shadow-lg shadow-blue-500/10'
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <span className="text-2xl">{opt.icon}</span>
                          <span className="font-bold text-slate-900">{opt.label}</span>
                          <span className="text-[10px] text-slate-500 text-center px-2">{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="email" className="label">
                      {form.role === 'student' ? 'Email Address' : 'Admin Email'}
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder={form.role === 'student' ? 'yourname@gmail.com' : 'admin@admin.college.edu.in'}
                        value={form.email}
                        onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                        className="pl-11"
                        autoComplete="email"
                        required
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {form.role === 'student'
                        ? 'Use any email (Gmail, Outlook, etc.)'
                        : 'Use your @admin.college.edu.in or @college.edu.in email'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="password" className="label">Password</label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                      >
                        {showPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        value={form.password}
                        onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
                        className="pl-11 pr-20"
                        autoComplete="current-password"
                        required
                      />
                      <Eye
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 cursor-pointer"
                        onClick={() => setShowPassword(!showPassword)}
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full btn-primary h-12 text-lg" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign In
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Access Type</label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { value: 'student', label: 'Student', icon: '🎓', desc: 'AI Assistant & Tickets' },
                        { value: 'admin', label: 'Administrator', icon: '🛡️', desc: 'Command Dashboard' },
                      ].map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleRoleChange(opt.value as UserRole)}
                          className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                            form.role === opt.value
                              ? 'border-blue-500 bg-blue-50 shadow-lg shadow-blue-500/10'
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <span className="text-2xl">{opt.icon}</span>
                          <span className="font-bold text-slate-900">{opt.label}</span>
                          <span className="text-[10px] text-slate-500 text-center px-2">{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="email" className="label">
                      {form.role === 'student' ? 'Email Address' : 'Admin Email'}
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder={form.role === 'student' ? 'yourname@gmail.com' : 'admin@admin.college.edu.in'}
                        value={form.email}
                        onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                        className="pl-11"
                        autoComplete="email"
                        required
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {form.role === 'student'
                        ? 'Use any email (Gmail, Outlook, etc.)'
                        : 'Use your @admin.college.edu.in or @college.edu.in email'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="password" className="label">Password</label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                      >
                        {showPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        value={form.password}
                        onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
                        className="pl-11 pr-20"
                        autoComplete="new-password"
                        required
                      />
                      <Eye
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 cursor-pointer"
                        onClick={() => setShowPassword(!showPassword)}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">Minimum 6 characters</p>
                  </div>

                  <Button type="submit" className="w-full btn-primary h-12 text-lg" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Creating account...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </form>
              )}

              <div className="text-center pt-4 border-t border-slate-200">
                {isRegister ? (
                  <p className="text-sm text-slate-600">
                    Already have an account?{' '}
                    <button
                      onClick={() => setIsRegister(false)}
                      className="text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      Sign In
                    </button>
                  </p>
                ) : (
                  <p className="text-sm text-slate-600">
                    New to ResolveX?{' '}
                    <button
                      onClick={() => setIsRegister(true)}
                      className="text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      Create Account
                    </button>
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="mt-6 text-center">
            <p className="text-xs text-slate-400 flex items-center justify-center gap-1">
              <Shield className="w-3.5 h-3.5" />
              Your data is encrypted and never shared. Compliant with campus privacy policies.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
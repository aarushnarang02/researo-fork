import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Building, ArrowLeft, RefreshCw, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { API_URL, APP_NAME } from '../../constants';
import OtpInput from './OtpInput';
import { validateEmail, validatePassword, normalizeEmail } from '../../lib/authValidation';

type UserType = 'student' | 'professor' | 'business';
type SignupStep = 1 | 2 | 3;

const StaticAuthSection = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');

  // ── Login state ────────────────────────────────────────────────────────────
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // ── Signup state ───────────────────────────────────────────────────────────
  const [signupStep, setSignupStep] = useState<SignupStep>(1);
  const [userType, setUserType] = useState<UserType>('student');
  const [signupEmail, setSignupEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [verifiedToken, setVerifiedToken] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [name, setName] = useState('');
  const [university, setUniversity] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // AUTH-35: redirect to dashboard if already logged in
  useEffect(() => {
    if (localStorage.getItem('token')) {
      navigate('/dashboard');
    }
  }, [navigate]);

  // Reset signup state when switching back to login
  const switchTab = (tab: 'login' | 'signup') => {
    setActiveTab(tab);
    setError('');
    if (tab === 'signup') {
      setSignupStep(1);
      setOtp('');
      setVerifiedToken('');
    }
  };

  // Resend cooldown ticker
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = setInterval(() => setResendCooldown(s => s - 1), 1000);
    return () => clearInterval(id);
  }, [resendCooldown]);

  // ── Login ──────────────────────────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await fetch(`${API_URL}/auth/send-ip`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailId: loginData.email }),
      });

      const userTypes: UserType[] = ['student', 'professor', 'business'];
      let userData = null;
      let correctUserType: UserType | null = null;

      for (const type of userTypes) {
        try {
          const res = await fetch(`${API_URL}/auth/signin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: loginData.email, password: loginData.password, role: type }),
          });
          if (res.ok) {
            userData = await res.json();
            correctUserType = type;
            break;
          }
        } catch { /* try next */ }
      }

      if (!userData || !correctUserType) throw new Error('Invalid email or password');

      const { token, user } = userData;
      localStorage.setItem('token', token);
      localStorage.setItem('userId', user.id);
      localStorage.setItem('userRole', correctUserType);
      localStorage.setItem('user', JSON.stringify({ ...user, role: correctUserType, type: correctUserType }));
      if (correctUserType === 'business') {
        localStorage.setItem('companyName', user.companyName || '');
      } else {
        localStorage.setItem('fullName', user.name || user.fullName || '');
      }

      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // ── Signup Step 1: Send OTP ────────────────────────────────────────────────
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const normalized = normalizeEmail(signupEmail);

    const emailError = validateEmail(normalized);
    if (emailError) { setError(emailError); return; }

    setLoading(true);
    try {
      // AUTH-17: check if already registered before sending OTP
      const checkRes = await fetch(`${API_URL}/auth/check-existence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalized }),
      });
      const checkData = await checkRes.json();
      if (checkData.exists) {
        setError('This email is already registered. Please sign in instead.');
        setLoading(false);
        return;
      }

      setSignupEmail(normalized);
      await fetch(`${API_URL}/email/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalized }),
      });
      toast.success('Verification code sent! Check your inbox.');
      setSignupStep(2);
      setResendCooldown(60);
    } catch (err: any) {
      setError('Failed to send verification email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Signup Step 2: Verify OTP ──────────────────────────────────────────────
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) { setError('Please enter the full 6-digit code.'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/email/validate-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: signupEmail, code: otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid or expired code');
      setVerifiedToken(data.verifiedToken);
      toast.success('Email verified!');
      setSignupStep(3);
    } catch (err: any) {
      setError(err.message);
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  // ── Signup Step 2: Resend OTP ──────────────────────────────────────────────
  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setLoading(true);
    try {
      await fetch(`${API_URL}/email/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: signupEmail }),
      });
      toast.success('New code sent!');
      setOtp('');
      setResendCooldown(60);
    } catch {
      toast.error('Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  // ── Signup Step 3: Create Account ──────────────────────────────────────────
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    const pwError = validatePassword(password);
    if (pwError) { setError(pwError); return; }
    setError('');
    setLoading(true);
    try {
      const payload: Record<string, string> = {
        fullName: name,
        email: signupEmail,
        password,
        verifiedToken,
      };
      if (userType === 'student') payload.university = university;
      if (userType === 'professor') payload.university = university;
      if (userType === 'business') payload.companyName = companyName;

      const res = await fetch(`${API_URL}/auth/${userType}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');

      const { token, user, role } = data;
      localStorage.setItem('token', token);
      localStorage.setItem('userId', user.id);
      localStorage.setItem('userRole', role);
      localStorage.setItem('user', JSON.stringify(user));
      if (role === 'business') {
        localStorage.setItem('companyName', user.companyName || '');
      } else {
        localStorage.setItem('fullName', user.fullName || '');
      }

      fetch(`${API_URL}/email/signup-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: signupEmail }),
      }).catch(() => {});

      toast.success(`Welcome to ${APP_NAME}!`);
      if (userType === 'professor') toast('Your account is pending admin approval.', { icon: 'ℹ️' });
      navigate('/dashboard');
    } catch (err: any) {
      const msg = err.message || 'Registration failed';
      setError(msg);
      if (msg.includes('verified')) {
        setSignupStep(2);
        setOtp('');
        setVerifiedToken('');
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <section id="auth" className="py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-6">

            {/* Tab switcher */}
            <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
              <button
                onClick={() => switchTab('login')}
                className={`flex-1 py-2 px-3 rounded-md font-semibold text-sm transition-all ${
                  activeTab === 'login' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-600 hover:text-red-600'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => switchTab('signup')}
                className={`flex-1 py-2 px-3 rounded-md font-semibold text-sm transition-all ${
                  activeTab === 'signup' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-600 hover:text-red-600'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-xs flex items-start justify-between gap-2">
                <span>{error}</span>
                <button type="button" onClick={() => setError('')} className="shrink-0 text-danger-400 hover:text-danger-600">
                  <X size={14} />
                </button>
              </div>
            )}

            <AnimatePresence mode="wait">

              {/* ════════════════════ LOGIN ════════════════════ */}
              {activeTab === 'login' && (
                <motion.div key="login" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                  <h3 className="text-xl font-semibold text-gray-900 mb-1 text-center">Sign In</h3>
                  <p className="text-gray-600 mb-4 text-center text-sm">Enter your credentials to access your account</p>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label htmlFor="loginEmail" className="block text-xs font-medium text-gray-700 mb-1">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                          type="email" id="loginEmail" placeholder="Enter your email"
                          value={loginData.email}
                          onChange={e => setLoginData(d => ({ ...d, email: e.target.value.toLowerCase() }))}
                          className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                          maxLength={254}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="loginPassword" className="block text-xs font-medium text-gray-700 mb-1">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                          type={showLoginPassword ? 'text' : 'password'} id="loginPassword" placeholder="Enter your password"
                          value={loginData.password} onChange={e => setLoginData(d => ({ ...d, password: e.target.value }))}
                          className="w-full pl-8 pr-10 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                          required
                        />
                        <button type="button" onClick={() => setShowLoginPassword(v => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                          {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <button type="submit" disabled={loading}
                      className="w-full py-2 px-4 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold rounded-lg transition-colors text-sm">
                      {loading ? 'Signing in…' : 'Sign In'}
                    </button>

                    <div className="text-center">
                      <a href="/forgot-password" className="text-red-600 hover:text-red-700 text-xs">Forgot your password?</a>
                    </div>
                  </form>
                </motion.div>
              )}

              {/* ════════════════════ SIGNUP ════════════════════ */}
              {activeTab === 'signup' && (
                <motion.div key="signup" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>

                  {/* Step indicator */}
                  <div className="flex items-center justify-center mb-5">
                    {(['Email', 'Verify', 'Details'] as const).map((label, i) => (
                      <div key={label} className="flex items-center">
                        <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold
                          ${signupStep > i + 1 ? 'bg-green-500 text-white' :
                            signupStep === i + 1 ? 'bg-red-500 text-white' :
                            'bg-gray-200 text-gray-500'}`}>
                          {signupStep > i + 1 ? '✓' : i + 1}
                        </div>
                        <span className={`ml-1 text-xs hidden sm:inline ${signupStep === i + 1 ? 'text-red-600 font-medium' : 'text-gray-400'}`}>
                          {label}
                        </span>
                        {i < 2 && <div className={`w-6 h-0.5 mx-2 ${signupStep > i + 1 ? 'bg-green-400' : 'bg-gray-200'}`} />}
                      </div>
                    ))}
                  </div>

                  <AnimatePresence mode="wait">

                    {/* Step 1: Email + type */}
                    {signupStep === 1 && (
                      <motion.div key="s1" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                        <p className="text-center text-sm text-gray-500 mb-4">Enter your email to get started</p>
                        <form onSubmit={handleSendOtp} className="space-y-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-2">I am a:</label>
                            <div className="grid grid-cols-3 gap-2">
                              {([
                                { value: 'student', label: 'Student', icon: <User size={14} /> },
                                { value: 'professor', label: 'Professor', icon: <User size={14} /> },
                                { value: 'business', label: 'Business', icon: <Building size={14} /> },
                              ] as { value: UserType; label: string; icon: React.ReactNode }[]).map(t => (
                                <button key={t.value} type="button" onClick={() => setUserType(t.value)}
                                  className={`p-2 border-2 rounded-lg flex flex-col items-center gap-1 text-xs font-medium transition-all
                                    ${userType === t.value ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}>
                                  {t.icon}<span>{t.label}</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label htmlFor="signupEmail" className="block text-xs font-medium text-gray-700 mb-1">Email Address</label>
                            <div className="relative">
                              <Mail className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                              <input type="email" id="signupEmail" placeholder="your@email.com"
                                value={signupEmail}
                                onChange={e => setSignupEmail(e.target.value.toLowerCase())}
                                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                                maxLength={254}
                                required />
                            </div>
                          </div>

                          <button type="submit" disabled={loading}
                            className="w-full py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold rounded-lg text-sm transition-colors">
                            {loading ? 'Sending…' : 'Send Verification Code'}
                          </button>
                        </form>
                      </motion.div>
                    )}

                    {/* Step 2: OTP */}
                    {signupStep === 2 && (
                      <motion.div key="s2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                        <p className="text-center text-sm text-gray-500 mb-1">We sent a 6-digit code to</p>
                        <p className="text-center text-sm font-semibold text-slate-700 mb-4">{signupEmail}</p>
                        <form onSubmit={handleVerifyOtp} className="space-y-4">
                          <OtpInput value={otp} onChange={setOtp} />
                          <button type="submit" disabled={loading || otp.length < 6}
                            className="w-full py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold rounded-lg text-sm transition-colors">
                            {loading ? 'Verifying…' : 'Verify Email'}
                          </button>
                        </form>
                        <div className="mt-3 flex items-center justify-between text-xs">
                          <button type="button" onClick={() => { setSignupStep(1); setOtp(''); setError(''); }}
                            className="flex items-center gap-1 text-gray-500 hover:text-gray-700">
                            <ArrowLeft size={13} /> Back
                          </button>
                          <button type="button" onClick={handleResend} disabled={resendCooldown > 0 || loading}
                            className="flex items-center gap-1 text-red-600 hover:text-red-700 disabled:text-gray-400 disabled:cursor-not-allowed">
                            <RefreshCw size={13} />
                            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 3: Details */}
                    {signupStep === 3 && (
                      <motion.div key="s3" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                        <p className="text-center text-sm text-gray-500 mb-4">Fill in your details to complete signup</p>
                        <form onSubmit={handleCreateAccount} className="space-y-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Full Name</label>
                            <input type="text" placeholder="Enter your full name" value={name} onChange={e => setName(e.target.value)}
                              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                              required />
                          </div>

                          {(userType === 'student' || userType === 'professor') && (
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                University{userType === 'student' ? ' (Optional)' : ''}
                              </label>
                              <input type="text" placeholder="Enter your university" value={university} onChange={e => setUniversity(e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                                required={userType === 'professor'} />
                            </div>
                          )}

                          {userType === 'business' && (
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">Company Name</label>
                              <input type="text" placeholder="Enter your company name" value={companyName} onChange={e => setCompanyName(e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                                required />
                            </div>
                          )}

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
                            <div className="relative">
                              <Lock className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                              <input type={showPassword ? 'text' : 'password'} placeholder="Min 8 chars, 1 uppercase, 1 number"
                                value={password} onChange={e => setPassword(e.target.value)}
                                className="w-full pl-8 pr-10 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                                required minLength={8} maxLength={128} />
                              <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Confirm Password</label>
                            <div className="relative">
                              <Lock className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                              <input type={showConfirm ? 'text' : 'password'} placeholder="Repeat your password"
                                value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                                className="w-full pl-8 pr-10 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                                required maxLength={128} />
                              <button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            </div>
                          </div>

                          {userType === 'professor' && (
                            <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded p-2">
                              Professor accounts require admin approval before you can log in.
                            </p>
                          )}

                          <button type="submit" disabled={loading}
                            className="w-full py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold rounded-lg text-sm transition-colors">
                            {loading ? 'Creating account…' : 'Create Account'}
                          </button>
                        </form>
                      </motion.div>
                    )}

                  </AnimatePresence>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StaticAuthSection;

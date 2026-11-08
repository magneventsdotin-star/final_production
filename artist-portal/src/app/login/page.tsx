"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { loginWithGoogle, loginWithManual, switchDemoArtist } = useArtistAuth();

  const [authMode, setAuthMode] = useState<'otp' | 'password'>('otp');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [simulatedSentOtp, setSimulatedSentOtp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isPhoneValid = /^[6-9]\d{9}$/.test(phone.trim());

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPhoneValid) {
      toast.error('Please enter a valid 10-digit Indian phone number (starting with 6-9)');
      return;
    }
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setSimulatedSentOtp(generatedOtp);
    setTimeout(() => {
      setIsSubmitting(false);
      setOtpStep(true);
      toast.success(`OTP sent to +91 ${phone}! (Demo OTP: ${generatedOtp})`);
    }, 500);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== simulatedSentOtp && otp !== '123456') {
      toast.error('Invalid OTP. Please check the code and try again.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { needOnboarding } = await loginWithManual(email, phone);
      toast.success('Authentication successful! Welcome to Magnevents.');
      if (needOnboarding) {
        router.push('/onboard/complete-profile');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      toast.error('Sign-in failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { needOnboarding } = await loginWithManual(email, phone || '9876543210');
      toast.success('Welcome back!');
      if (needOnboarding) {
        router.push('/onboard/complete-profile');
      } else {
        router.push('/dashboard');
      }
    } catch (e) {
      toast.error('Login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1F1D20] flex items-center justify-center p-4 sm:p-6 lg:p-8 text-[#F5F0E9]">
      <div className="w-full max-w-md">
        {/* Header Branding */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-coral text-white font-bold text-xl shadow-xs mb-3">
            M
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Magnevents Artist Portal
          </h1>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            Access direct client demands, bidding, and live event schedules
          </p>
        </div>

        {/* Main Card */}
        <div className="flat-card p-6 sm:p-7">
          {/* Path A: Google OAuth Button */}
          <button
            onClick={() => loginWithGoogle()}
            type="button"
            className="w-full py-2.5 px-4 rounded-lg bg-[#1F1D20] hover:bg-[#2B282E] border border-white/[0.12] text-[#F5F0E9] font-medium text-xs flex items-center justify-center gap-2.5 transition-colors shadow-xs"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative my-5 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/[0.08]" />
            </div>
            <span className="relative px-3 text-[10px] font-semibold uppercase tracking-wider bg-[#252327] text-[#D8C4B7]/60">
              or sign in with
            </span>
          </div>

          {/* Mode Switcher: OTP or Password */}
          <div className="flex rounded-lg bg-[#1F1D20] p-1 border border-white/[0.08] mb-5">
            <button
              type="button"
              onClick={() => { setAuthMode('otp'); setOtpStep(false); }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                authMode === 'otp'
                  ? 'bg-[#252327] text-white shadow-xs border border-white/[0.08]'
                  : 'text-[#D8C4B7]/60 hover:text-white'
              }`}
            >
              Phone OTP
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('password'); setOtpStep(false); }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                authMode === 'password'
                  ? 'bg-[#252327] text-white shadow-xs border border-white/[0.08]'
                  : 'text-[#D8C4B7]/60 hover:text-white'
              }`}
            >
              Password
            </button>
          </div>

          {/* Form */}
          {authMode === 'otp' ? (
            !otpStep ? (
              <form onSubmit={handleSendOtp} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#D8C4B7]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="artist@example.com"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-[#F5F0E9] focus:border-coral focus:ring-1 focus:ring-coral outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#D8C4B7]/60 font-semibold">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="9876543210"
                      className="w-full pl-11 pr-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs font-mono text-[#F5F0E9] focus:border-coral focus:ring-1 focus:ring-coral outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-coral w-full py-2.5 text-xs font-semibold mt-2"
                >
                  {isSubmitting ? 'Sending...' : 'Send Verification OTP'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
                  <span>Code sent to +91 {phone}</span>
                  <button
                    type="button"
                    onClick={() => setOtpStep(false)}
                    className="underline text-[11px] font-semibold text-white"
                  >
                    Change
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                    6-Digit Security OTP
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full py-2.5 px-3 rounded-lg border border-white/[0.12] bg-[#171518] text-base tracking-widest text-center font-mono font-bold text-[#F5F0E9] focus:border-coral focus:ring-1 focus:ring-coral outline-none"
                  />
                  <p className="text-[11px] text-[#D8C4B7]/60 mt-1 text-center">
                    Demo bypass: use code <strong className="text-white">123456</strong> or simulated code above
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-coral w-full py-2.5 text-xs font-semibold"
                >
                  {isSubmitting ? 'Verifying...' : 'Verify OTP & Enter'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )
          ) : (
            <form onSubmit={handlePasswordLogin} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#D8C4B7]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="artist@example.com"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-[#F5F0E9] focus:border-coral focus:ring-1 focus:ring-coral outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#D8C4B7]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-[#F5F0E9] focus:border-coral focus:ring-1 focus:ring-coral outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-coral w-full py-2.5 text-xs font-semibold mt-2"
              >
                {isSubmitting ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {/* Quick Demo Switcher */}
          <div className="mt-6 pt-5 border-t border-white/[0.08]">
            <p className="text-[10px] font-semibold text-[#D8C4B7]/60 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-coral" />
              Quick Persona Switcher (Demo):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  switchDemoArtist('artist-001');
                  router.push('/dashboard');
                }}
                className="p-2 rounded-lg bg-[#1F1D20] hover:bg-[#2B282E] border border-white/[0.08] text-left transition-colors flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="truncate">
                  <div className="font-semibold text-white">DJ Arjun</div>
                  <div className="text-[10px] text-emerald-400 font-medium">Verified Performer</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  switchDemoArtist('artist-002');
                  router.push('/dashboard');
                }}
                className="p-2 rounded-lg bg-[#1F1D20] hover:bg-[#2B282E] border border-white/[0.08] text-left transition-colors flex items-center gap-2"
              >
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="truncate">
                  <div className="font-semibold text-white">Priya Sharma</div>
                  <div className="text-[10px] text-amber-400 font-medium">Under Review</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  switchDemoArtist('artist-003');
                  router.push('/dashboard');
                }}
                className="p-2 rounded-lg bg-[#1F1D20] hover:bg-[#2B282E] border border-white/[0.08] text-left transition-colors flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <div className="truncate">
                  <div className="font-semibold text-white">Kabir Sen</div>
                  <div className="text-[10px] text-rose-400 font-medium">Action Needed</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  router.push('/onboard/complete-profile');
                }}
                className="p-2 rounded-lg bg-[#1F1D20] hover:bg-[#2B282E] border border-white/[0.08] text-left transition-colors flex items-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-coral shrink-0 ml-1 mr-1" />
                <div className="truncate">
                  <div className="font-semibold text-white">KYC Onboarding</div>
                  <div className="text-[10px] text-[#D8C4B7]/60 font-medium">Test 5-Step Flow</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-[11px] text-[#D8C4B7]/40 mt-4">
          Magnevents Artist Platform • Direct Booking & Fair Payouts
        </p>
      </div>
    </div>
  );
}

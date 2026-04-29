"use client"

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Cloud,
  GitBranch,
  HelpCircle,
  Globe,
  Zap,
} from 'lucide-react';

interface SignInPageProps {
  onSubmit?: (email: string, password: string, persistent: boolean) => Promise<void>;
  isLoading?: boolean;
}

export const SignInPage: React.FC<SignInPageProps> = ({ onSubmit, isLoading = false }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [persistent, setPersistent] = useState(false);

  // Animation refs
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const bgGlowsRef = useRef<HTMLDivElement[]>([]);
  const gridRef = useRef<HTMLDivElement>(null);

  // Initialize animations on mount
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

      // Grid background fade in
      if (gridRef.current) {
        gsap.set(gridRef.current, { opacity: 0 });
        tl.to(gridRef.current, { opacity: 0.3, duration: 0.8 }, 0);
      }

      // Animate background orbs
      bgGlowsRef.current.forEach((glow, index) => {
        if (glow) {
          gsap.set(glow, { scale: 0.8, opacity: 0 });
          tl.to(
            glow,
            { scale: 1, opacity: 1, duration: 1.2 },
            index === 0 ? 0.2 : 0.4
          );

          // Floating animation
          gsap.to(glow, {
            y: `${index === 0 ? -20 : 20}px`,
            duration: 4 + index * 0.5,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        }
      });

      // Panel entrance
      if (panelRef.current) {
        gsap.set(panelRef.current, { scale: 0.9, opacity: 0 });
        tl.to(
          panelRef.current,
          { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.2)' },
          0
        );
      }

      // Header animation
      if (headerRef.current) {
        gsap.set(headerRef.current, { y: -20, opacity: 0 });
        tl.to(
          headerRef.current,
          { y: 0, opacity: 1, duration: 0.6 },
          0.1
        );
      }

      // Form fields stagger animation
      const formElements = formRef.current?.querySelectorAll<HTMLElement>('.form-field');
      if (formElements && formElements.length > 0) {
        gsap.set(formElements, { y: 20, opacity: 0 });
        tl.to(
          formElements,
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.1 },
          0.3
        );
      }

      // Status ticker animation
      if (statusRef.current) {
        gsap.set(statusRef.current, { y: 30, opacity: 0 });
        tl.to(
          statusRef.current,
          { y: 0, opacity: 1, duration: 0.6 },
          0.5
        );
      }

      // Pulse animation on active status
      const pulseElement = statusRef.current?.querySelector('[data-pulse="true"]');
      if (pulseElement) {
        gsap.to(pulseElement, {
          scale: 1.2,
          opacity: 0.5,
          duration: 1.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Input focus animation
  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    gsap.to(e.target, {
      boxShadow: '0 4px 10px -2px rgba(234, 234, 0, 0.3)',
      duration: 0.3,
      overwrite: 'auto',
    });
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    gsap.to(e.target, {
      boxShadow: '0 0px 0px rgba(234, 234, 0, 0)',
      duration: 0.3,
      overwrite: 'auto',
    });
  };

  // Form submission
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const submitBtn = e.currentTarget.querySelector('button[type="submit"]');
    if (submitBtn) {
      gsap.to(submitBtn, {
        scale: 0.95,
        duration: 0.1,
        yoyo: true,
        repeat: 1,
      });
    }

    if (onSubmit) {
      await onSubmit(email, password, persistent);
    }
  };

  // Button hover animations
  const handleButtonHover = (e: React.MouseEvent<HTMLButtonElement>) => {
    gsap.to(e.currentTarget, {
      boxShadow: '0 0 20px rgba(234, 234, 0, 0.4)',
      duration: 0.3,
      overwrite: 'auto',
    });
  };

  const handleButtonHoverEnd = (e: React.MouseEvent<HTMLButtonElement>) => {
    gsap.to(e.currentTarget, {
      boxShadow: '0 0 0px rgba(234, 234, 0, 0)',
      duration: 0.3,
      overwrite: 'auto',
    });
  };

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen w-full flex flex-col items-center justify-center bg-black text-white font-['Playfair_Display'] overflow-hidden"
    >
      {/* Grid Pattern Background */}
      <div
        ref={gridRef}
        className="absolute inset-0 opacity-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255, 255, 0, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 0, 0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Animated Background Orbs */}
      <div
        ref={(el) => {
          if (el) bgGlowsRef.current[0] = el;
        }}
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-[120px] pointer-events-none opacity-0"
        style={{ background: 'rgba(116, 209, 255, 0.1)' }}
      />
      <div
        ref={(el) => {
          if (el) bgGlowsRef.current[1] = el;
        }}
        className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-[120px] pointer-events-none opacity-0"
        style={{ background: 'rgba(234, 234, 0, 0.1)' }}
      />

      {/* Main Content */}
      <main className="relative w-full max-w-md z-10 px-4">
        {/* Glass Panel */}
        <div
          ref={panelRef}
          className="backdrop-blur-[40px] bg-white/3 border border-yellow-400 border-opacity-30 p-8 md:p-12 rounded-lg flex flex-col gap-8 shadow-[0_0_15px_rgba(234,234,0,0.2)]"
        >
          {/* Header */}
          <div ref={headerRef} className="flex flex-col items-center text-center gap-2">
            <div className="w-16 h-16 mb-2 flex items-center justify-center">
              <Zap
                size={56}
                className="text-yellow-400 drop-shadow-[0_0_10px_#eaea00]"
                fill="currentColor"
              />
            </div>
            <h1 className="font-['Playfair_Display'] font-bold text-4xl tracking-tight text-white">
              ACCESS_PORTAL
            </h1>
            <p className="font-['Lora'] text-xs text-white/60 uppercase tracking-widest font-semibold">
              Tactical Imaging Environment v2.4.0
            </p>
          </div>

          {/* Login Form */}
          <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Email Field */}
            <div className="form-field flex flex-col gap-1">
              <label className="font-['Lora'] text-xs text-white/60 uppercase tracking-[0.2em] px-1 font-semibold">
                Operator_Identity
              </label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 w-5 h-5" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={handleInputFocus}
                  onBlur={handleInputBlur}
                  placeholder="USER_EMAIL@TAC_IMAGE.COM"
                  className="w-full bg-black/80 border-0 border-b border-white/10 py-4 pl-10 pr-4 text-sm font-mono text-white placeholder:text-white/20 focus:border-yellow-400 focus:outline-none focus:ring-0 rounded-none transition-all"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="form-field flex flex-col gap-1">
              <label className="font-['Lora'] text-xs text-white/60 uppercase tracking-[0.2em] px-1 font-semibold">
                Security_Key
              </label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 w-5 h-5" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={handleInputFocus}
                  onBlur={handleInputBlur}
                  placeholder="••••••••••••"
                  className="w-full bg-black/80 border-0 border-b border-white/10 py-4 pl-10 pr-12 text-sm font-mono text-white placeholder:text-white/20 focus:border-yellow-400 focus:outline-none focus:ring-0 rounded-none transition-all"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-yellow-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>

            {/* Checkbox and Link */}
            <div className="form-field flex justify-between items-center px-1">
              <label className="flex items-center gap-2 cursor-pointer group">
                <Checkbox
                  checked={persistent}
                  onCheckedChange={(checked) =>
                    setPersistent(checked as boolean)
                  }
                  className="w-4 h-4 bg-black border-white/20 border rounded-sm"
                  disabled={isLoading}
                />
                <span className="font-['Lora'] text-xs text-white/60 uppercase tracking-widest group-hover:text-white transition-colors font-semibold">
                  Persistent_Session
                </span>
              </label>
              <a
                href="#"
                className="font-['Lora'] text-xs text-cyan-400 uppercase tracking-widest hover:text-cyan-300 transition-colors font-semibold"
              >
                Recover_Access
              </a>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="form-field w-full py-4 bg-black border-2 border-yellow-400 text-yellow-400 font-['Playfair_Display'] font-semibold tracking-widest text-sm hover:bg-yellow-400 hover:text-black hover:shadow-[0_0_20px_rgba(234,234,0,0.4)] transition-all active:scale-95 mt-4 flex items-center justify-center gap-2 rounded-none disabled:opacity-75 disabled:cursor-not-allowed"
              onMouseEnter={handleButtonHover}
              onMouseLeave={handleButtonHoverEnd}
            >
              {isLoading ? 'PROCESSING...' : 'INITIALIZE_LOGIN'}
              <span>→</span>
            </Button>
          </form>

          {/* Divider */}
          <div className="form-field flex items-center gap-4">
            <div className="h-px flex-1 bg-white/10" />
            <span className="font-['Lora'] text-xs text-white/40 uppercase tracking-widest font-semibold">
              External_Auth
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* OAuth Buttons */}
          <div className="form-field grid grid-cols-2 gap-4">
            <Button
              type="button"
              disabled={isLoading}
              variant="outline"
              className="flex items-center justify-center gap-3 py-3 border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/30 transition-all text-xs font-['Lora'] font-semibold uppercase tracking-wider text-white rounded-none disabled:opacity-50 disabled:cursor-not-allowed"
              onMouseEnter={handleButtonHover}
              onMouseLeave={handleButtonHoverEnd}
            >
              <Cloud size={18} className="text-cyan-400" />
              Google
            </Button>
            <Button
              type="button"
              disabled={isLoading}
              variant="outline"
              className="flex items-center justify-center gap-3 py-3 border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/30 transition-all text-xs font-['Lora'] font-semibold uppercase tracking-wider text-white rounded-none disabled:opacity-50 disabled:cursor-not-allowed"
              onMouseEnter={handleButtonHover}
              onMouseLeave={handleButtonHoverEnd}
            >
              <GitBranch size={18} className="text-cyan-300" />
              Github
            </Button>
          </div>

          {/* Sign Up Link */}
          <div className="form-field text-center">
            <p className="font-['Lora'] text-sm text-white/60">
              New Operator?{' '}
              <a
                href="#"
                className="text-yellow-400 font-semibold hover:underline underline-offset-4"
              >
                ENLIST_NOW
              </a>
            </p>
          </div>
        </div>

        {/* System Status Ticker */}
        <div
          ref={statusRef}
          className="mt-6 flex items-center justify-center gap-6 px-4 flex-wrap"
        >
          {[
            {
              label: 'Core_Online',
              color: '#61f9e9',
              glow: '#61f9e9',
              pulse: true,
            },
            {
              label: 'Edge_Sync_Active',
              color: '#74d1ff',
              glow: '#74d1ff',
              pulse: false,
            },
            {
              label: 'Ping: 12ms',
              color: 'rgba(234, 234, 0, 0.3)',
              glow: '#eaea00',
              pulse: false,
            },
          ].map((status, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span
                data-pulse={status.pulse ? 'true' : 'false'}
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: status.color,
                  boxShadow: `0 0 8px ${status.glow}`,
                }}
              />
              <span className="text-xs text-white/40 uppercase tracking-widest font-['Lora'] font-semibold whitespace-nowrap">
                {status.label}
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default SignInPage;
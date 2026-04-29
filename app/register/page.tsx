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
  Wifi,
} from 'lucide-react';

interface TacticalLoginProps {
  onSubmit?: (email: string, password: string, persistent: boolean) => void;
}

export const TacticalLogin: React.FC<TacticalLoginProps> = ({ onSubmit }) => {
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

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Initial animation timeline
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

      // Fade in grid background
      gsap.set(gridRef.current, { opacity: 0 });
      tl.to(gridRef.current, { opacity: 0.3, duration: 0.8 }, 0);

      // Animate glowing orbs
      bgGlowsRef.current.forEach((glow, index) => {
        gsap.set(glow, { scale: 0.8, opacity: 0 });
        tl.to(
          glow,
          { scale: 1, opacity: 1, duration: 1.2 },
          index === 0 ? 0.2 : 0.4
        );

        // Gentle floating animation
        gsap.to(glow, {
          y: `${index === 0 ? -20 : 20}px`,
          duration: 4 + index * 0.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      // Panel entrance with scale and opacity
      gsap.set(panelRef.current, { scale: 0.9, opacity: 0 });
      tl.to(
        panelRef.current,
        { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.2)' },
        0
      );

      // Header animation
      gsap.set(headerRef.current, { y: -20, opacity: 0 });
      tl.to(
        headerRef.current,
        { y: 0, opacity: 1, duration: 0.6 },
        0.1
      );

      // Form fields stagger animation
      const formElements = formRef.current?.querySelectorAll<HTMLElement>('.form-field');
      gsap.set(formElements, { y: 20, opacity: 0 });
      tl.to(
        formElements,
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.1 },
        0.3
      );

      // Status ticker animation
      gsap.set(statusRef.current, { y: 30, opacity: 0 });
      tl.to(
        statusRef.current,
        { y: 0, opacity: 1, duration: 0.6 },
        0.5
      );

      // Pulse animation on the active status indicator
      const pulseElement = statusRef.current?.querySelector(
        '[data-pulse="true"]'
      );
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

  // Hover animation for form inputs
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

  // Submit handler with animation
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Button click animation
    const submitBtn = e.currentTarget.querySelector('button[type="submit"]');
    gsap.to(submitBtn, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });

    // Simulate submission
    onSubmit?.(email, password, persistent);

    // Add success feedback animation
    await gsap.to(submitBtn, {
      boxShadow: '0 0 30px rgba(234, 234, 0, 0.6)',
      duration: 0.5,
    });
  };

  // Hover animation for buttons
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
      className="relative min-h-screen w-full flex flex-col items-center justify-center bg-black text-white font-['Space_Grotesk'] overflow-hidden"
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

      {/* Animated Glowing Orbs */}
      <div
        ref={(el) => {
          if (el) bgGlowsRef.current[0] = el;
        }}
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-400 rounded-full blur-[120px] pointer-events-none opacity-0"
        style={{ background: 'rgba(116, 209, 255, 0.1)' }}
      />
      <div
        ref={(el) => {
          if (el) bgGlowsRef.current[1] = el;
        }}
        className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-[120px] pointer-events-none opacity-0"
        style={{ background: 'rgba(234, 234, 0, 0.1)' }}
      />

      {/* Top Navigation */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-8 h-16 bg-black/60 backdrop-blur-md border-b border-white/15 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
        <div className="text-2xl font-black text-yellow-400 drop-shadow-[0_0_5px_#ffff00]">
          PicxY
        </div>

        <nav className="hidden md:flex items-center gap-8">
          {['Explore', 'Tools', 'Showcase'].map((item) => (
            <a
              key={item}
              className="text-white/70 hover:text-yellow-400 hover:drop-shadow-[0_0_8px_#ffff00] transition-all active:scale-95 duration-200 text-sm font-medium"
              href="#"
            >
              {item}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button
            className="p-2 hover:text-yellow-400 transition-colors text-white/70"
            title="Help"
          >
            <HelpCircle size={20} />
          </button>
          <button
            className="p-2 hover:text-yellow-400 transition-colors text-white/70"
            title="Language"
          >
            <Globe size={20} />
          </button>
          <Button
            variant="outline"
            className="px-6 py-2 border-yellow-400 text-yellow-400 text-sm font-bold uppercase tracking-widest hover:bg-yellow-400 hover:text-black transition-all active:scale-95"
          >
            Get Started
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative w-full max-w-md z-10 pt-20 pb-20">
        {/* Glass Panel Login Container */}
        <div
          ref={panelRef}
          className="backdrop-blur-[40px] bg-white/3 border border-yellow-400 border-opacity-30 p-8 md:p-12 rounded-lg flex flex-col gap-8 shadow-[0_0_15px_rgba(234,234,0,0.2)]"
        >
          {/* Branding Header */}
          <div ref={headerRef} className="flex flex-col items-center text-center gap-2">
            <div className="w-16 h-16 mb-2 flex items-center justify-center">
              <Zap
                size={56}
                className="text-yellow-400 drop-shadow-[0_0_10px_#eaea00]"
                fill="currentColor"
              />
            </div>
            <h1 className="font-black text-2xl tracking-tight text-white">
              ACCESS_PORTAL
            </h1>
            <p className="text-xs text-white/60 uppercase tracking-widest font-bold">
              Tactical Imaging Environment v2.4.0
            </p>
          </div>

          {/* Login Form */}
          <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Email Field */}
            <div className="form-field flex flex-col gap-1">
              <label className="text-xs text-white/60 uppercase tracking-[0.2em] px-1 font-bold">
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
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="form-field flex flex-col gap-1">
              <label className="text-xs text-white/60 uppercase tracking-[0.2em] px-1 font-bold">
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
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-yellow-400 transition-colors"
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
                />
                <span className="text-xs text-white/60 uppercase tracking-widest group-hover:text-white transition-colors font-bold">
                  Persistent_Session
                </span>
              </label>
              <a
                href="#"
                className="text-xs text-cyan-400 uppercase tracking-widest hover:text-cyan-300 transition-colors font-bold"
              >
                Recover_Access
              </a>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full py-4 bg-black border-2 border-yellow-400 text-yellow-400 font-bold tracking-widest text-sm hover:bg-yellow-400 hover:text-black hover:shadow-[0_0_20px_rgba(234,234,0,0.4)] transition-all active:scale-95 mt-4 flex items-center justify-center gap-2 rounded-none"
              onMouseEnter={handleButtonHover}
              onMouseLeave={handleButtonHoverEnd}
            >
              INITIALIZE_LOGIN
              <span>→</span>
            </Button>
          </form>

          {/* Divider */}
          <div className="form-field flex items-center gap-4">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-white/40 uppercase tracking-widest font-bold">
              External_Auth
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* OAuth Buttons */}
          <div className="form-field grid grid-cols-2 gap-4">
            <Button
              type="button"
              variant="outline"
              className="flex items-center justify-center gap-3 py-3 border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/30 transition-all text-xs font-bold uppercase tracking-wider text-white rounded-none"
              onMouseEnter={handleButtonHover}
              onMouseLeave={handleButtonHoverEnd}
            >
              <Cloud size={18} className="text-cyan-400" />
              Google
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex items-center justify-center gap-3 py-3 border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/30 transition-all text-xs font-bold uppercase tracking-wider text-white rounded-none"
              onMouseEnter={handleButtonHover}
              onMouseLeave={handleButtonHoverEnd}
            >
              <GitBranch size={18} className="text-cyan-300" />
              Github
            </Button>
          </div>

          {/* Sign Up Link */}
          <div className="form-field text-center">
            <p className="text-sm text-white/60">
              New Operator?{' '}
              <a className="text-yellow-400 font-bold hover:underline underline-offset-4 ml-1" href="#">
                ENLIST_NOW
              </a>
            </p>
          </div>
        </div>

        {/* System Status Ticker */}
        <div
          ref={statusRef}
          className="mt-6 flex items-center justify-center gap-6 px-4"
        >
          {[
            {
              label: 'Core_Online',
              color: 'bg-cyan-300',
              glow: '#61f9e9',
              pulse: true,
            },
            {
              label: 'Edge_Sync_Active',
              color: 'bg-cyan-400',
              glow: '#74d1ff',
              pulse: false,
            },
            {
              label: 'Ping: 12ms',
              color: 'bg-yellow-400/30',
              glow: '#eaea00',
              pulse: false,
            },
          ].map((status, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span
                data-pulse={status.pulse}
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: status.color,
                  boxShadow: `0 0 8px ${status.glow}`,
                }}
              />
              <span className="text-xs text-white/40 uppercase tracking-widest font-bold">
                {status.label}
              </span>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 px-8 flex flex-col md:flex-row justify-between items-center gap-4 bg-black border-t border-white/10 text-xs uppercase tracking-widest">
        <div className="text-lg font-bold text-white/40">PicxY</div>
        <div className="flex flex-wrap justify-center gap-8">
          {[
            'Privacy Policy',
            'Terms of Service',
            'API',
            'System Status',
          ].map((link) => (
            <a
              key={link}
              className="text-white/40 hover:text-white transition-colors cursor-pointer"
              href="#"
            >
              {link}
            </a>
          ))}
        </div>
        <div className="text-white/40">© 2024 PicxY Tactical Imaging. Precision Engineered.</div>
      </footer>
    </div>
  );
};

export default TacticalLogin;
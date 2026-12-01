import { ReactNode, useEffect } from 'react';
import { Brain, Target, FileText } from 'lucide-react';

const BENEFITS = [
  { icon: Target, title: '38K+ NEET MCQs', desc: 'Chapter-wise Q-Bank with PYQs and practice sets' },
  { icon: Brain, title: 'NeuronZ revision', desc: 'Spaced repetition so you remember what you solve' },
  { icon: FileText, title: 'NTA-style mocks', desc: 'Full-length tests with AI weak-chapter analysis' },
];

// Shared layout for login/signup: renders immediately (no auth round-trip), brand panel on desktop.
const AuthShell = ({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) => {
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');
    return () => {
      meta?.setAttribute('content', 'index, follow');
    };
  }, []);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="glow-orb glow-orb-primary w-[420px] h-[420px] -top-48 -right-24 opacity-60" />
      <div className="glow-orb glow-orb-secondary w-[320px] h-[320px] -bottom-40 -left-24 opacity-60" />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-5xl items-center gap-10 px-4 py-8 md:grid-cols-2">
        <div className="hidden md:block">
          <h1 className="text-4xl font-extrabold tracking-tighter nf-gradient-text">NEETFORGE</h1>
          <p className="mt-3 text-lg text-foreground font-semibold">Convert effort into marks for NEET.</p>
          <ul className="mt-8 space-y-5">
            {BENEFITS.map(({ icon: Icon, title: t, desc }) => (
              <li key={t} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-foreground">{t}</span>
                  <span className="block text-xs text-muted-foreground">{desc}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="w-full max-w-md justify-self-center">
          <div className="mb-5 text-center md:hidden">
            <h1 className="text-3xl font-extrabold tracking-tighter nf-gradient-text">NEETFORGE</h1>
          </div>
          <div className="rounded-3xl border border-border bg-card p-6 shadow-lg">
            <h2 className="text-xl font-bold text-foreground">{title}</h2>
            <p className="mt-1 mb-5 text-sm text-muted-foreground">{subtitle}</p>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthShell;

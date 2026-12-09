import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, Phone, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthShell from '@/components/auth/AuthShell';
import AuthField from '@/components/auth/AuthField';

const Signup = () => {
  const navigate = useNavigate();
  const { signup, isAuthenticated } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) navigate('/app/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await signup(name.trim(), email.trim(), password, phone.trim() || undefined);
    } catch (err: any) {
      const data = err?.response?.data;
      setError(data?.message || data?.error || (err?.response ? 'Signup failed' : 'Could not reach the server. Check your connection and try again.'));
    } finally {
      setLoading(false);
    }
  };

  const toggle = (
    <button
      type="button"
      onClick={() => setShowPassword((v) => !v)}
      aria-label={showPassword ? 'Hide password' : 'Show password'}
      className="text-muted-foreground transition-colors hover:text-foreground md:rounded-md md:p-0.5 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
    >
      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );

  return (
    <AuthShell title="Create your free account" subtitle="Start practising in under a minute — no card needed.">
      {error && (
        <div role="alert" className="mb-4 rounded-2xl border border-destructive/25 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-3.5">
        <AuthField
          id="signup-name"
          label="Full name"
          name="name"
          autoComplete="name"
          autoFocus
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          icon={<User className="h-4 w-4" />}
        />
        <AuthField
          id="signup-email"
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          icon={<Mail className="h-4 w-4" />}
        />
        <AuthField
          id="signup-phone"
          label="Phone (optional)"
          type="tel"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="10-digit mobile number"
          icon={<Phone className="h-4 w-4" />}
        />
        <AuthField
          id="signup-password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          name="new-password"
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          icon={<Lock className="h-4 w-4" />}
          trailing={toggle}
        />
        <AuthField
          id="signup-confirm"
          label="Confirm password"
          type={showPassword ? 'text' : 'password'}
          name="confirm-password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter password"
          icon={<Lock className="h-4 w-4" />}
        />

        <button type="submit" disabled={loading} className="nf-btn-primary w-full md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring md:focus-visible:ring-offset-2">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account…
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Create account
            </>
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-[11px] text-muted-foreground">
        By signing up you agree to our{' '}
        <a href="/terms" className="underline hover:text-foreground md:rounded-sm md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring">Terms</a> and{' '}
        <a href="/privacy-policy" className="underline hover:text-foreground md:rounded-sm md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring">Privacy Policy</a>.
      </p>
      <p className="mt-3 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link to="/app/login" className="font-semibold text-primary hover:underline md:rounded-sm md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
};

export default Signup;

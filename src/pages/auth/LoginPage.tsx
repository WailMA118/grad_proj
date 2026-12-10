import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../../components/brand/Logo';
import { Brain, Mail, Lock, Eye, EyeOff, CheckCircle, ArrowRight } from 'lucide-react';
import { cn } from '../../utils/cn';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

const demoAccounts = [
  { email: 'sarah.mitchell@clinic.com', password: 'demo123', role: 'Doctor', name: 'Dr. Sarah Mitchell' },
  { email: 'james.chen@clinic.com', password: 'demo123', role: 'Doctor', name: 'Dr. James Chen' },
  { email: 'maria.rodriguez@clinic.com', password: 'demo123', role: 'Secretary', name: 'Maria Rodriguez' },
  { email: 'david.thompson@clinic.com', password: 'demo123', role: 'Secretary', name: 'David Thompson' },
  { email: 'emily.johnson@email.com', password: 'demo123', role: 'Patient', name: 'Emily Johnson' },
  { email: 'michael.anderson@email.com', password: 'demo123', role: 'Patient', name: 'Michael Anderson' },
];

const fieldBox =
  'flex items-center gap-3 min-h-[53px] px-3.5 rounded-[11px] border bg-surface-50 transition-shadow ' +
  'focus-within:border-primary-600 focus-within:ring-[3px] focus-within:ring-primary-100';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<typeof demoAccounts[0] | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginForm) => {
    setError('');
    setInfo('');
    setIsLoading(true);

    try {
      const user = await login(data.email, data.password, data.rememberMe);
      if (user) {
        navigate(`/${user.role}/dashboard`, { replace: true });
      } else {
        setError('Invalid email or password. Please try again.');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (account: typeof demoAccounts[0]) => {
    setSelectedDemo(account);
    setError('');
    setInfo('');
    setIsLoading(true);

    try {
      const user = await login(account.email, account.password, false);
      if (user) {
        navigate(`/${user.role}/dashboard`, { replace: true });
      } else {
        setError('Demo login failed. Please try again.');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
      setSelectedDemo(null);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center p-3 sm:p-5 bg-[radial-gradient(ellipse_at_10%_15%,#c5dfff,transparent_65%),linear-gradient(135deg,#f2f7ff,#dbeafe)]">
      <main className="w-full max-w-[1800px] grid md:grid-cols-[1.12fr_1fr] md:min-h-[calc(100vh-2.5rem)] bg-white border border-white rounded-[32px] p-3 shadow-elevated">
        {/* Left: brand panel */}
        <section className="brand-waves rounded-[23px] bg-[radial-gradient(ellipse_at_70%_60%,#c5dfff,transparent_75%),linear-gradient(135deg,#eaf2ff,#dbeafe)] p-7 sm:p-10 lg:p-16 flex flex-col justify-center">
          <div className="relative z-[1]">
            <Link to="/" aria-label="MOGvisitAI Home">
              <Logo className="text-[27px]" />
            </Link>
            <p className="mt-6 md:mt-16 text-[11px] font-bold tracking-[1.7px] text-brand-blue">
              INTELLIGENT NEUROLOGICAL CARE
            </p>
            <h1 className="font-display text-[30px] lg:text-[47px] xl:text-[56px] leading-[1.12] tracking-[-1.6px] text-brand-navy font-bold max-w-[560px] my-[18px]">
              Personalized care. <span className="text-brand-gradient">Every step of the way.</span>
            </h1>
            <p className="text-sm md:text-base xl:text-lg leading-relaxed text-brand-muted max-w-[480px]">
              Sign in to your MOGvisitAI account to access your personalized MOGAD care portal and stay connected with your clinical team.
            </p>
          </div>
        </section>

        {/* Right: form panel */}
        <section className="flex flex-col justify-between px-6 py-6 md:px-12 md:py-7">
          <Link to="/" className="self-end text-[13px] font-semibold text-brand-blue hover:underline">
            ← Back to Home
          </Link>

          <div className="w-full max-w-[420px] mx-auto my-7 md:my-9">
            <h2 className="font-display text-[34px] font-bold tracking-[-1px] text-brand-navy mb-2">Welcome back.</h2>
            <p className="text-sm text-surface-500 mb-8">Sign in to your MOGvisitAI account.</p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <label htmlFor="email" className="block text-sm font-semibold text-surface-900 mb-2">
                Email address
              </label>
              <div className={cn(fieldBox, errors.email ? 'border-red-500' : 'border-surface-200')}>
                <Mail className="w-[19px] h-[19px] text-surface-500 flex-shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  autoComplete="username"
                  disabled={isLoading}
                  aria-invalid={errors.email ? 'true' : 'false'}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  className="w-full min-w-0 bg-transparent border-0 outline-none text-sm text-surface-900 placeholder-surface-400"
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p id="email-error" className="mt-1.5 text-xs text-red-600" role="alert">{errors.email.message}</p>
              )}

              <label htmlFor="password" className="block text-sm font-semibold text-surface-900 mt-5 mb-2">
                Password
              </label>
              <div className={cn(fieldBox, errors.password ? 'border-red-500' : 'border-surface-200')}>
                <Lock className="w-[19px] h-[19px] text-surface-500 flex-shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={isLoading}
                  aria-invalid={errors.password ? 'true' : 'false'}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  className="w-full min-w-0 bg-transparent border-0 outline-none text-sm text-surface-900 placeholder-surface-400"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 text-surface-500 hover:text-brand-blue transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-[19px] h-[19px]" strokeWidth={1.7} /> : <Eye className="w-[19px] h-[19px]" strokeWidth={1.7} />}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="mt-1.5 text-xs text-red-600" role="alert">{errors.password.message}</p>
              )}

              <div className="flex items-center justify-between gap-2 mt-[18px] mb-7 text-xs">
                <label className="flex items-center gap-[7px] text-surface-500 cursor-pointer">
                  <input type="checkbox" className="accent-primary-600" {...register('rememberMe')} />
                  Remember me
                </label>
                <button
                  type="button"
                  className="text-brand-blue hover:underline"
                  onClick={() => {
                    setError('');
                    setInfo('Password recovery is not connected in this prototype. Please contact your clinic administrator.');
                  }}
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-[11px] bg-primary-600 hover:bg-primary-700 text-white text-[15px] font-bold py-4 shadow-soft transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-brand-violet"
              >
                {isLoading && !selectedDemo && (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                )}
                Sign in <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              {error && (
                <div role="alert" className="mt-3.5 text-[13px] leading-normal rounded-lg p-3 bg-red-50 text-red-700">
                  {error}
                </div>
              )}
              {info && !error && (
                <div role="status" className="mt-3.5 text-[13px] leading-normal rounded-lg p-3 bg-primary-50 text-primary-800">
                  {info}
                </div>
              )}
            </form>

            <p className="text-center text-xs leading-relaxed text-surface-500 mt-[22px]">
              Need an account? Please contact your clinic secretary.
            </p>

            {/* Demo accounts (prototype only) */}
            <div className="mt-7">
              <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[1.2px] text-surface-400">
                <span className="h-px flex-1 bg-surface-200" />
                OR TRY A DEMO ACCOUNT
                <span className="h-px flex-1 bg-surface-200" />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2" role="list" aria-label="Demo accounts">
                {demoAccounts.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    role="listitem"
                    onClick={() => handleDemoLogin(account)}
                    disabled={isLoading}
                    className={cn(
                      'flex items-center gap-2.5 px-2.5 py-2 rounded-[11px] border border-surface-200 bg-surface-50 text-left',
                      'hover:border-brand-line hover:bg-brand-nav transition-colors',
                      'disabled:opacity-50 disabled:cursor-not-allowed',
                      selectedDemo?.email === account.email && 'border-primary-300 bg-primary-50',
                    )}
                  >
                    <span
                      className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                        account.role === 'Doctor' && 'bg-primary-100 text-primary-700',
                        account.role === 'Secretary' && 'bg-secondary-50 text-secondary-700',
                        account.role === 'Patient' && 'bg-violet-50 text-brand-violet',
                      )}
                    >
                      {account.role === 'Doctor' && <Brain className="w-4 h-4" />}
                      {account.role === 'Secretary' && <CheckCircle className="w-4 h-4" />}
                      {account.role === 'Patient' && <Mail className="w-4 h-4" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-surface-900 truncate">{account.name}</span>
                      <span className="block text-[11px] text-surface-500">{account.role}</span>
                    </span>
                    {selectedDemo?.email === account.email && (
                      <span className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-center text-[11px] text-surface-500">
            MOGvisitAI · Personalized MOGAD Care · Research prototype — not for clinical use
          </p>
        </section>
      </main>
    </div>
  );
}

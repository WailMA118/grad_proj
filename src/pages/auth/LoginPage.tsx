import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Alert } from '../../components/ui/Alert';
import { Brain, Mail, Eye, EyeOff, CheckCircle } from 'lucide-react';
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

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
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
    <div className="min-h-screen bg-surface-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="font-display font-bold text-2xl text-surface-900">
              MOGvisit<span className="text-primary-600">AI</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-surface-900 mb-2">Welcome back</h1>
          <p className="text-surface-600">Sign in to your MOGvisitAI account</p>
        </div>

        <Card className="p-6 sm:p-8">
          {error && (
            <Alert variant="danger" dismissible onDismiss={() => setError('')} className="mb-6">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email address"
              type="email"
              placeholder="Enter your email address"
              error={errors.email?.message}
              {...register('email')}
              autoComplete="username"
              disabled={isLoading}
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                error={errors.password?.message}
                {...register('password')}
                autoComplete="current-password"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-[38px] text-surface-400 hover:text-surface-600 transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('rememberMe')}
                  className="w-4 h-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-surface-600">Remember me</span>
              </label>
              <Link to="#" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" className="w-full" size="lg" loading={isLoading}>
              Sign In
            </Button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-surface-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-surface-500">Or try a demo account</span>
              </div>
            </div>

            <div className="mt-4 space-y-2" role="list" aria-label="Demo accounts">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => handleDemoLogin(account)}
                  disabled={isLoading}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-surface-200 bg-white text-left',
                    'hover:bg-surface-50 hover:border-primary-200 transition-all duration-200',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
                    'disabled:opacity-50 disabled:cursor-not-allowed',
                    selectedDemo?.email === account.email && 'border-primary-300 bg-primary-50'
                  )}
                  role="listitem"
                >
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                    account.role === 'Doctor' && 'bg-blue-100 text-blue-600',
                    account.role === 'Secretary' && 'bg-green-100 text-green-600',
                    account.role === 'Patient' && 'bg-purple-100 text-purple-600'
                  )}>
                    {account.role === 'Doctor' && <Brain className="w-5 h-5" />}
                    {account.role === 'Secretary' && <CheckCircle className="w-5 h-5" />}
                    {account.role === 'Patient' && <Mail className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-900 truncate">{account.name}</p>
                    <p className="text-xs text-surface-500 capitalize">{account.role}</p>
                  </div>
                  {selectedDemo?.email === account.email && (
                    <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <p className="mt-6 text-center text-sm text-surface-500">
          Research prototype — not for clinical use without validation.
        </p>
      </div>
    </div>
  );
}
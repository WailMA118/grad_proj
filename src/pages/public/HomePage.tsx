import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { BrainHero } from '../../components/brain/Brain3D';
import { ArrowRight, Shield, Brain, Users, Clock, CheckCircle } from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Risk Prediction',
    description: 'Advanced machine learning models analyze clinical data and MRI findings to predict 12 and 24-month relapse risk with confidence levels.',
  },
  {
    icon: Shield,
    title: 'Doctor-Reviewed Results',
    description: 'All predictions are validated and approved by treating neurologists before being shared with patients, ensuring clinical oversight.',
  },
  {
    icon: Users,
    title: 'Role-Based Access',
    description: 'Separate interfaces for patients, secretaries, and doctors with appropriate permissions and workflows for each role.',
  },
  {
    icon: Clock,
    title: 'Longitudinal Monitoring',
    description: 'Track risk progression over time with prediction history, comparison views, and personalized follow-up recommendations.',
  },
];

const steps = [
  { number: '01', title: 'Data Collection', description: 'Clinical history, MRI scans, lab results, and treatment records are securely gathered.' },
  { number: '02', title: 'Validation', description: 'Treating physician reviews and validates the complete medical record before prediction.' },
  { number: '03', title: 'AI Analysis', description: 'Machine learning models process integrated clinical and imaging data to generate risk scores.' },
  { number: '04', title: 'Review & Share', description: 'Doctor reviews results, adds recommendations, and approves for patient access.' },
];

export function HomePage() {
  return (
    <div className="min-h-screen bg-surface-50">
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-surface-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-2" aria-label="MOGvisitAI Home">
              <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-xl text-surface-900">
                MOGvisit<span className="text-primary-600">AI</span>
              </span>
            </Link>
            <div className="flex items-center gap-6">
              <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
                <Link to="#features" className="text-sm font-medium text-surface-600 hover:text-surface-900 transition-colors">Features</Link>
                <Link to="#how-it-works" className="text-sm font-medium text-surface-600 hover:text-surface-900 transition-colors">How It Works</Link>
                <Link to="#clinical" className="text-sm font-medium text-surface-600 hover:text-surface-900 transition-colors">Clinical Value</Link>
              </nav>
              <div className="flex items-center gap-3">
                <Link to="/login" className="hidden sm:block text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors">
                  Sign In
                </Link>
                <Link to="/login">
                  <Button size="sm" className="hidden sm:inline-flex">
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <section
          className="relative pt-20 pb-32 lg:pt-32 lg:pb-40 overflow-hidden bg-[linear-gradient(120deg,#dbe6fa_0%,#e8effc_40%,#dde8fb_70%,#eef3fd_100%)]"
          aria-labelledby="hero-title"
        >
          {/* Soft white light waves behind the hero */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 1440 800"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <filter id="hero-wave-blur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="22" />
              </filter>
              <linearGradient id="hero-wave-fade" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="45%" stopColor="#ffffff" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.2" />
              </linearGradient>
            </defs>
            <g filter="url(#hero-wave-blur)">
              <path d="M-200 820 C 250 600, 520 700, 860 420 S 1350 60, 1700 -40 L 1700 60 C 1350 160, 1150 420, 880 560 S 300 760, -200 900 Z" fill="url(#hero-wave-fade)" opacity="1" />
              <path d="M-200 520 C 200 420, 480 470, 760 300 S 1200 0, 1600 -120 L 1640 -40 C 1250 80, 1020 300, 780 400 S 250 560, -200 620 Z" fill="#ffffff" opacity="0.75" />
              <path d="M300 900 C 640 760, 900 760, 1160 560 S 1500 300, 1700 240 L 1700 330 C 1480 380, 1300 600, 1120 700 S 700 880, 420 960 Z" fill="#ffffff" opacity="0.85" />
            </g>
          </svg>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="lg:grid lg:grid-cols-2 lg:gap-16 lg:items-center">
              <div className="text-center lg:text-left">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-sm font-medium mb-6">
                  <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
                  Research Prototype — Not for Clinical Use
                </span>
                <h1 id="hero-title" className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-surface-900 leading-tight mb-6">
                  AI-powered <span className="text-primary-600">MOGAD care.</span>
                </h1>
                <p className="text-lg sm:text-xl text-surface-600 mb-8 max-w-2xl mx-auto lg:mx-0">
                  MOGvisitAI supports patients with MOG antibody-associated disease through personalized relapse risk prediction within 12 and 24 months and doctor-approved follow-up recommendations.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                  <Link to="/login">
                    <Button size="lg" className="w-full sm:w-auto">
                      Get Started
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                  <Link to="#how-it-works">
                    <Button variant="outline" size="lg" className="w-full sm:w-auto">
                      Learn How It Works
                    </Button>
                  </Link>
                </div>
                <div className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-sm text-surface-500">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-primary-600 flex-shrink-0" />
                    <span>12 & 24-month risk prediction</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-primary-600 flex-shrink-0" />
                    <span>Doctor-reviewed results</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-primary-600 flex-shrink-0" />
                    <span>Longitudinal monitoring</span>
                  </div>
                </div>
              </div>

              <div className="mt-12 lg:mt-0 relative">
                <BrainHero autoRotate={true} showControls={false} />
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-surface-50 to-transparent pointer-events-none" />
        </section>

        <section id="features" className="py-20 lg:py-28 bg-white" aria-labelledby="features-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 id="features-title" className="font-display text-3xl sm:text-4xl font-bold text-surface-900 mb-4">
                Built for <span className="text-primary-600">clinical workflows</span>
              </h2>
              <p className="text-lg text-surface-600">
                Every feature is designed around the real needs of neurologists, clinic staff, and patients managing MOGAD.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <Card key={index} className="h-full hover:shadow-soft transition-shadow duration-300">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-surface-900 mb-2">{feature.title}</h3>
                  <p className="text-surface-600">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-20 lg:py-28 bg-surface-50" aria-labelledby="how-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 id="how-title" className="font-display text-3xl sm:text-4xl font-bold text-surface-900 mb-4">
                How <span className="text-primary-600">it works</span>
              </h2>
              <p className="text-lg text-surface-600">
                A streamlined four-step process from data collection to actionable insights.
              </p>
            </div>

            <div className="relative">
              <div className="hidden lg:absolute left-1/2 top-0 bottom-0 w-0.5 bg-surface-200" />
              <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
                {steps.map((step, index) => (
                  <div key={index} className="relative lg:pl-12">
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-lg font-bold text-primary-600">
                        {step.number}
                      </div>
                      <div className="pt-1">
                        <h3 className="text-lg font-semibold text-surface-900 mb-1">{step.title}</h3>
                        <p className="text-surface-600">{step.description}</p>
                      </div>
                    </div>
                    {index < steps.length - 1 && (
                      <div className="hidden lg:absolute left-[30px] top-[48px] bottom-0 w-0.5 bg-surface-200" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="clinical" className="py-20 lg:py-28 bg-white" aria-labelledby="clinical-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 id="clinical-title" className="font-display text-3xl sm:text-4xl font-bold text-surface-900 mb-4">
                <span className="text-primary-600">Clinical</span> value
              </h2>
              <p className="text-lg text-surface-600">
                MOGvisitAI is designed to support — not replace — clinical decision making.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <Card className="p-6 border-l-4 border-primary-500">
                <h3 className="text-lg font-semibold text-surface-900 mb-2">Decision Support</h3>
                <p className="text-surface-600">Risk probabilities and classifications aid clinical judgment without replacing it.</p>
              </Card>
              <Card className="p-6 border-l-4 border-secondary-500">
                <h3 className="text-lg font-semibold text-surface-900 mb-2">Explainability</h3>
                <p className="text-surface-600">Influential factors (clinical & imaging) shown when supported by the model.</p>
              </Card>
              <Card className="p-6 border-l-4 border-amber-500">
                <h3 className="text-lg font-semibold text-surface-900 mb-2">Uncertainty Aware</h3>
                <p className="text-surface-600">Clear disclaimers: low risk ≠ no relapse; high risk ≠ relapse will occur.</p>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-28 bg-primary-600" aria-labelledby="cta-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 id="cta-title" className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to improve MOGAD care?
            </h2>
            <p className="text-lg text-primary-100 mb-8 max-w-2xl mx-auto">
              Join clinicians and researchers using AI to personalize relapse risk prediction and follow-up planning.
            </p>
            <Link to="/login">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-surface-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <Link to="/" className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <span className="font-display font-bold text-xl">MOGvisit<span className="text-primary-400">AI</span></span>
              </Link>
              <p className="text-surface-400 text-sm">
                AI-powered MOGAD relapse risk prediction for personalized neurological care.
              </p>
            </div>
            <nav>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-surface-400">
                <li><Link to="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link to="#how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
                <li><Link to="#clinical" className="hover:text-white transition-colors">Clinical Value</Link></li>
              </ul>
            </nav>
            <nav>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-surface-400">
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API Reference</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Research Papers</a></li>
              </ul>
            </nav>
            <nav>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-surface-400">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Research Disclaimer</a></li>
              </ul>
            </nav>
          </div>
          <div className="border-t border-surface-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-surface-500 space-y-1">
              <p>Research prototype — not for real clinical use without validation.</p>
              <p className="text-xs">
                3D brain model:{' '}
                <a
                  href="https://sketchfab.com/3d-models/human-brain-c9c9d4d671b94345952d012cc2ea7a24"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-white"
                >
                  “Human Brain” by agher08
                </a>
                , licensed{' '}
                <a
                  href="https://creativecommons.org/licenses/by/4.0/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-white"
                >
                  CC BY 4.0
                </a>{' '}
                (restyled).
              </p>
            </div>
            <p className="text-sm text-surface-500">
              © 2024 MOGvisitAI. Palestine Technical University – Kadoorie.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
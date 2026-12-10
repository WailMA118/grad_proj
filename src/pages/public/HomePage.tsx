import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { HeroVisual } from '../../components/hero/HeroVisual';
import { Logo } from '../../components/brand/Logo';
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

// Number badge colours, as in the brand home page (blue, violet, blue, teal)
const stepTone = ['bg-primary-100 text-primary-700', 'bg-accent-50 text-accent-800', 'bg-primary-100 text-primary-700', 'bg-secondary-50 text-secondary-700'];

const steps = [
  { number: '01', title: 'Data Collection', description: 'Clinical history, MRI scans, lab results, and treatment records are securely gathered.' },
  { number: '02', title: 'Validation', description: 'Treating physician reviews and validates the complete medical record before prediction.' },
  { number: '03', title: 'AI Analysis', description: 'Machine learning models process integrated clinical and imaging data to generate risk scores.' },
  { number: '04', title: 'Review & Share', description: 'Doctor reviews results, adds recommendations, and approves for patient access.' },
];

export function HomePage() {
  return (
    <div className="min-h-screen bg-[#F8FBFF]">
      <nav className="sticky top-0 z-40 bg-brand-nav/95 backdrop-blur-sm border-b border-brand-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link to="/" aria-label="MOGvisitAI Home">
              <Logo className="text-[25px]" />
            </Link>
            <div className="flex items-center gap-6">
              <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
                <Link to="#features" className="text-sm font-semibold text-brand-blue hover:text-brand-navy transition-colors">Features</Link>
                <Link to="#how-it-works" className="text-sm font-semibold text-brand-blue hover:text-brand-navy transition-colors">How It Works</Link>
                <Link to="#clinical" className="text-sm font-semibold text-brand-blue hover:text-brand-navy transition-colors">Clinical Value</Link>
              </nav>
              <div className="flex items-center gap-3">
                <Link to="/login" className="hidden sm:block text-sm font-semibold text-brand-blue hover:text-brand-navy transition-colors">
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
          className="brand-waves pt-20 pb-32 lg:pt-32 lg:pb-40 bg-brand-sky"
          aria-labelledby="hero-title"
        >
          <div className="relative z-[1] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="lg:grid lg:grid-cols-2 lg:gap-16 lg:items-center">
              <div className="text-center lg:text-left">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-100 border border-brand-line text-brand-blue text-sm font-semibold mb-6">
                  <span className="w-2 h-2 rounded-full bg-brand-violet animate-pulse" />
                  Research Prototype — Not for Clinical Use
                </span>
                <h1 id="hero-title" className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-brand-navy leading-tight tracking-tight mb-6">
                  AI-powered <span className="text-brand-gradient">MOGAD care.</span>
                </h1>
                <p className="text-lg sm:text-xl text-brand-muted mb-8 max-w-2xl mx-auto lg:mx-0">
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
                <div className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-3 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 bg-accent-50 text-accent-800">
                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                    12 &amp; 24-month risk prediction
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 bg-secondary-50 text-secondary-700">
                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                    Doctor-reviewed results
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 bg-primary-100 text-primary-700">
                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                    Longitudinal monitoring
                  </span>
                </div>
              </div>

              <div className="mt-12 lg:mt-0 relative">
                <HeroVisual className="lg:w-[125%] lg:max-w-none lg:mx-0 lg:-mr-[25%]" />
              </div>
            </div>
          </div>

                  </section>

        <section id="features" className="py-20 lg:py-28 bg-white" aria-labelledby="features-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 id="features-title" className="font-display text-3xl sm:text-4xl font-bold text-brand-navy mb-4">
                Built for <span className="text-brand-gradient">clinical workflows</span>
              </h2>
              <p className="text-lg text-brand-muted">
                Every feature is designed around the real needs of neurologists, clinic staff, and patients managing MOGAD.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <Card key={index} className="h-full bg-surface-50 border-brand-line hover:shadow-soft hover:-translate-y-1 transition-all duration-300">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-primary-800 mb-2">{feature.title}</h3>
                  <p className="text-surface-600">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-20 lg:py-28 bg-brand-mist" aria-labelledby="how-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 id="how-title" className="font-display text-3xl sm:text-4xl font-bold text-brand-navy mb-4">
                How <span className="text-brand-gradient">it works</span>
              </h2>
              <p className="text-lg text-brand-muted">
                A streamlined four-step process from data collection to actionable insights.
              </p>
            </div>

            <div className="relative">
              <div className="hidden lg:absolute left-1/2 top-0 bottom-0 w-0.5 bg-surface-200" />
              <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
                {steps.map((step, index) => (
                  <div key={index} className="relative rounded-2xl bg-surface-50 border border-brand-line border-t-[3px] border-t-primary-400 p-6 shadow-[0_8px_24px_rgba(37,99,235,0.04)] hover:-translate-y-1 transition-transform">
                    <div className="flex gap-4">
                      <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-lg font-extrabold ${stepTone[index % stepTone.length]}`}>
                        {step.number}
                      </div>
                      <div className="pt-1">
                        <h3 className="text-lg font-semibold text-primary-800 mb-1">{step.title}</h3>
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
              <h2 id="clinical-title" className="font-display text-3xl sm:text-4xl font-bold text-brand-navy mb-4">
                <span className="text-brand-gradient">Clinical</span> value
              </h2>
              <p className="text-lg text-brand-muted">
                MOGvisitAI is designed to support — not replace — clinical decision making.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <Card className="p-6 border-l-4 border-primary-500">
                <h3 className="text-lg font-semibold text-primary-800 mb-2">Decision Support</h3>
                <p className="text-surface-600">Risk probabilities and classifications aid clinical judgment without replacing it.</p>
              </Card>
              <Card className="p-6 border-l-4 border-secondary-500">
                <h3 className="text-lg font-semibold text-primary-800 mb-2">Explainability</h3>
                <p className="text-surface-600">Influential factors (clinical & imaging) shown when supported by the model.</p>
              </Card>
              <Card className="p-6 border-l-4 border-amber-500">
                <h3 className="text-lg font-semibold text-primary-800 mb-2">Uncertainty Aware</h3>
                <p className="text-surface-600">Clear disclaimers: low risk ≠ no relapse; high risk ≠ relapse will occur.</p>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-28 bg-[linear-gradient(110deg,#1D4ED8,#7C3AED)]" aria-labelledby="cta-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 id="cta-title" className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to improve MOGAD care?
            </h2>
            <p className="text-lg text-primary-100 mb-8 max-w-2xl mx-auto">
              Join clinicians and researchers using AI to personalize relapse risk prediction and follow-up planning.
            </p>
            <Link to="/login">
              <Button size="lg" className="w-full sm:w-auto bg-white text-brand-blue hover:bg-primary-50 active:bg-primary-100">
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-brand-footer text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <Link to="/" className="inline-block mb-4" aria-label="MOGvisitAI Home">
                <Logo inverted className="text-[25px]" />
              </Link>
              <p className="text-primary-100 text-sm">
                AI-powered MOGAD relapse risk prediction for personalized neurological care.
              </p>
            </div>
            <nav>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-primary-100">
                <li><Link to="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link to="#how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
                <li><Link to="#clinical" className="hover:text-white transition-colors">Clinical Value</Link></li>
              </ul>
            </nav>
            <nav>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-primary-100">
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API Reference</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Research Papers</a></li>
              </ul>
            </nav>
            <nav>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-primary-100">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Research Disclaimer</a></li>
              </ul>
            </nav>
          </div>
          <div className="border-t border-primary-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-primary-200 space-y-1">
              <p>Research prototype — not for real clinical use without validation.</p>
            </div>
            <p className="text-sm text-primary-200">
              © 2024 MOGvisitAI. Palestine Technical University – Kadoorie.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
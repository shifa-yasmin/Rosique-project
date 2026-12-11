import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const loggedIn = await login(email, password, rememberMe);
      if (loggedIn.role === 'admin' && redirectTo === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-[#F8F6F1]">
      <div className="w-full max-w-md bg-white border border-[#E5DDD0] p-8 sm:p-10">
        <div className="text-center mb-8">
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#9B7F4E] mb-2">
            ROSIQUE Private Access
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#252321] font-normal">Sign In</h1>
        </div>

        {error && (
          <div className="mb-6 p-3.5 bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm focus:outline-none focus:border-[#252321]"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 pr-11 bg-[#F8F6F1] border border-[#D8C3A5] text-sm focus:outline-none focus:border-[#252321]"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E675F] hover:text-[#252321]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-[#6E675F] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#252321]"
              />
              Remember me
            </label>
            <button
              type="button"
              onClick={() => {
                setForgotOpen(!forgotOpen);
                setForgotSent(false);
              }}
              className="text-[#9B7F4E] hover:underline"
            >
              Forgot password?
            </button>
          </div>

          {forgotOpen && (
            <div className="p-4 bg-[#F8F6F1] border border-[#D8C3A5] space-y-3 text-xs">
              {forgotSent ? (
                <p className="text-emerald-800">
                  Demo reset instructions noted for {forgotEmail}. For local demo access, use the
                  seed credentials below.
                </p>
              ) : (
                <>
                  <p className="text-[#6E675F]">
                    Enter your email to request password assistance:
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="Email address"
                      className="flex-1 px-3 py-2 bg-white border border-[#D8C3A5]"
                    />
                    <button
                      type="button"
                      onClick={() => forgotEmail && setForgotSent(true)}
                      className="px-4 py-2 bg-[#252321] text-white uppercase tracking-wider text-[10px]"
                    >
                      Send
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.22em] hover:bg-[#9B7F4E] transition-colors disabled:opacity-60"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-xs text-[#6E675F] mt-6">
          New to ROSIQUE?{' '}
          <Link to="/register" className="text-[#252321] font-medium underline underline-offset-4">
            Create an Account
          </Link>
        </p>

        {/* Demo Seed Accounts Notice */}
        <div className="mt-8 pt-6 border-t border-[#EAE2D7] space-y-3">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#9B7F4E]">
            <Lock className="w-3.5 h-3.5" />
            <span>Local Demo Credentials (JSON Server)</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('elena@rosique.com', 'User@123')}
              className="p-2.5 text-left bg-[#F8F6F1] border border-[#E5DDD0] hover:border-[#B89B68] transition-colors"
            >
              <p className="text-[10px] uppercase tracking-wider text-[#9B7F4E]">Customer Demo</p>
              <p className="text-[11px] text-[#252321] truncate">elena@rosique.com</p>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@rosique.com', 'Admin@123')}
              className="p-2.5 text-left bg-[#F8F6F1] border border-[#E5DDD0] hover:border-[#B89B68] transition-colors"
            >
              <p className="text-[10px] uppercase tracking-wider text-[#9B7F4E]">Admin Demo</p>
              <p className="text-[11px] text-[#252321] truncate">admin@rosique.com</p>
            </button>
          </div>
          <p className="text-[10px] text-[#6E675F] leading-relaxed">
            Note: Authentication runs against local JSON Server for demonstration purposes only and
            is not intended for production security.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;


import { useState } from 'react';
import {
  Link,
  Navigate,
  useNavigate,
  useLocation
} from 'react-router-dom';

import {
  UsersRound,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Layers
} from 'lucide-react';

import { useSession } from '../auth/SessionProvider';

export default function Login() {
  const { signIn, authenticated } = useSession();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (authenticated) {
    return <Navigate to="/employees" replace />;
  }

  async function submit(event) {
    event.preventDefault();
    setError('');

    const value = identifier.trim();

    if (!value || !password) {
      setError('Please complete both fields.');
      return;
    }

    if (
      value.includes('@') &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      setError('Please enter a valid email address.');
      return;
    }

    setBusy(true);

    try {
      await signIn({
        ...(value.includes('@')
          ? { email: value }
          : { username: value }),
        password
      });

      navigate(
        location.state?.from || '/employees',
        { replace: true }
      );
    } catch (err) {
      const status = err.response?.status;

      if (status === 429) {
        setError('Too many attempts. Please try again later.');
      } else if (status === 401) {
        setError('Incorrect username, email or password.');
      } else {
        setError(
          err.response?.data?.message ||
          'Unable to connect. Please try again.'
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">

      <aside className="auth-brand-panel">
        <div className="brand-logo">
          <UsersRound size={30} />
          <span>peoplehub.</span>
        </div>

        <div className="auth-brand-content">
          <span className="auth-eyebrow">
            YOUR PEOPLE, CONNECTED
          </span>

          <h1>
            Better teams.<br />
            Simpler management.
          </h1>

          <p>
            A single workspace to organize employee
            information and manage your growing team.
          </p>

          <div className="brand-feature">
            <ShieldCheck size={23} />
            <span>Secure, account-based access</span>
          </div>

          <div className="brand-feature">
            <Layers size={23} />
            <span>Everything in one directory</span>
          </div>
        </div>

        <small>PeopleHub · Employee Management</small>
      </aside>

      <section className="auth-form-panel">
        <div className="auth-form-wrapper">

          <div className="mobile-brand">
            <UsersRound size={28} />
            peoplehub.
          </div>

          <span className="section-label">
            YOUR WORKSPACE
          </span>

          <h2 className="auth-heading">Welcome back.</h2>

          <p className="text-secondary mb-4">
            Enter your details to access your workspace.
          </p>

          {location.state?.message && (
            <div className="alert alert-success">
              {location.state.message}
            </div>
          )}

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={submit} noValidate>

            <div className="mb-3">
              <label htmlFor="identifier" className="form-label">
                Username or email
              </label>

              <input
                id="identifier"
                className="form-control form-control-lg"
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                autoComplete="username"
                placeholder="Enter your username or email"
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label">
                Password
              </label>

              <div className="input-group">
                <input
                  id="password"
                  type={visible ? 'text' : 'password'}
                  className="form-control form-control-lg"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                />

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setVisible(!visible)}
                  aria-label={
                    visible ? 'Hide password' : 'Show password'
                  }
                >
                  {visible
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-brand btn-lg w-100"
              disabled={busy}
            >
              {busy ? 'Signing in...' : 'Sign in'}
              {!busy && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="text-center text-secondary mt-4">
            New to PeopleHub?{' '}
            <Link to="/signup" className="brand-link">
              Create an account
            </Link>
          </p>

        </div>
      </section>
    </main>
  );
}

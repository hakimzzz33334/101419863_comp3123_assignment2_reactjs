
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  UsersRound,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ShieldCheck
} from 'lucide-react';

import { useSession } from '../auth/SessionProvider';

export default function Signup() {
  const { register, authenticated } = useSession();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const requirements = [
    {
      text: '8–72 characters',
      met: values.password.length >= 8 &&
        values.password.length <= 72
    },
    {
      text: 'Uppercase letter',
      met: /[A-Z]/.test(values.password)
    },
    {
      text: 'Lowercase letter',
      met: /[a-z]/.test(values.password)
    },
    {
      text: 'At least one number',
      met: /\d/.test(values.password)
    }
  ];

  const strength = requirements.filter(item => item.met).length;

  function change(event) {
    setValues(previous => ({
      ...previous,
      [event.target.name]: event.target.value
    }));

    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    setError('');

    const username = values.username.trim();
    const email = values.email.trim();

    if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
      setError(
        'Username must contain 3–30 letters, numbers or underscores.'
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (strength !== 4) {
      setError('Please meet all password requirements.');
      return;
    }

    if (values.password !== values.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);

    try {
      await register({
        username,
        email,
        password: values.password
      });

      navigate('/login', {
        replace: true,
        state: {
          message: 'Your account is ready. Sign in to get started.'
        }
      });
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      if (status === 409) {
        setError('This username or email is already registered.');
      } else if (status === 429) {
        setError('Too many requests. Please try again later.');
      } else {
        setError(
          Array.isArray(data?.errors)
            ? data.errors.map(item => item.message).join('. ')
            : data?.message || 'Unable to create your account.'
        );
      }
    } finally {
      setBusy(false);
    }
  }

  if (authenticated) {
    return <Navigate to="/employees" replace />;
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
            BUILD BETTER TOGETHER
          </span>

          <h1>
            Great teams start<br />
            with the right tools.
          </h1>

          <p>
            Create your workspace and bring employee
            information together in one organized place.
          </p>

          <div className="brand-feature">
            <ShieldCheck size={23} />
            <span>Your workspace. Your employee records.</span>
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

          <span className="section-label">GET STARTED</span>

          <h2 className="auth-heading">Create your account.</h2>

          <p className="text-secondary mb-4">
            Set up your employee management workspace.
          </p>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={submit} noValidate>

            <div className="mb-3">
              <label htmlFor="username" className="form-label">
                Username
              </label>

              <input
                id="username"
                name="username"
                className="form-control form-control-lg"
                value={values.username}
                onChange={change}
                placeholder="Choose a username"
                autoComplete="username"
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                className="form-control form-control-lg"
                value={values.email}
                onChange={change}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="password" className="form-label">
                Password
              </label>

              <div className="input-group">
                <input
                  id="password"
                  name="password"
                  type={visible ? 'text' : 'password'}
                  className="form-control form-control-lg"
                  value={values.password}
                  onChange={change}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  required
                />

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  aria-label={
                    visible ? 'Hide password' : 'Show password'
                  }
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              <div className="d-flex gap-1 mt-3">
                {[1, 2, 3, 4].map(level => (
                  <div
                    key={level}
                    className="flex-fill rounded"
                    style={{
                      height: 5,
                      background:
                        strength >= level ? '#059669' : '#e5e7eb'
                    }}
                  />
                ))}
              </div>

              <div className="row g-2 mt-2">
                {requirements.map(item => (
                  <div
                    key={item.text}
                    className={
                      `col-6 small d-flex align-items-center gap-1 ${
                        item.met ? 'text-success' : 'text-secondary'
                      }`
                    }
                  >
                    <Check size={15} />
                    {item.text}
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label
                htmlFor="confirmPassword"
                className="form-label"
              >
                Confirm password
              </label>

              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                className="form-control form-control-lg"
                value={values.confirmPassword}
                onChange={change}
                autoComplete="new-password"
                placeholder="Repeat your password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-brand btn-lg w-100"
              disabled={busy}
            >
              {busy ? 'Creating account...' : 'Create account'}
              {!busy && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="text-center text-secondary mt-4">
            Already registered?{' '}
            <Link to="/login" className="brand-link">
              Sign in
            </Link>
          </p>

        </div>
      </section>
    </main>
  );
}

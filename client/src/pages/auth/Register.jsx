import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock } from 'lucide-react';
import { Alert, Button, Input } from '../../components/ui';
import AuthLayout from '../../components/layout/AuthLayout';
import useAuth from '../../hooks/useAuth';
import useForm from '../../hooks/useForm';

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v);

// 0–4 score: length, mixed case, number, symbol
function passwordScore(pw) {
  if (!pw) return 0;
  let score = pw.length >= 6 ? 1 : 0;
  if (pw.length >= 10) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;
  return Math.min(score, 4);
}
const STRENGTH = ['Too short', 'Weak', 'Okay', 'Good', 'Strong'];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { values, handleChange } = useForm({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const score = passwordScore(values.password);

  const validate = () => {
    const e = {};
    if (!values.name.trim()) e.name = 'Enter your name';
    if (!isEmail(values.email)) e.email = 'Enter a valid email address';
    if (values.password.length < 6) e.password = 'Use at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register(values);
      navigate('/onboarding', { replace: true });
    } catch (err) {
      setServerError(err);
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start free. Your store will be ready in a few minutes."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form className="auth__form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <Alert type="error" details={serverError.details}>
            {serverError.message}
          </Alert>
        )}
        <Input
          label="Your name"
          name="name"
          icon={User}
          placeholder="Ayesha Khan"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
          autoFocus
        />
        <Input
          label="Email"
          name="email"
          type="email"
          icon={Mail}
          placeholder="you@business.com"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
        />
        <div className="field">
          <Input
            label="Password"
            name="password"
            type="password"
            icon={Lock}
            placeholder="At least 6 characters"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            autoComplete="new-password"
          />
          {values.password && (
            <div className={`pw-meter pw-meter--${score}`} aria-live="polite">
              <div className="pw-meter__bars">
                {[1, 2, 3, 4].map((n) => (
                  <span key={n} className={n <= score ? 'on' : ''} />
                ))}
              </div>
              <span>{STRENGTH[score]}</span>
            </div>
          )}
        </div>
        <Button type="submit" fullWidth size="lg" loading={submitting} arrow>
          Create account
        </Button>
        <p className="auth__terms">Next, you’ll set up your business profile and store link.</p>
      </form>
    </AuthLayout>
  );
}

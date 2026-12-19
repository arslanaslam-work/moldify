import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { Alert, Button, Input } from '../../components/ui';
import AuthLayout from '../../components/layout/AuthLayout';
import useAuth from '../../hooks/useAuth';
import useForm from '../../hooks/useForm';

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v);

export default function Login() {
  const { login, notice, clearNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { values, handleChange } = useForm({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e = {};
    if (!isEmail(values.email)) e.email = 'Enter a valid email address';
    if (!values.password) e.password = 'Enter your password';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = await login(values);
      clearNotice();
      // No store yet -> finish onboarding first
      const fallback = data.store ? '/dashboard' : '/onboarding';
      const from = location.state?.from?.pathname;
      navigate(data.store && from ? from : fallback, { replace: true });
    } catch (err) {
      setServerError(err);
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your store and keep building."
      footer={
        <>
          New to Moldify? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form className="auth__form" onSubmit={handleSubmit} noValidate>
        {notice && !serverError && <Alert type="info">{notice}</Alert>}
        {serverError && (
          <Alert type="error" details={serverError.details}>
            {serverError.message}
          </Alert>
        )}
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
          autoFocus
        />
        <Input
          label="Password"
          name="password"
          type="password"
          icon={Lock}
          placeholder="Your password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
        />
        <Button type="submit" fullWidth size="lg" loading={submitting} arrow>
          Log in
        </Button>
      </form>
    </AuthLayout>
  );
}

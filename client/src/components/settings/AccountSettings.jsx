// The owner's own account: name, login email, password, log out
import { useState } from 'react';
import { User, Mail, Lock, LogOut } from 'lucide-react';
import { Button, Input } from '../ui';
import SettingsCard, { useSave } from './SettingsCard';
import { authApi } from '../../api/auth.api';
import useAuth from '../../hooks/useAuth';
import { isEmail } from '../../utils/validators';

function ProfileForm() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, email: user.email, currentPassword: '' });
  const [errors, setErrors] = useState({});
  const [save, run] = useSave();

  const emailChanged = form.email.trim().toLowerCase() !== user.email;
  const dirty = form.name.trim() !== user.name || emailChanged;
  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors({});
  };

  const submit = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Enter your name';
    if (!isEmail(form.email)) e.email = 'Enter a valid email';
    if (emailChanged && !form.currentPassword) e.currentPassword = 'Needed to change your email';
    setErrors(e);
    if (Object.keys(e).length) return;
    run(async () => {
      const body = { name: form.name.trim() };
      if (emailChanged) Object.assign(body, { email: form.email.trim(), currentPassword: form.currentPassword });
      const res = await authApi.updateMe(body);
      setUser(res.user);
      setForm({ name: res.user.name, email: res.user.email, currentPassword: '' });
    });
  };

  return (
    <SettingsCard title="Your account" description="The details you use to log in to Moldify." onSubmit={submit} save={save} dirty={dirty}>
      <div className="settings__grid-2">
        <Input label="Your name" icon={User} value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} autoComplete="name" />
        <Input label="Login email" icon={Mail} type="email" value={form.email} onChange={(e) => set('email', e.target.value)} error={errors.email} autoComplete="email" />
      </div>
      {emailChanged && (
        <Input
          label="Current password"
          icon={Lock}
          type="password"
          value={form.currentPassword}
          onChange={(e) => set('currentPassword', e.target.value)}
          error={errors.currentPassword}
          hint="For your security, confirm your password to change your login email."
          autoComplete="current-password"
        />
      )}
    </SettingsCard>
  );
}

function PasswordForm() {
  const { replaceToken } = useAuth();
  const empty = { currentPassword: '', newPassword: '', confirm: '' };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [save, run] = useSave();
  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors({});
  };

  const submit = () => {
    const e = {};
    if (!form.currentPassword) e.currentPassword = 'Enter your current password';
    if (form.newPassword.length < 6) e.newPassword = 'Use at least 6 characters';
    if (form.confirm !== form.newPassword) e.confirm = 'Passwords don’t match';
    setErrors(e);
    if (Object.keys(e).length) return;
    run(async () => {
      const res = await authApi.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      replaceToken(res.token); // stay logged in here; other devices are logged out
      setForm(empty);
    });
  };

  return (
    <SettingsCard
      title="Password"
      description="Changing your password logs you out on every other device."
      onSubmit={submit}
      save={save}
      dirty={Boolean(form.currentPassword && form.newPassword)}
      submitLabel="Update password"
    >
      <Input label="Current password" type="password" icon={Lock} value={form.currentPassword} onChange={(e) => set('currentPassword', e.target.value)} error={errors.currentPassword} autoComplete="current-password" />
      <div className="settings__grid-2">
        <Input label="New password" type="password" icon={Lock} value={form.newPassword} onChange={(e) => set('newPassword', e.target.value)} error={errors.newPassword} autoComplete="new-password" />
        <Input label="Confirm new password" type="password" icon={Lock} value={form.confirm} onChange={(e) => set('confirm', e.target.value)} error={errors.confirm} autoComplete="new-password" />
      </div>
    </SettingsCard>
  );
}

export default function AccountSettings() {
  const { logout } = useAuth();
  return (
    <>
      <ProfileForm />
      <PasswordForm />
      <SettingsCard title="Log out" description="Sign out of Moldify on this device.">
        <div>
          <Button variant="secondary" icon={LogOut} onClick={logout}>
            Log out
          </Button>
        </div>
      </SettingsCard>
    </>
  );
}

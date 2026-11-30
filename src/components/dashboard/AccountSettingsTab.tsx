import React, { useState } from 'react';
import { Loader2, Lock, LogOut, Save, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { upsertOwnProfile } from '../../lib/portfolioService';
import type { ProfileRecord } from '../../types';
import { Button } from '../ui/Button';

interface AccountSettingsTabProps {
  profile: ProfileRecord;
  onProfileUpdated: (profile: ProfileRecord) => void;
  onNotify: (message: string) => void;
}

export const AccountSettingsTab: React.FC<AccountSettingsTabProps> = ({
  profile,
  onProfileUpdated,
  onNotify,
}) => {
  const { user, updateAccountMetadata, updatePassword, signOut } = useAuth();

  const [fullName, setFullName] = useState(
    profile.full_name || String(user?.user_metadata?.full_name ?? '')
  );
  const [email, setEmail] = useState(user?.email ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [savingAccount, setSavingAccount] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      setSavingAccount(true);
      const { emailConfirmationSent } = await updateAccountMetadata({
        fullName,
        email,
      });
      const updated = await upsertOwnProfile(profile.id, {
        full_name: fullName.trim(),
      });
      onProfileUpdated(updated);
      onNotify(
        emailConfirmationSent
          ? 'Account updated. Check your new email address to confirm the email change.'
          : 'Account information updated.'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not update account details.'
      );
    } finally {
      setSavingAccount(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    try {
      setSavingPassword(true);
      await updatePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      onNotify('Password updated securely.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not update password.'
      );
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          {errorMsg}
        </div>
      )}

      {/* Account Information */}
      <form
        onSubmit={handleUpdateAccount}
        className="surface-panel rounded-2xl p-6 sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white">
            <User className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Account Information
            </h2>
            <p className="text-xs text-slate-400">
              Update your account name and login email address.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Account Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Login Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <Button type="submit" variant="primary" size="md" disabled={savingAccount}>
            {savingAccount ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Account
          </Button>
        </div>
      </form>

      {/* Security / Change Password */}
      <form
        onSubmit={handleUpdatePassword}
        className="surface-panel rounded-2xl p-6 sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white">
            <Lock className="h-4.5 w-4.5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Change Password
            </h3>
            <p className="text-xs text-slate-400">
              Choose a new password with at least 8 characters.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <Button type="submit" variant="secondary" size="md" disabled={savingPassword}>
            {savingPassword ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            Update Password
          </Button>
        </div>
      </form>

      {/* Session Sign Out */}
      <div className="surface-panel flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-base font-semibold text-white">
            Session
          </h3>
          <p className="text-xs text-slate-400">
            Signed in as {user?.email}
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          onClick={() => void signOut()}
        >
          <LogOut className="h-4 w-4" />
          Log Out
        </Button>
      </div>
    </div>
  );
};

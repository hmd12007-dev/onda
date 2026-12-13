import { useState } from 'react';
import { AlertTriangle, KeyRound, LogOut, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { requireSupabase } from '@/lib/supabase';
import { normalizeError } from '@/utils/errors';
import { validatePassword } from '@/utils/validation';

export function AccountSettingsModal({ isOpen, onClose }) {
  const { user, signOut } = useAuth();
  const { toast } = useUI();

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwErrors, setPwErrors] = useState({});
  const [isSavingPw, setIsSavingPw] = useState(false);

  // Delete account state
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const handleClose = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPwErrors({});
    setDeleteConfirm('');
    onClose();
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const errors = {};

    if (!currentPassword) errors.currentPassword = 'Enter your current password.';
    const newCheck = validatePassword(newPassword);
    if (!newCheck.valid) errors.newPassword = newCheck.message;
    if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';

    setPwErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSavingPw(true);
    try {
      const client = requireSupabase();
      // Re-authenticate then update
      const { error: signInErr } = await client.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (signInErr) throw new Error('Current password is incorrect.');

      const { error: updateErr } = await client.auth.updateUser({ password: newPassword });
      if (updateErr) throw new Error(normalizeError(updateErr));

      toast.success('Password updated', 'Your new password is active.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error('Password change failed', err.message);
    } finally {
      setIsSavingPw(false);
    }
  };

  const handleSignOutAll = async () => {
    try {
      const client = requireSupabase();
      await client.auth.signOut({ scope: 'global' });
      toast.info('Signed out everywhere', 'All sessions have been terminated.');
      onClose();
    } catch (err) {
      toast.error('Sign out failed', err.message);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') return;
    setIsDeleting(true);
    try {
      const client = requireSupabase();
      // Call Supabase Edge Function or admin API — here we use a DB RPC if available
      const { error } = await client.rpc('delete_own_account');
      if (error) throw new Error(normalizeError(error));
      await signOut();
      toast.info('Account deleted', 'Your data has been permanently removed.');
      onClose();
    } catch (err) {
      toast.error('Could not delete account', err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Account Settings"
      description="Manage your password, sessions, and account."
      maxWidth="max-w-xl"
    >
      <div className="space-y-8">
        {/* Change Password */}
        <section className="space-y-4">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-ink-secondary">
            <KeyRound className="h-4 w-4 text-brand-mint" />
            Change Password
          </h3>
          <form onSubmit={handleChangePassword} className="space-y-3">
            <Input
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              error={pwErrors.currentPassword}
              autoComplete="current-password"
            />
            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              error={pwErrors.newPassword}
              hint="Min 8 characters, 1 uppercase, 1 number"
              autoComplete="new-password"
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={pwErrors.confirmPassword}
              autoComplete="new-password"
            />
            <div className="flex justify-end pt-1">
              <Button type="submit" size="sm" isLoading={isSavingPw}>
                Update Password
              </Button>
            </div>
          </form>
        </section>

        {/* Sign Out All Devices */}
        <section className="space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-ink-secondary">
            <LogOut className="h-4 w-4 text-brand-cyan" />
            Sessions
          </h3>
          <p className="text-xs text-ink-muted">
            Sign out from all browsers and devices, including this one.
          </p>
          <Button variant="glass" size="sm" onClick={handleSignOutAll}>
            Sign Out All Devices
          </Button>
        </section>

        {/* Delete Account */}
        <section className="space-y-3 rounded-xl border border-rose-500/25 bg-rose-500/5 p-4">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-rose-400">
            <Trash2 className="h-4 w-4" />
            Delete Account
          </h3>
          <p className="text-xs text-ink-muted leading-relaxed">
            Permanently delete your account, playlists, and all listening data.{' '}
            <strong className="text-rose-400">This cannot be undone.</strong>
          </p>
          <Input
            placeholder='Type "DELETE" to confirm'
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
          />
          <Button
            variant="danger"
            size="sm"
            isLoading={isDeleting}
            disabled={deleteConfirm !== 'DELETE'}
            onClick={handleDeleteAccount}
            leftIcon={<AlertTriangle className="h-4 w-4" />}
          >
            Permanently Delete My Account
          </Button>
        </section>
      </div>
    </Modal>
  );
}

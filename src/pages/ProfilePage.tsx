import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Loader2, AlertCircle, CheckCircle2, User as UserIcon, Lock, Mail, Phone, Calendar, BadgeCheck } from 'lucide-react';
import { getCurrentUser, updateCurrentUser, changePassword } from '@/api/user.api';
import { useAuth } from '@/hooks/useAuth';
import type { UserProfile, UpdateProfileRequest } from '@/types/user.types';
import axios from 'axios';

const emptyProfile: UpdateProfileRequest = {
  firstName: '', lastName: '', email: '', phoneNumber: '', age: undefined, dateOfBirth: '',
};

export function ProfilePage() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [form, setForm] = useState<UpdateProfileRequest>(emptyProfile);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [isChangingPwd, setIsChangingPwd] = useState(false);

  const fetchProfile = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getCurrentUser();
      const p = res.data;
      setProfile(p);
      setForm({
        firstName: p.firstName ?? '',
        lastName: p.lastName ?? '',
        email: p.email,
        phoneNumber: p.phoneNumber ?? '',
        age: p.age,
        dateOfBirth: p.dateOfBirth ?? '',
      });
    } catch (err) {
      setProfileError(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Failed to load profile' : 'Unexpected error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setIsSaving(true);
    try {
      const payload: UpdateProfileRequest = {
        firstName: form.firstName || undefined,
        lastName: form.lastName || undefined,
        email: form.email || undefined,
        phoneNumber: form.phoneNumber || undefined,
        age: form.age || undefined,
        dateOfBirth: form.dateOfBirth || undefined,
      };
      const res = await updateCurrentUser(payload);
      setProfile(res.data);
      setProfileSuccess('Profile updated successfully');
      await refreshUser();
    } catch (err) {
      setProfileError(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Failed to update profile' : 'Unexpected error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');
    if (pwd.newPassword !== pwd.confirmPassword) {
      setPwdError('New password and confirmation do not match');
      return;
    }
    if (pwd.newPassword.length < 8) {
      setPwdError('New password must be at least 8 characters');
      return;
    }
    setIsChangingPwd(true);
    try {
      await changePassword({ currentPassword: pwd.currentPassword, newPassword: pwd.newPassword });
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwdSuccess('Password changed successfully');
    } catch (err) {
      setPwdError(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Failed to change password' : 'Unexpected error');
    } finally {
      setIsChangingPwd(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-gray-400" /></div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your personal details and password.</p>
      </div>

      {/* Profile details card */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-primary/10 rounded-lg p-2"><UserIcon className="h-5 w-5 text-primary" /></div>
          <div>
            <h2 className="font-semibold text-gray-900">Personal details</h2>
            <p className="text-xs text-gray-500">Updates apply to both your local profile and identity provider.</p>
          </div>
        </div>

        {profile && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <BadgeCheck className="h-4 w-4 text-gray-400" />
              <span className="font-medium">Username:</span>
              <span>{profile.username}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Mail className="h-4 w-4 text-gray-400" />
              <span className="font-medium">Verified:</span>
              <span className={profile.emailVerified ? 'text-green-600' : 'text-amber-600'}>
                {profile.emailVerified ? 'Yes' : 'No'}
              </span>
            </div>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          {profileError && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />{profileError}
            </div>
          )}
          {profileSuccess && (
            <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />{profileSuccess}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="first-name">First name</Label>
              <Input id="first-name" value={form.firstName ?? ''} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last-name">Last name</Label>
              <Input id="last-name" value={form.lastName ?? ''} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email"><Mail className="h-3.5 w-3.5 inline mr-1" />Email</Label>
            <Input id="email" type="email" value={form.email ?? ''} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone"><Phone className="h-3.5 w-3.5 inline mr-1" />Phone number</Label>
            <Input id="phone" value={form.phoneNumber ?? ''} onChange={e => setForm(f => ({ ...f, phoneNumber: e.target.value }))} placeholder="+15551234567" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="age">Age</Label>
              <Input id="age" type="number" min={0} max={150} value={form.age ?? ''} onChange={e => setForm(f => ({ ...f, age: e.target.value ? Number(e.target.value) : undefined }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dob"><Calendar className="h-3.5 w-3.5 inline mr-1" />Date of birth</Label>
              <Input id="dob" type="date" value={form.dateOfBirth ?? ''} onChange={e => setForm(f => ({ ...f, dateOfBirth: e.target.value }))} />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? <><Loader2 className="h-4 w-4 animate-spin mr-1" />Saving...</> : 'Save changes'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Change password card */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-primary/10 rounded-lg p-2"><Lock className="h-5 w-5 text-primary" /></div>
          <div>
            <h2 className="font-semibold text-gray-900">Change password</h2>
            <p className="text-xs text-gray-500">You'll need your current password to set a new one.</p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
          {pwdError && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />{pwdError}
            </div>
          )}
          {pwdSuccess && (
            <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />{pwdSuccess}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="current-pwd">Current password</Label>
            <Input id="current-pwd" type="password" value={pwd.currentPassword} onChange={e => setPwd(p => ({ ...p, currentPassword: e.target.value }))} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-pwd">New password</Label>
            <Input id="new-pwd" type="password" value={pwd.newPassword} onChange={e => setPwd(p => ({ ...p, newPassword: e.target.value }))} required minLength={8} />
            <p className="text-xs text-gray-400">At least 8 characters.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-pwd">Confirm new password</Label>
            <Input id="confirm-pwd" type="password" value={pwd.confirmPassword} onChange={e => setPwd(p => ({ ...p, confirmPassword: e.target.value }))} required minLength={8} />
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isChangingPwd}>
              {isChangingPwd ? <><Loader2 className="h-4 w-4 animate-spin mr-1" />Changing...</> : 'Change password'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, CreateUserData } from '../api/users';
import { User, UserRole } from '../types';
import {
  Users,
  UserPlus,
  KeyRound,
  UserX,
  AlertCircle,
  CheckCircle,
  X,
  Shield,
  UserCheck,
  Wrench,
} from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [passwordModalUser, setPasswordModalUser] = useState<User | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form states for Create User
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('TECHNICIAN');
  const [createError, setCreateError] = useState<string | null>(null);

  // Form states for Set Password
  const [resetPassword, setResetPassword] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: usersApi.getUsers,
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateUserData) => usersApi.createUser(data),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      setFeedback({ type: 'success', message: `User '${created.username}' created successfully.` });
      setCreateModalOpen(false);
      setNewUsername('');
      setNewPassword('');
      setNewRole('TECHNICIAN');
      setCreateError(null);
      setTimeout(() => setFeedback(null), 5000);
    },
    onError: (err: any) => {
      const detail = err.response?.data?.detail || 'Failed to create user.';
      setCreateError(detail);
    },
  });

  const removeAccessMutation = useMutation({
    mutationFn: (userId: number) => usersApi.removeAccess(userId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      setFeedback({ type: 'success', message: data.detail });
      setTimeout(() => setFeedback(null), 5000);
    },
    onError: (err: any) => {
      const detail = err.response?.data?.detail || 'Failed to remove access.';
      setFeedback({ type: 'error', message: detail });
    },
  });

  const setPasswordMutation = useMutation({
    mutationFn: ({ userId, password }: { userId: number; password: string }) =>
      usersApi.setPassword(userId, password),
    onSuccess: (data) => {
      setFeedback({ type: 'success', message: data.detail });
      setPasswordModalUser(null);
      setResetPassword('');
      setResetError(null);
      setTimeout(() => setFeedback(null), 5000);
    },
    onError: (err: any) => {
      const detail = err.response?.data?.detail || 'Failed to update password.';
      setResetError(detail);
    },
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    if (newPassword.length < 12) {
      setCreateError('Password must be at least 12 characters.');
      return;
    }
    await createMutation.mutateAsync({
      username: newUsername.trim(),
      password: newPassword,
      role: newRole,
    });
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    if (!passwordModalUser) return;
    if (resetPassword.length < 12) {
      setResetError('Password must be at least 12 characters.');
      return;
    }
    await setPasswordMutation.mutateAsync({
      userId: passwordModalUser.id,
      password: resetPassword,
    });
  };

  const rolePill = (role: UserRole) => {
    switch (role) {
      case 'ADMIN':
        return (
          <span className="badge badge-admin">
            <Shield size={12} className="mr-1 inline" /> Admin
          </span>
        );
      case 'AUDITOR':
        return (
          <span className="badge badge-auditor">
            <UserCheck size={12} className="mr-1 inline" /> Auditor
          </span>
        );
      case 'TECHNICIAN':
        return (
          <span className="badge badge-technician">
            <Wrench size={12} className="mr-1 inline" /> Technician
          </span>
        );
    }
  };

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Users size={26} className="text-indigo-600 mr-2" />
            User Access & Account Administration
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Admin exclusive: Create users, set/reset passwords, assign roles, and remove access.
          </p>
        </div>

        <button onClick={() => setCreateModalOpen(true)} className="btn btn-primary self-start sm:self-auto">
          <UserPlus size={16} className="mr-1.5" /> Create User
        </button>
      </div>

      {feedback && (
        <div
          className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'} my-4`}
          role="alert"
        >
          {feedback.type === 'success' ? (
            <CheckCircle size={18} className="mr-2 flex-shrink-0" />
          ) : (
            <AlertCircle size={18} className="mr-2 flex-shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="card mt-6 p-6">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="py-8 text-center text-gray-500">Loading user accounts...</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Assigned Role</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="font-medium text-gray-900">{u.username}</td>
                    <td>{rolePill(u.role)}</td>
                    <td>
                      {u.is_active ? (
                        <span className="badge bg-emerald-100 text-emerald-800">Active</span>
                      ) : (
                        <span className="badge bg-gray-100 text-gray-600">Deactivated</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setPasswordModalUser(u);
                            setResetPassword('');
                            setResetError(null);
                          }}
                          className="btn btn-secondary text-xs py-1 px-2.5"
                          title="Reset Password"
                        >
                          <KeyRound size={13} className="mr-1" /> Set Password
                        </button>
                        {u.is_active && (
                          <button
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Are you sure you want to remove access for user '${u.username}'?`
                                )
                              ) {
                                removeAccessMutation.mutate(u.id);
                              }
                            }}
                            className="btn btn-danger text-xs py-1 px-2.5"
                            title="Remove User Access"
                          >
                            <UserX size={13} className="mr-1" /> Remove Access
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create User Modal */}
      {createModalOpen && (
        <div className="modal-overlay" onClick={() => setCreateModalOpen(false)}>
          <div className="modal-content max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Create New System User</h2>
              <button onClick={() => setCreateModalOpen(false)} className="btn-icon">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="modal-body space-y-4">
              {createError && (
                <div className="alert-error" role="alert">
                  <span>{createError}</span>
                </div>
              )}
              <div>
                <label className="input-label">Username</label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="e.g. operator_dave"
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="input-label">Initial Password (min 12 chars)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 12 characters"
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="input-label">Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="input-field"
                >
                  <option value="TECHNICIAN">Technician (Load & Unload Pallets)</option>
                  <option value="AUDITOR">Auditor (Read-Only Inspection & Dashboard)</option>
                  <option value="ADMIN">Admin (Full System Access)</option>
                </select>
              </div>
              <div className="modal-footer pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="btn btn-primary"
                >
                  {createMutation.isPending ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Set Password Modal */}
      {passwordModalUser && (
        <div className="modal-overlay" onClick={() => setPasswordModalUser(null)}>
          <div className="modal-content max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Set Password for {passwordModalUser.username}</h2>
              <button onClick={() => setPasswordModalUser(null)} className="btn-icon">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handlePasswordSubmit} className="modal-body space-y-4">
              {resetError && (
                <div className="alert-error" role="alert">
                  <span>{resetError}</span>
                </div>
              )}
              <div>
                <label className="input-label">New Password (min 12 chars)</label>
                <input
                  type="password"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  placeholder="Enter new strong password"
                  className="input-field"
                  required
                />
              </div>
              <div className="modal-footer pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalUser(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={setPasswordMutation.isPending}
                  className="btn btn-primary"
                >
                  {setPasswordMutation.isPending ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

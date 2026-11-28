import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Boxes, Lock, User as UserIcon, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login({ username, password });
      navigate(from, { replace: true });
    } catch (err: any) {
      const detail = err.response?.data?.detail || 'Invalid username or password.';
      setError(detail);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo-circle">
            <Boxes size={32} className="text-indigo-600" />
          </div>
          <h1 className="login-title">Warehouse Management</h1>
          <p className="login-subtitle">5×5 Floor Control & Pallet Operations</p>
        </div>

        {error && (
          <div className="alert-error my-4" role="alert">
            <AlertCircle size={18} className="mr-2 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="input-label" htmlFor="username">
              Username
            </label>
            <div className="relative">
              <UserIcon size={18} className="absolute left-3 top-3 text-gray-400" />
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="input-field pl-10"
                required
                autoComplete="username"
              />
            </div>
          </div>

          <div>
            <label className="input-label" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-3 text-gray-400" />
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="input-field pl-10"
                required
                autoComplete="current-password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full py-2.5 mt-2"
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-gray-100 text-xs text-gray-500">
          <p className="font-semibold text-gray-700 mb-1">Standard System Roles:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li><strong>Admin</strong>: Map, load/unload, user management, auditor dashboard</li>
            <li><strong>Auditor</strong>: Map inspection, capacity metrics, historical chart</li>
            <li><strong>Technician</strong>: Map, shuttle status, pallet load and unload</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

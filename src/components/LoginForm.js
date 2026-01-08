import React, { useState } from 'react';
import { Coffee } from 'lucide-react';

const LoginForm = ({ role, users, setCurrentUser, setCurrentView, loginError, setLoginError }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    const user = users.find(u => 
      u.username === username && 
      u.password === password && 
      u.role === role &&
      u.active
    );

    if (user) {
      setCurrentUser(user);
      setCurrentView(role === 'admin' ? 'adminDashboard' : 'staffSales');
      setLoginError('');
    } else {
      setLoginError('Tên đăng nhập hoặc mật khẩu không đúng!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <Coffee className="w-16 h-16 text-amber-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800">
            {role === 'admin' ? 'Đăng nhập Quản lý' : 'Đăng nhập Nhân viên'}
          </h2>
        </div>

        {loginError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {loginError}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-2">Tên đăng nhập</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder={role === 'admin' ? 'admin' : 'nv001'}
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="••••••••"
            />
          </div>

          <button
            onClick={handleLogin}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 rounded-lg transition"
          >
            Đăng nhập
          </button>

          <button
            onClick={() => setCurrentView('roleSelect')}
            className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-lg transition"
          >
            Quay lại
          </button>
        </div>

        <div className="mt-4 text-sm text-gray-500 text-center">
          <p>Demo: {role === 'admin' ? 'admin/admin123' : 'nv001/staff123'}</p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
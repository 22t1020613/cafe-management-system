import React from 'react';
import { Coffee, Users, ShoppingCart } from 'lucide-react';

const RoleSelect = ({ setCurrentView }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <Coffee className="w-16 h-16 text-amber-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800">Hệ thống Quán Cà Phê</h1>
          <p className="text-gray-600 mt-2">Chọn vai trò đăng nhập</p>
        </div>
        
        <div className="space-y-4">
          <button
            onClick={() => setCurrentView('loginAdmin')}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-4 rounded-lg transition flex items-center justify-center gap-2"
          >
            <Users className="w-5 h-5" />
            Đăng nhập Quản lý
          </button>
          
          <button
            onClick={() => setCurrentView('loginStaff')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-lg transition flex items-center justify-center gap-2"
          >
            <ShoppingCart className="w-5 h-5" />
            Đăng nhập Nhân viên
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoleSelect;
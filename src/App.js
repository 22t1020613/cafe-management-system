import React, { useState } from 'react';
import RoleSelect from './components/RoleSelect';
import LoginForm from './components/LoginForm';
import AdminDashboard from './components/AdminDashboard';
import StaffSales from './components/StaffSales';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('roleSelect');
  const [currentUser, setCurrentUser] = useState(null);
  const [loginError, setLoginError] = useState('');

  const [users, setUsers] = useState([
    { id: 1, username: 'admin', password: 'admin123', role: 'admin', name: 'Quản lý chính', active: true },
    { id: 2, username: 'nv001', password: 'staff123', role: 'staff', name: 'Nguyễn Văn A', active: true },
    { id: 3, username: 'nv002', password: 'staff123', role: 'staff', name: 'Trần Thị B', active: true }
  ]);

  const [menuItems, setMenuItems] = useState([
    { id: 1, name: 'Cà phê đen', price: 25000, active: true, category: 'Cà phê' },
    { id: 2, name: 'Cà phê sữa', price: 30000, active: true, category: 'Cà phê' },
    { id: 3, name: 'Bạc xỉu', price: 35000, active: true, category: 'Cà phê' },
    { id: 4, name: 'Trà đào', price: 40000, active: true, category: 'Trà' },
    { id: 5, name: 'Sinh tố bơ', price: 45000, active: true, category: 'Sinh tố' }
  ]);

  const [orders, setOrders] = useState([]);

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('roleSelect');
    setLoginError('');
  };

  return (
    <div className="App">
      {currentView === 'roleSelect' && (
        <RoleSelect setCurrentView={setCurrentView} />
      )}
      
      {(currentView === 'loginAdmin' || currentView === 'loginStaff') && (
        <LoginForm
          role={currentView === 'loginAdmin' ? 'admin' : 'staff'}
          users={users}
          setCurrentUser={setCurrentUser}
          setCurrentView={setCurrentView}
          loginError={loginError}
          setLoginError={setLoginError}
        />
      )}
      
      {currentView === 'adminDashboard' && (
        <AdminDashboard
          currentUser={currentUser}
          users={users}
          setUsers={setUsers}
          menuItems={menuItems}
          setMenuItems={setMenuItems}
          orders={orders}
          handleLogout={handleLogout}
        />
      )}
      
      {currentView === 'staffSales' && (
        <StaffSales
          currentUser={currentUser}
          menuItems={menuItems}
          orders={orders}
          setOrders={setOrders}
          handleLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default App;
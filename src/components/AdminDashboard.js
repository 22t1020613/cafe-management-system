import React, { useState } from 'react';
import { Coffee, Users, ShoppingCart, BarChart3, LogOut, Plus, Edit2, Trash2, Check, X, FileText, PieChart } from 'lucide-react';

const AdminDashboard = ({ currentUser, users, setUsers, menuItems, setMenuItems, orders, handleLogout }) => {
  const [activeTab, setActiveTab] = useState('staff');
  const [editingMenu, setEditingMenu] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAddStaffForm, setShowAddStaffForm] = useState(false);
  
  // State cho thêm mới
  const [newStaffName, setNewStaffName] = useState('');
  const [newMenuItem, setNewMenuItem] = useState({
    name: '',
    price: '',
    category: 'Cà phê',
    active: true
  });

  // --- LOGIC TÍNH TOÁN BÁO CÁO ---
  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
  const todayOrders = orders.filter(o => {
    const today = new Date().toDateString();
    return new Date(o.date).toDateString() === today;
  });

  // Thống kê tổng hợp số lượng từng món đã bán
  const itemStats = orders.reduce((acc, order) => {
    order.items.forEach(item => {
      if (acc[item.name]) {
        acc[item.name].quantity += item.quantity;
        acc[item.name].revenue += item.price * item.quantity;
      } else {
        acc[item.name] = { 
          quantity: item.quantity, 
          revenue: item.price * item.quantity,
          category: item.category 
        };
      }
    });
    return acc;
  }, {});

  // --- XỬ LÝ NHÂN VIÊN ---
  const handleAddStaff = () => {
    if (!newStaffName.trim()) {
      alert('Vui lòng nhập tên nhân viên!');
      return;
    }
    const newId = Math.max(...users.map(u => u.id), 0) + 1;
    setUsers([...users, {
      id: newId,
      username: `nv${String(newId).padStart(3, '0')}`,
      password: 'staff123',
      role: 'staff',
      name: newStaffName,
      active: true
    }]);
    setNewStaffName('');
    setShowAddStaffForm(false);
    alert('Đã thêm nhân viên thành công!');
  };

  const deleteStaff = (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa nhân viên này?')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const toggleStaffStatus = (id) => {
    setUsers(users.map(u => u.id === id ? { ...u, active: !u.active } : u));
  };

  // --- XỬ LÝ MENU ---
  const handleAddMenuItem = () => {
    if (!newMenuItem.name || !newMenuItem.price) {
      alert('Vui lòng nhập đầy đủ tên món và giá!');
      return;
    }
    const newId = Math.max(...menuItems.map(m => m.id), 0) + 1;
    setMenuItems([...menuItems, { ...newMenuItem, id: newId, price: parseInt(newMenuItem.price) }]);
    setNewMenuItem({ name: '', price: '', category: 'Cà phê', active: true });
    setShowAddForm(false);
  };

  const updateMenuItem = (id, field, value) => {
    setMenuItems(menuItems.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  const deleteMenuItem = (id) => {
    if (window.confirm('Bạn có chắc muốn xóa món này?')) {
      setMenuItems(menuItems.filter(m => m.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <div className="bg-amber-600 text-white p-4 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Coffee className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold">Admin Panel</h1>
              <p className="text-xs opacity-80 text-white">Quản lý: {currentUser.name}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition text-sm">
            <LogOut size={16} /> Đăng xuất
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Tóm tắt doanh thu */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 text-white">
          <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg p-6">
            <p className="opacity-80 text-sm font-medium">Tổng doanh thu</p>
            <p className="text-3xl font-bold">{totalRevenue.toLocaleString()}đ</p>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6">
            <p className="opacity-80 text-sm font-medium">Đơn hàng hôm nay</p>
            <p className="text-3xl font-bold">{todayOrders.length}</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg p-6">
            <p className="opacity-80 text-sm font-medium">Nhân viên trực</p>
            <p className="text-3xl font-bold">{users.filter(u => u.active && u.role === 'staff').length}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {/* Tabs */}
          <div className="bg-gray-50 border-b flex">
            {[
              { id: 'staff', label: 'Nhân viên', icon: <Users size={18}/> },
              { id: 'menu', label: 'Thực đơn', icon: <Coffee size={18}/> },
              { id: 'report', label: 'Báo cáo bán hàng', icon: <BarChart3 size={18}/> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all ${activeTab === tab.id ? 'text-amber-600 border-b-2 border-amber-600 bg-white' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* --- TAB NHÂN VIÊN --- */}
            {activeTab === 'staff' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-gray-800">Danh sách nhân sự</h3>
                  <button onClick={() => setShowAddStaffForm(!showAddStaffForm)} className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition shadow-sm">
                    {showAddStaffForm ? <X size={18}/> : <Plus size={18}/>} Thêm nhân viên
                  </button>
                </div>

                {showAddStaffForm && (
                  <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl mb-6 flex flex-col sm:flex-row gap-3">
                    <input 
                      className="flex-1 border-gray-300 border p-2.5 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" 
                      placeholder="Nhập tên nhân viên mới (Ví dụ: Nguyễn Văn A)"
                      value={newStaffName}
                      onChange={(e) => setNewStaffName(e.target.value)}
                    />
                    <button onClick={handleAddStaff} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-lg font-bold transition">
                      Xác nhận thêm
                    </button>
                  </div>
                )}

                <div className="overflow-x-auto rounded-lg border border-gray-100">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-600 text-sm">
                      <tr>
                        <th className="p-4">Tên nhân viên</th>
                        <th className="p-4">Mã đăng nhập</th>
                        <th className="p-4">Trạng thái</th>
                        <th className="p-4 text-right">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {users.filter(u => u.role === 'staff').map(staff => (
                        <tr key={staff.id} className="hover:bg-gray-50 transition">
                          <td className="p-4 font-semibold text-gray-700">{staff.name}</td>
                          <td className="p-4 text-gray-500">{staff.username}</td>
                          <td className="p-4">
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${staff.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              {staff.active ? 'ĐANG LÀM' : 'ĐÃ KHÓA'}
                            </span>
                          </td>
                          <td className="p-4 text-right flex justify-end gap-3">
                            <button onClick={() => toggleStaffStatus(staff.id)} className="text-amber-600 hover:underline text-sm font-medium">
                              {staff.active ? 'Khóa thẻ' : 'Kích hoạt'}
                            </button>
                            <button onClick={() => deleteStaff(staff.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition" title="Xóa">
                              <Trash2 size={18}/>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* --- TAB THỰC ĐƠN --- */}
            {activeTab === 'menu' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-gray-800">Quản lý thực đơn</h3>
                  <button onClick={() => setShowAddForm(!showAddForm)} className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition shadow-sm">
                    {showAddForm ? <X size={18}/> : <Plus size={18}/>} Thêm món mới
                  </button>
                </div>

                {showAddForm && (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-blue-800 mb-1 uppercase">Tên món</label>
                      <input type="text" value={newMenuItem.name} onChange={(e) => setNewMenuItem({...newMenuItem, name: e.target.value})} className="w-full border p-2 rounded-lg" placeholder="Ví dụ: Bạc xỉu" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-blue-800 mb-1 uppercase">Giá bán (đ)</label>
                      <input type="number" value={newMenuItem.price} onChange={(e) => setNewMenuItem({...newMenuItem, price: e.target.value})} className="w-full border p-2 rounded-lg" placeholder="25000" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-blue-800 mb-1 uppercase">Phân loại</label>
                      <select value={newMenuItem.category} onChange={(e) => setNewMenuItem({...newMenuItem, category: e.target.value})} className="w-full border p-2 rounded-lg bg-white">
                        <option value="Cà phê">Cà phê</option>
                        <option value="Trà">Trà</option>
                        <option value="Sinh tố">Sinh tố</option>
                        <option value="Bánh ngọt">Bánh ngọt</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button onClick={handleAddMenuItem} className="w-full bg-emerald-600 text-white p-2 rounded-lg font-bold hover:bg-emerald-700 transition">Lưu món</button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {menuItems.map(item => (
                    <div key={item.id} className="border border-gray-200 p-4 rounded-xl flex justify-between items-center bg-white hover:shadow-md transition">
                      <div className="flex-1">
                        {editingMenu === item.id ? (
                          <div className="flex flex-wrap gap-2">
                            <input value={item.name} onChange={(e) => updateMenuItem(item.id, 'name', e.target.value)} className="border p-1 rounded w-full sm:w-auto" />
                            <input type="number" value={item.price} onChange={(e) => updateMenuItem(item.id, 'price', parseInt(e.target.value))} className="border p-1 rounded w-24" />
                            <button onClick={() => setEditingMenu(null)} className="bg-emerald-500 text-white p-1 rounded"><Check size={18}/></button>
                          </div>
                        ) : (
                          <div>
                            <h4 className="font-bold text-gray-800">{item.name}</h4>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded uppercase font-medium">{item.category}</span>
                              <span className="text-amber-600 font-bold">{item.price.toLocaleString()}đ</span>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => updateMenuItem(item.id, 'active', !item.active)} className={`text-xs px-2 py-1 rounded font-bold transition ${item.active ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-gray-100 text-gray-400'}`}>
                          {item.active ? 'ĐANG BÁN' : 'TẠM NGƯNG'}
                        </button>
                        <button onClick={() => setEditingMenu(item.id)} className="text-blue-500 p-1"><Edit2 size={18}/></button>
                        <button onClick={() => deleteMenuItem(item.id)} className="text-red-500 p-1"><Trash2 size={18}/></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* --- TAB BÁO CÁO (Đã tích hợp xem món nhân viên đã bán) --- */}
            {activeTab === 'report' && (
              <div className="space-y-10">
                {/* Phần 1: Thống kê món ăn */}
                <section>
                  <div className="flex items-center gap-3 mb-5">
                    <div className="bg-amber-100 p-2 rounded-lg text-amber-600"><PieChart size={24}/></div>
                    <h3 className="text-xl font-bold text-gray-800">Hiệu suất bán hàng theo món</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Object.keys(itemStats).length > 0 ? (
                      Object.entries(itemStats).map(([name, data]) => (
                        <div key={name} className="bg-gray-50 border border-gray-100 p-4 rounded-xl shadow-sm">
                          <p className="font-bold text-gray-800 truncate">{name}</p>
                          <p className="text-xs text-gray-400 uppercase font-medium mb-3">{data.category}</p>
                          <div className="flex justify-between items-end">
                            <div>
                              <p className="text-xs text-gray-500">Số lượng</p>
                              <p className="text-xl font-bold text-blue-600">x{data.quantity}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-gray-500">Doanh thu</p>
                              <p className="font-bold text-amber-600">{data.revenue.toLocaleString()}đ</p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-400 italic">Chưa có dữ liệu bán hàng.</p>
                    )}
                  </div>
                </section>

                {/* Phần 2: Chi tiết các đơn hàng và danh sách món cụ thể */}
                <section>
                  <div className="flex items-center gap-3 mb-5">
                    <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><FileText size={24}/></div>
                    <h3 className="text-xl font-bold text-gray-800">Chi tiết lịch sử giao dịch</h3>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 text-sm font-bold text-gray-600">
                          <th className="p-4 border-b w-1/4">Mã đơn / Thời gian</th>
                          <th className="p-4 border-b w-1/6">Nhân viên</th>
                          <th className="p-4 border-b w-1/3">Món đã bán</th>
                          <th className="p-4 border-b text-right">Tổng thanh toán</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {orders.slice().reverse().map(order => (
                          <tr key={order.id} className="hover:bg-blue-50/30 transition">
                            <td className="p-4">
                              <p className="font-bold text-blue-600">#{order.id}</p>
                              <p className="text-xs text-gray-400">{new Date(order.date).toLocaleString('vi-VN')}</p>
                            </td>
                            <td className="p-4 text-sm font-medium text-gray-700">{order.staffName}</td>
                            <td className="p-4">
                              <div className="flex flex-col gap-1">
                                {order.items.map((item, index) => (
                                  <div key={index} className="flex justify-between text-sm bg-white border border-gray-100 px-2 py-1 rounded shadow-sm">
                                    <span className="text-gray-700 font-medium">{item.name}</span>
                                    <span className="text-blue-600 font-bold">x{item.quantity}</span>
                                  </div>
                                ))}
                              </div>
                            </td>
                            <td className="p-4 text-right">
                              <p className="text-lg font-black text-amber-600">{order.total.toLocaleString()}đ</p>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
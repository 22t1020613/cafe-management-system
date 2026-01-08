import React, { useState } from 'react';
import { Coffee, Users, ShoppingCart, BarChart3, LogOut, Plus, Edit2, Trash2, Check, X, FileText, PieChart } from 'lucide-react';
import Inventory from './Inventory';

const AdminDashboard = ({ currentUser, users, setUsers, menuItems, setMenuItems, orders, ingredients, setIngredients, handleLogout }) => {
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

  // --- THỐNG KÊ DOANH THU THEO NGÀY/THÁNG/NĂM ---
  const [revenueGranularity, setRevenueGranularity] = useState('month'); // 'day'|'month'|'year'
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  const getAvailableYears = () => {
    const yrs = new Set(orders.map(o => new Date(o.date).getFullYear()));
    yrs.add(new Date().getFullYear());
    return Array.from(yrs).sort((a,b) => b - a);
  };

  const aggregateRevenue = (granularity = revenueGranularity) => {
    const groups = {};

    orders.forEach(order => {
      const d = new Date(order.date);
      let key, label;

      if (granularity === 'day') {
        if (d.getFullYear() !== Number(selectedYear) || (d.getMonth() + 1) !== Number(selectedMonth)) return;
        key = d.toISOString().slice(0,10); // YYYY-MM-DD
        label = key;
      } else if (granularity === 'month') {
        if (d.getFullYear() !== Number(selectedYear)) return;
        const m = d.getMonth() + 1;
        key = `${d.getFullYear()}-${String(m).padStart(2,'0')}`; // YYYY-MM
        label = `${String(m).padStart(2,'0')}/${d.getFullYear()}`;
      } else { // year
        key = `${d.getFullYear()}`;
        label = key;
      }

      if (!groups[key]) groups[key] = { label, total: 0 };
      groups[key].total += order.total;
    });

    return Object.entries(groups)
      .map(([k, v]) => ({ key: k, label: v.label, total: v.total }))
      .sort((a, b) => a.key.localeCompare(b.key));
  };

  const revenueData = aggregateRevenue();
  const revenueTotal = revenueData.reduce((s, r) => s + r.total, 0);
  const availableYears = getAvailableYears();

  const getFilteredOrders = () => {
    return orders.filter(order => {
      const d = new Date(order.date);
      if (revenueGranularity === 'day') {
        return d.getFullYear() === Number(selectedYear) && (d.getMonth() + 1) === Number(selectedMonth);
      } else if (revenueGranularity === 'month') {
        return d.getFullYear() === Number(selectedYear);
      }
      return true;
    });
  };

  const filteredOrders = getFilteredOrders();
  const periodInvoiceCount = filteredOrders.length;

  const itemStatsPeriod = filteredOrders.reduce((acc, order) => {
    order.items.forEach(item => {
      if (acc[item.name]) {
        acc[item.name].quantity += item.quantity;
        acc[item.name].revenue += item.price * item.quantity;
      } else {
        acc[item.name] = { quantity: item.quantity, revenue: item.price * item.quantity, category: item.category };
      }
    });
    return acc;
  }, {});

  const topItems = Object.entries(itemStatsPeriod).map(([name, data]) => ({ name, ...data })).sort((a,b) => b.quantity - a.quantity).slice(0,5);

  // --- Quản lý Hóa đơn cho Admin ---
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [invoiceStart, setInvoiceStart] = useState(''); // YYYY-MM-DD
  const [invoiceEnd, setInvoiceEnd] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const openInvoice = (order) => setSelectedInvoice(order);
  const closeInvoice = () => setSelectedInvoice(null);

  const printInvoice = (order) => {
    const w = window.open('', '_blank', 'width=700,height=900');
    const rows = order.items.map(it => `<tr><td>${it.name}</td><td style="text-align:center">${it.quantity}</td><td style="text-align:right">${it.price.toLocaleString()}đ</td><td style="text-align:right">${(it.price*it.quantity).toLocaleString()}đ</td></tr>`).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Hóa đơn #${order.id}</title><style>body{font-family:Arial,Helvetica,sans-serif;padding:20px}table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid #eee}</style></head><body><h2>HÓA ĐƠN #${order.id}</h2><p>${new Date(order.date).toLocaleString()}</p><table><thead><tr><th>Tên</th><th style="text-align:center">SL</th><th style="text-align:right">Đơn giá</th><th style="text-align:right">Thành tiền</th></tr></thead><tbody>${rows}</tbody></table><h3 style="text-align:right">Tổng: ${order.total.toLocaleString()}đ</h3></body></html>`;
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); w.close(); }, 400);
  };

  const filteredInvoices = orders.filter(order => {
    if (invoiceSearch) {
      const s = invoiceSearch.toLowerCase();
      if (!(`${order.id}`.includes(s) || order.staffName.toLowerCase().includes(s))) return false;
    }
    if (invoiceStart) {
      const start = new Date(invoiceStart + 'T00:00:00');
      if (new Date(order.date) < start) return false;
    }
    if (invoiceEnd) {
      const end = new Date(invoiceEnd + 'T23:59:59');
      if (new Date(order.date) > end) return false;
    }
    return true;
  });

  const invoiceCount = filteredInvoices.length;
  const invoiceTotal = filteredInvoices.reduce((s,o) => s + o.total, 0);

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
              { id: 'inventory', label: 'Kho', icon: <ShoppingCart size={18}/> },
              { id: 'invoices', label: 'Hóa đơn', icon: <FileText size={18}/> },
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
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">Quản lý thực đơn</h3>
                    <p className="text-sm text-gray-500">Bạn có thể thêm/sửa/xóa món, upload ảnh (placeholder)</p>
                  </div>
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

            {/* --- TAB KHO --- */}
            {activeTab === 'inventory' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-gray-800">Quản lý kho</h3>
                  <div className="text-sm text-gray-500">Cập nhật số lượng nguyên liệu</div>
                </div>
                <Inventory ingredients={ingredients} setIngredients={setIngredients} />
              </div>
            )}

            {/* --- TAB HÓA ĐƠN --- */}
            {activeTab === 'invoices' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-gray-800">Danh sách hóa đơn</h3>
                  <div className="text-sm text-gray-500">Xem, lọc và in hóa đơn</div>
                </div>

                <div className="bg-white border rounded-xl p-5 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input placeholder="Tìm theo ID hoặc nhân viên" value={invoiceSearch} onChange={(e) => setInvoiceSearch(e.target.value)} className="border p-2 rounded" />
                    <input type="date" value={invoiceStart} onChange={(e) => setInvoiceStart(e.target.value)} className="border p-2 rounded" />
                    <input type="date" value={invoiceEnd} onChange={(e) => setInvoiceEnd(e.target.value)} className="border p-2 rounded" />
                  </div>

                  <div className="mt-4 flex justify-between items-center">
                        <div className="text-sm text-gray-600">Số hóa đơn: <strong>{periodInvoiceCount}</strong></div>
                    <div className="text-sm text-amber-600">Tổng: <strong>{invoiceTotal.toLocaleString()}đ</strong></div>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-lg border bg-white">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-600 text-sm">
                      <tr>
                        <th className="p-3">Mã</th>
                        <th className="p-3">Thời gian</th>
                        <th className="p-3">Nhân viên</th>
                        <th className="p-3">Món</th>
                        <th className="p-3 text-right">Tổng</th>
                        <th className="p-3 text-right">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {filteredInvoices.slice().reverse().map(order => (
                        <tr key={order.id} className="hover:bg-gray-50 transition">
                          <td className="p-3 font-semibold">#{order.id}</td>
                          <td className="p-3 text-sm text-gray-600">{new Date(order.date).toLocaleString('vi-VN')}</td>
                          <td className="p-3 text-sm text-gray-700">{order.staffName}</td>
                          <td className="p-3 text-sm text-gray-700">{order.items.map(i => `${i.name} x${i.quantity}`).join(', ')}</td>
                          <td className="p-3 text-right font-bold text-amber-600">{order.total.toLocaleString()}đ</td>
                          <td className="p-3 text-right">
                            <button onClick={() => openInvoice(order)} className="text-blue-600 text-sm mr-2">Chi tiết</button>
                            <button onClick={() => printInvoice(order)} className="text-amber-600 text-sm">In</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Modal cho Admin */}
                {selectedInvoice && (
                  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl w-full max-w-2xl p-6 shadow-lg">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold">Hóa đơn #{selectedInvoice.id}</h3>
                        <div className="flex gap-2">
                          <button onClick={() => printInvoice(selectedInvoice)} className="text-sm bg-amber-600 text-white px-3 py-1 rounded">In</button>
                          <button onClick={closeInvoice} className="text-sm bg-gray-200 px-3 py-1 rounded">Đóng</button>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 mb-2">Nhân viên: {selectedInvoice.staffName} • {new Date(selectedInvoice.date).toLocaleString()}</p>

                      <div className="overflow-auto mb-4">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="text-sm text-gray-600"><th className="p-2">Tên</th><th className="p-2 text-center">SL</th><th className="p-2 text-right">Đơn giá</th><th className="p-2 text-right">Thành tiền</th></tr>
                          </thead>
                          <tbody>
                            {selectedInvoice.items.map((it, i) => (
                              <tr key={i}>
                                <td className="p-2">{it.name}</td>
                                <td className="p-2 text-center">{it.quantity}</td>
                                <td className="p-2 text-right">{it.price.toLocaleString()}đ</td>
                                <td className="p-2 text-right">{(it.price*it.quantity).toLocaleString()}đ</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="text-right font-bold text-amber-600">Tổng: {selectedInvoice.total.toLocaleString()}đ</div>
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* --- TAB CẤU HÌNH HỆ THỐNG --- */}

            {/* --- TAB BÁO CÁO (Đã tích hợp xem món nhân viên đã bán) --- */}
            {activeTab === 'report' && (
              <div className="space-y-10">
                {/* Phần 0: Thống kê doanh thu (ngày/tháng/năm) */}
                <section className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-amber-100 p-2 rounded-lg text-amber-600"><PieChart size={24}/></div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-800">Thống kê doanh thu</h3>
                        <p className="text-sm text-gray-500">Tổng: <strong className="text-amber-600">{revenueTotal.toLocaleString()}đ</strong></p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="inline-flex rounded bg-gray-100 p-1">
                        {['day','month','year'].map(g => (
                          <button key={g} onClick={() => setRevenueGranularity(g)} className={`px-3 py-1 text-sm font-medium ${revenueGranularity === g ? 'bg-amber-600 text-white rounded' : 'text-gray-600'}`}>
                            {g === 'day' ? 'Ngày' : g === 'month' ? 'Tháng' : 'Năm'}
                          </button>
                        ))}
                      </div>

                      <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="border p-1 rounded">
                        {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                      </select>

                      {revenueGranularity === 'day' && (
                        <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="border p-1 rounded">
                          {Array.from({length:12}).map((_,i) => <option key={i+1} value={i+1}>{i+1}</option>)}
                        </select>
                      )}

                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="col-span-2 bg-white p-4 rounded-xl border">
                      {/* Pie chart for revenue distribution (top slices) */}
                      <div className="flex gap-4 items-center">
                        <div className="w-44 h-44">
                          <svg viewBox="0 0 120 120" className="w-full h-full">
                            <g transform="translate(60,60)">
                              {(() => {
                                const data = revenueData.slice().sort((a,b) => b.total - a.total).slice(0,6).map(r => r.total);
                                const labels = revenueData.slice().sort((a,b) => b.total - a.total).slice(0,6).map(r => r.label);
                                const total = data.reduce((s, n) => s + n, 0) || 1;
                                const R = 44;
                                const C = 2 * Math.PI * R;
                                let offset = 0;
                                const colors = ['#f59e0b','#f97316','#fb7185','#60a5fa','#34d399','#a78bfa'];
                                return data.map((val, idx) => {
                                  const frac = val / total;
                                  const dash = `${(frac * C).toFixed(2)} ${C.toFixed(2)}`;
                                  const out = (
                                    <circle key={idx} r={R} cx={0} cy={0} fill="transparent" stroke={colors[idx % colors.length]} strokeWidth={40}
                                      strokeDasharray={dash} strokeDashoffset={-offset} transform="rotate(-90)" />
                                  );
                                  offset += frac * C;
                                  return out;
                                });
                              })()}
                            </g>
                          </svg>
                        </div>

                        <div className="flex-1">
                          <p className="text-sm text-gray-500 mb-2">Top phân bổ doanh thu</p>
                          <div className="space-y-2">
                            {(revenueData.slice().sort((a,b) => b.total - a.total).slice(0,6)).map((r,idx) => (
                              <div key={r.key} className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                  <div className={`w-3 h-3 rounded`} style={{ background: ['#f59e0b','#f97316','#fb7185','#60a5fa','#34d399','#a78bfa'][idx % 6] }} />
                                  <div className="text-sm text-gray-700">{r.label}</div>
                                </div>
                                <div className="text-sm text-gray-600">{r.total.toLocaleString()}đ</div>
                              </div>
                            ))}
                            {revenueData.length === 0 && <p className="text-gray-400 italic">Không có dữ liệu</p>}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl border">
                      <p className="text-sm text-gray-500 mb-2">Chi tiết</p>
                      <div className="space-y-2 max-h-32 overflow-auto">
                        <div className="flex justify-between text-gray-700">
                          <div className="text-sm">Số hóa đơn</div>
                          <div className="font-semibold text-amber-600">{invoiceCount}</div>
                        </div>
                        {revenueData.length === 0 ? <p className="text-gray-400 italic">Không có dữ liệu</p> : (
                          revenueData.map(r => (
                            <div key={r.key} className="flex justify-between">
                              <div className="text-sm text-gray-700 truncate pr-2">{r.label}</div>
                              <div className="font-semibold text-amber-600">{r.total.toLocaleString()}đ</div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </section>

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
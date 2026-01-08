import React, { useState } from 'react';
import { ShoppingCart, LogOut } from 'lucide-react';

const StaffSales = ({ currentUser, menuItems, orders, setOrders, ingredients, setIngredients, handleLogout }) => {
  const [activeTab, setActiveTab] = useState('sales');
  const [currentOrder, setCurrentOrder] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');

  // Invoice detail modal state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const openInvoice = (order) => setSelectedOrder(order);
  const closeInvoice = () => setSelectedOrder(null);

  const printInvoice = (order) => {
    const w = window.open('', '_blank', 'width=700,height=900');
    const rows = order.items.map(it => `<tr><td>${it.name}</td><td style="text-align:center">${it.quantity}</td><td style="text-align:right">${it.price.toLocaleString()}đ</td><td style="text-align:right">${(it.price*it.quantity).toLocaleString()}đ</td></tr>`).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Hóa đơn #${order.id}</title><style>body{font-family:Arial,Helvetica,sans-serif;padding:20px}table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid #eee}</style></head><body><h2>${order.staffName} - HÓA ĐƠN #${order.id}</h2><p>${new Date(order.date).toLocaleString()}</p><table><thead><tr><th>Tên</th><th style="text-align:center">SL</th><th style="text-align:right">Đơn giá</th><th style="text-align:right">Thành tiền</th></tr></thead><tbody>${rows}</tbody></table><h3 style="text-align:right">Tổng: ${order.total.toLocaleString()}đ</h3></body></html>`;
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); w.close(); }, 400);
  };

  const addToOrder = (item) => {
    const existing = currentOrder.find(o => o.id === item.id);
    if (existing) {
      setCurrentOrder(currentOrder.map(o => 
        o.id === item.id ? { ...o, quantity: o.quantity + 1 } : o
      ));
    } else {
      setCurrentOrder([...currentOrder, { ...item, quantity: 1 }]);
    }
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      setCurrentOrder(currentOrder.filter(o => o.id !== id));
    } else {
      setCurrentOrder(currentOrder.map(o => 
        o.id === id ? { ...o, quantity } : o
      ));
    }
  };

  const calculateTotal = () => {
    return currentOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const completeOrder = () => {
    if (currentOrder.length === 0) return;

    // Tính tổng nguyên liệu cần dùng cho đơn này
    const needs = {};
    currentOrder.forEach(item => {
      (item.recipe || []).forEach(r => {
        needs[r.ingredientId] = (needs[r.ingredientId] || 0) + r.qty * item.quantity;
      });
    });

    // Kiểm tra tồn kho
    const shortages = [];
    Object.entries(needs).forEach(([id, needed]) => {
      const ing = ingredients.find(i => i.id === parseInt(id));
      if (!ing) {
        shortages.push(`Nguyên liệu #${id} không tồn tại`);
      } else if (ing.quantity < needed) {
        const diff = Math.round((needed - ing.quantity) * 1000) / 1000;
        shortages.push(`${ing.name} thiếu ${diff} ${ing.unit}`);
      }
    });

    if (shortages.length > 0) {
      alert('Không thể hoàn tất đơn: \n' + shortages.join('\n'));
      return;
    }

    // Trừ kho
    setIngredients(prev => prev.map(i => ({ ...i, quantity: Math.max(0, i.quantity - (needs[i.id] || 0)) })));

    const newOrder = {
      id: orders.length + 1,
      items: currentOrder,
      total: calculateTotal(),
      staffId: currentUser.id,
      staffName: currentUser.name,
      paymentMethod,
      date: new Date().toISOString()
    };

    setOrders([...orders, newOrder]);
    setCurrentOrder([]);
    alert('Thanh toán thành công!');
  };

  const myOrders = orders.filter(o => o.staffId === currentUser.id);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-blue-600 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold">Bán hàng</h1>
              <p className="text-sm opacity-90">NV: {currentUser.name}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow mb-4">
          <div className="border-b">
            <div className="flex">
              <button
                onClick={() => setActiveTab('sales')}
                className={`px-6 py-3 font-semibold ${activeTab === 'sales' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'}`}
              >
                Bán hàng
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-6 py-3 font-semibold ${activeTab === 'history' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'}`}
              >
                Lịch sử ({myOrders.length})
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'sales' && (
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Menu</h3>
                  <div className="grid gap-3">
                    {menuItems.filter(item => item.active).map(item => (
                      <button
                        key={item.id}
                        onClick={() => addToOrder(item)}
                        className="bg-gray-50 hover:bg-gray-100 p-4 rounded-lg text-left transition"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-semibold">{item.name}</p>
                            <p className="text-sm text-gray-600">{item.category}</p>
                          </div>
                          <p className="text-amber-600 font-bold">{item.price.toLocaleString()}đ</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Đơn hàng</h3>
                  <div className="border rounded-lg p-4 space-y-3">
                    {currentOrder.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">Chưa có món nào</p>
                    ) : (
                      <>
                        {currentOrder.map(item => (
                          <div key={item.id} className="flex justify-between items-center border-b pb-2">
                            <div className="flex-1">
                              <p className="font-semibold">{item.name}</p>
                              <p className="text-sm text-gray-600">{item.price.toLocaleString()}đ x {item.quantity}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="bg-gray-200 hover:bg-gray-300 w-8 h-8 rounded"
                              >
                                -
                              </button>
                              <span className="w-8 text-center">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="bg-gray-200 hover:bg-gray-300 w-8 h-8 rounded"
                              >
                                +
                              </button>
                            </div>
                            <p className="font-bold text-amber-600 ml-4 w-24 text-right">
                              {(item.price * item.quantity).toLocaleString()}đ
                            </p>
                          </div>
                        ))}
                        
                        <div className="pt-4 border-t">
                          <div className="flex justify-between items-center mb-4">
                            <span className="text-xl font-bold">Tổng cộng:</span>
                            <span className="text-2xl font-bold text-amber-600">
                              {calculateTotal().toLocaleString()}đ
                            </span>
                          </div>
                          
                          <div className="mb-4">
                            <label className="block text-sm font-semibold mb-2">Phương thức thanh toán</label>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setPaymentMethod('cash')}
                                className={`flex-1 py-2 rounded-lg ${paymentMethod === 'cash' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                              >
                                Tiền mặt
                              </button>
                              <button
                                onClick={() => setPaymentMethod('transfer')}
                                className={`flex-1 py-2 rounded-lg ${paymentMethod === 'transfer' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                              >
                                Chuyển khoản
                              </button>
                            </div>
                          </div>
                          
                          <button
                            onClick={completeOrder}
                            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg"
                          >
                            Thanh toán
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Lịch sử đơn hàng của bạn</h3>
                <div className="space-y-3">
                  {myOrders.map(order => (
                    <div key={order.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-bold">Đơn hàng #{order.id}</p>
                          <p className="text-sm text-gray-600">
                            {new Date(order.date).toLocaleString('vi-VN')}
                          </p>
                        </div>
                        <div className="text-right flex flex-col items-end gap-2">
                          <div>
                            <p className="text-xl font-bold text-amber-600">{order.total.toLocaleString()}đ</p>
                            <p className="text-sm text-gray-600">{order.paymentMethod === 'cash' ? 'Tiền mặt' : order.paymentMethod === 'transfer' ? 'Chuyển khoản' : 'Ví điện tử'}</p>
                          </div>

                          <div className="flex gap-2 mt-2">
                            <button onClick={() => openInvoice(order)} className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">Chi tiết</button>
                            <button onClick={() => printInvoice(order)} className="text-sm bg-amber-600 text-white px-3 py-1 rounded hover:bg-amber-700">In hóa đơn</button>
                          </div>
                        </div>
                      </div>
                      <div className="border-t pt-2 mt-2">
                        {order.items.map((item, idx) => (
                          <p key={idx} className="text-sm text-gray-700">
                            {item.name} x{item.quantity} - {(item.price * item.quantity).toLocaleString()}đ
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                  {myOrders.length === 0 && (
                    <p className="text-center text-gray-500 py-8">Chưa có đơn hàng nào</p>
                  )}
                </div>

                {/* Invoice detail modal */}
                {selectedOrder && (
                  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl w-full max-w-xl p-6 shadow-lg">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold">Hóa đơn #{selectedOrder.id}</h3>
                        <div className="flex gap-2">
                          <button onClick={() => printInvoice(selectedOrder)} className="text-sm bg-amber-600 text-white px-3 py-1 rounded">In</button>
                          <button onClick={closeInvoice} className="text-sm bg-gray-200 px-3 py-1 rounded">Đóng</button>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 mb-2">Nhân viên: {selectedOrder.staffName} • {new Date(selectedOrder.date).toLocaleString()}</p>

                      <div className="overflow-auto mb-4">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="text-sm text-gray-600"><th className="p-2">Tên</th><th className="p-2 text-center">SL</th><th className="p-2 text-right">Đơn giá</th><th className="p-2 text-right">Thành tiền</th></tr>
                          </thead>
                          <tbody>
                            {selectedOrder.items.map((it, i) => (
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

                      <div className="text-right font-bold text-amber-600">Tổng: {selectedOrder.total.toLocaleString()}đ</div>
                    </div>
                  </div>
                )}

              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffSales;
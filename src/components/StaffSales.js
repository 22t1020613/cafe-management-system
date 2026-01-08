import React, { useState } from 'react';
import { ShoppingCart, LogOut } from 'lucide-react';

const StaffSales = ({ currentUser, menuItems, orders, setOrders, handleLogout }) => {
  const [activeTab, setActiveTab] = useState('sales');
  const [currentOrder, setCurrentOrder] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');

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
                        <div className="text-right">
                          <p className="text-xl font-bold text-amber-600">
                            {order.total.toLocaleString()}đ
                          </p>
                          <p className="text-sm text-gray-600">
                            {order.paymentMethod === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}
                          </p>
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
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffSales;
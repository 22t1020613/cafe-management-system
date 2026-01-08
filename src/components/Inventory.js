import React, { useState } from 'react';

const Inventory = ({ ingredients, setIngredients }) => {
  const [loading, setLoading] = useState(false);
  const adjustQty = (id, delta) => {
    setIngredients(ingredients.map(i => i.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i));
  };

  const setQty = (id) => {
    const val = prompt('Nhập số lượng mới:');
    const n = parseFloat(val);
    if (!isNaN(n)) {
      setIngredients(ingredients.map(i => i.id === id ? { ...i, quantity: n } : i));
    }
  };

  const lowCount = ingredients.filter(i => i.quantity <= i.threshold).length;

  const refresh = () => {
    setLoading(true);
    setTimeout(() => {
      setIngredients(ingredients.map(i => ({ ...i, quantity: Math.max(0, i.quantity + (Math.floor(Math.random() * 5) - 2)) }))); // simulate small changes
      setLoading(false);
    }, 700);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm text-gray-600">Tổng loại nguyên liệu: <strong>{ingredients.length}</strong></div>
        <div className="flex items-center gap-3">
          <div className="text-sm text-red-600">Cảnh báo sắp hết: <strong>{lowCount}</strong></div>
          <button onClick={refresh} disabled={loading} className="text-sm bg-amber-600 text-white px-3 py-1 rounded hover:bg-amber-700">
            {loading ? 'Đang tải...' : 'Tải lại'}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 text-sm">
            <tr>
              <th className="p-4">Nguyên liệu</th>
              <th className="p-4">Số lượng</th>
              <th className="p-4">Ngưỡng (thresh.)</th>
              <th className="p-4">Trạng thái</th>
              <th className="p-4 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {ingredients.map(item => (
              <tr key={item.id} className="hover:bg-gray-50 transition">
                <td className="p-4 font-semibold text-gray-700">{item.name}</td>
                <td className="p-4 text-gray-700">{item.quantity} {item.unit}</td>
                <td className="p-4 text-gray-500">{item.threshold} {item.unit}</td>
                <td className="p-4">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${item.quantity <= item.threshold ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {item.quantity <= item.threshold ? 'SẮP HẾT' : 'ĐỦ'}
                  </span>
                </td>
                <td className="p-4 text-right flex justify-end gap-2">
                  <button onClick={() => adjustQty(item.id, -1)} className="text-sm bg-gray-100 px-3 py-1 rounded hover:bg-gray-200">-</button>
                  <button onClick={() => adjustQty(item.id, 1)} className="text-sm bg-gray-100 px-3 py-1 rounded hover:bg-gray-200">+</button>
                  <button onClick={() => setQty(item.id)} className="text-sm bg-amber-600 text-white px-3 py-1 rounded hover:bg-amber-700">Sửa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Inventory;

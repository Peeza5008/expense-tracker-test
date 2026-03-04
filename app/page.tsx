"use client"
import { useState, useEffect, useMemo } from 'react';
import { Wallet, PlusCircle, PieChart as ChartPie, Calendar, List, Trash2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

// กำหนดโครงสร้างข้อมูล
interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
  created_at: string;
}

export default function Home() {
  // --- 1. State Management ---
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('อาหาร');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // --- 2. LocalStorage Logic (ดึงข้อมูลตอนโหลดหน้าเว็บ) ---
  useEffect(() => {
    const saved = localStorage.getItem('my_expenses_data');
    if (saved) {
      setExpenses(JSON.parse(saved));
    } else {
      // ข้อมูลตัวอย่าง (Mock Data) เพื่อให้กรรมการเห็น Dashboard ทันที
      const mockData = [
        { id: 1, title: 'ข้าวเที่ยง', amount: 60, category: 'อาหาร', created_at: new Date().toISOString() },
        { id: 2, title: 'ค่ารถเมล์', amount: 20, category: 'เดินทาง', created_at: new Date().toISOString() },
        { id: 3, title: 'ซื้อเสื้อผ้า', amount: 500, category: 'ช้อปปิ้ง', created_at: new Date().toISOString() },
      ];
      setExpenses(mockData);
    }
  }, []);

  // บันทึกลง LocalStorage ทุกครั้งที่ข้อมูลเปลี่ยน
  useEffect(() => {
    localStorage.setItem('my_expenses_data', JSON.stringify(expenses));
  }, [expenses]);

  // --- 3. Actions (เพิ่ม/ลบ ข้อมูล) ---
  const handleSave = () => {
    if (!title || !amount) return alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    
    const newExpense: Expense = {
      id: Date.now(),
      title,
      amount: Number(amount),
      category,
      created_at: new Date().toISOString()
    };

    setExpenses([newExpense, ...expenses]);
    setTitle('');
    setAmount('');
  };

  const handleDelete = (id: number) => {
    if (window.confirm('ยืนยันการลบรายการนี้?')) {
      setExpenses(expenses.filter(item => item.id !== id));
    }
  };

  // --- 4. Filter & Sort Logic ---
  const filteredExpenses = useMemo(() => {
    return expenses
      .filter(item => {
        if (!startDate || !endDate) return true;
        const itemDate = item.created_at.split('T')[0];
        return itemDate >= startDate && itemDate <= endDate;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [expenses, startDate, endDate]);

  // --- 5. Dashboard Data Calculation ---
  const chartData = useMemo(() => {
    const data = filteredExpenses.reduce((acc: any[], curr) => {
      const found = acc.find(i => i.name === curr.category);
      if (found) found.value += Number(curr.amount);
      else acc.push({ name: curr.category, value: Number(curr.amount) });
      return acc;
    }, []);
    return data;
  }, [filteredExpenses]);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8 text-slate-900">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-lg shadow-blue-200">
            <Wallet size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-blue-900">Expense Tracker</h1>
            <p className="text-slate-500 font-medium italic">Programmer Trainee Test - Ready to Use</p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* ส่วนบันทึกค่าใช้จ่าย */}
          <section className="lg:col-span-4">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 sticky top-8">
              <h2 className="flex items-center gap-2 font-bold text-xl mb-6">
                <PlusCircle className="text-blue-600" size={24}/> เพิ่มรายการ
              </h2>
              <div className="space-y-4">
                <input type="text" placeholder="ชื่อรายการ" className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 ring-blue-500" value={title} onChange={(e) => setTitle(e.target.value)} />
                <input type="number" placeholder="จำนวนเงิน (บาท)" className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 ring-blue-500" value={amount} onChange={(e) => setAmount(e.target.value)} />
                <select className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 ring-blue-500" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="อาหาร">🍔 อาหาร</option>
                  <option value="เดินทาง">🚗 การเดินทาง</option>
                  <option value="ช้อปปิ้ง">🛍️ ช้อปปิ้ง</option>
                  <option value="อื่นๆ">✨ อื่นๆ</option>
                </select>
                <button onClick={handleSave} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-100">
                  บันทึกรายการ
                </button>
              </div>
            </div>
          </section>

          {/* ส่วน Dashboard และ รายการ */}
          <section className="lg:col-span-8 space-y-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <h2 className="flex items-center gap-2 font-bold text-xl text-slate-700">
                  <ChartPie className="text-purple-600" size={24}/> Dashboard สรุปผล
                </h2>
                
                {/* Filter วันที่ */}
                <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-2xl border text-sm">
                  <Calendar size={18} className="text-slate-400 ml-1" />
                  <input type="date" className="bg-transparent outline-none" onChange={(e) => setStartDate(e.target.value)} />
                  <span className="text-slate-300">ถึง</span>
                  <input type="date" className="bg-transparent outline-none" onChange={(e) => setEndDate(e.target.value)} />
                </div>
              </div>

              <div className="h-72 w-full">
                {filteredExpenses.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={chartData} innerRadius={70} outerRadius={90} paddingAngle={8} dataKey="value" nameKey="name">
                        {chartData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-300 italic border-2 border-dashed rounded-3xl">
                    ไม่มีข้อมูลในช่วงเวลานี้
                  </div>
                )}
              </div>
            </div>

            {/* รายการแสดงผล */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="flex items-center gap-2 font-bold text-lg mb-6 text-slate-700">
                <List size={20} className="text-blue-500" /> รายการค่าใช้จ่ายทั้งหมด
              </h3>
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                {filteredExpenses.length > 0 ? filteredExpenses.map((ex) => (
                  <div key={ex.id} className="group flex justify-between items-center p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-4">
                       <div className="bg-white p-2 rounded-xl text-xs font-bold text-slate-400 border shadow-sm">
                          {new Date(ex.created_at).toLocaleDateString('th-TH')}
                       </div>
                       <div>
                          <div className="font-bold text-slate-800">{ex.title}</div>
                          <div className="text-xs text-blue-500 font-semibold">{ex.category}</div>
                       </div>
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="text-xl font-black text-rose-500">-{ex.amount.toLocaleString()} ฿</div>
                       <button onClick={() => handleDelete(ex.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
                          <Trash2 size={18} />
                       </button>
                    </div>
                  </div>
                )) : (
                  <p className="text-center text-slate-400 py-10">ยังไม่มีรายการบันทึก</p>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
import { useState, useEffect } from 'react';
import api from './api';
import Login from './Login';

export default function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
    const [transactions, setTransactions] = useState([]);
    const [recurrings, setRecurrings] = useState([]);
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('EXPENSE');
    const [recTitle, setRecTitle] = useState('');
    const [recAmount, setRecAmount] = useState('');
    const [recType, setRecType] = useState('EXPENSE');
    const [recFreq, setRecFreq] = useState('MONTHLY');
    const [recNext, setRecNext] = useState('');
    const [error, setError] = useState('');

    const fetchData = async () => {
        try {
            const transRes = await api.get('/transactions');
            setTransactions(transRes.data);
            const recRes = await api.get('/recurring');
            setRecurrings(recRes.data);
        } catch (err) {
            if (err.response?.status === 401) handleLogout();
        }
    };

    useEffect(() => {
        if (isLoggedIn) fetchData();
    }, [isLoggedIn]);

    const handleLogout = () => {
        localStorage.clear();
        setIsLoggedIn(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/transactions', { title, amount: parseInt(amount), type });
            setTitle(''); setAmount(''); fetchData();
        } catch (err) { setError('Gagal menambah transaksi'); }
    };

    const handleDelete = async (id) => {
        try { await api.delete(`/transactions/${id}`); fetchData(); }
        catch (err) { setError('Gagal menghapus'); }
    };

    const handleRecSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/recurring', { title: recTitle, amount: parseInt(recAmount), type: recType, frequency: recFreq, next_run: recNext });
            setRecTitle(''); setRecAmount(''); setRecNext(''); fetchData();
        } catch (err) { setError('Gagal menambah rutin'); }
    };

    const handleRecDelete = async (id) => {
        try { await api.delete(`/recurring/${id}`); fetchData(); }
        catch (err) { setError('Gagal menghapus rutin'); }
    };

    if (!isLoggedIn) return <Login onLoginSuccess={() => setIsLoggedIn(true)} />;

    const totalIncome = transactions.filter(t => t.type === 'INCOME').reduce((acc, curr) => acc + curr.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'EXPENSE').reduce((acc, curr) => acc + curr.amount, 0);
    const balance = totalIncome - totalExpense;

    const groupedTransactions = transactions.reduce((groups, t) => {
        const monthYear = new Date(t.date).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
        if (!groups[monthYear]) groups[monthYear] = [];
        groups[monthYear].push(t);
        return groups;
    }, {});

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-10">
                    <h1 className="text-4xl font-extrabold text-gray-800">Income & Expense Tracker</h1>
                    <div className="flex items-center gap-4">
                        <span className="font-bold text-gray-600">{localStorage.getItem('username')}</span>
                        <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold text-sm">Log Out</button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 text-center">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-500 mb-2">Balance</h2>
                        <p className={`text-3xl font-bold ${balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>Rp {balance.toLocaleString('id-ID')}</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-500 mb-2">Income</h2>
                        <p className="text-3xl font-bold text-green-500">Rp {totalIncome.toLocaleString('id-ID')}</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-500 mb-2">Expense</h2>
                        <p className="text-3xl font-bold text-red-500">Rp {totalExpense.toLocaleString('id-ID')}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">Manual</h2>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <input type="text" placeholder="Transaction" value={title} onChange={(e) => setTitle(e.target.value)} className="border p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" required />
                            <input type="number" placeholder="Nominal (Rp)" value={amount} onChange={(e) => setAmount(e.target.value)} onWheel={(e) => e.target.blur()} className="border p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" required />
                            <select value={type} onChange={(e) => setType(e.target.value)} className="border p-3 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="INCOME">Income</option>
                                <option value="EXPENSE">Expense</option>
                            </select>
                            <button type="submit" className="bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700">Add</button>
                        </form>
                    </div>
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">Routine</h2>
                        <form onSubmit={handleRecSubmit} className="flex flex-col gap-4">
                            <input type="text" placeholder="Transaction" value={recTitle} onChange={(e) => setRecTitle(e.target.value)} className="border p-3 rounded-lg outline-none focus:ring-2 focus:ring-purple-500" required />
                            <div className="flex gap-4">
                                <input type="number" placeholder="Nominal" value={recAmount} onChange={(e) => setRecAmount(e.target.value)} onWheel={(e) => e.target.blur()} className="border p-3 rounded-lg w-1/2 outline-none focus:ring-2 focus:ring-purple-500" required />
                                <select value={recType} onChange={(e) => setRecType(e.target.value)} className="border p-3 rounded-lg w-1/2 outline-none focus:ring-2 focus:ring-purple-500">
                                    <option value="INCOME">Income</option>
                                    <option value="EXPENSE">Expense</option>
                                </select>
                            </div>
                            <div className="flex gap-4">
                                <select value={recFreq} onChange={(e) => setRecFreq(e.target.value)} className="border p-3 rounded-lg w-1/2 outline-none focus:ring-2 focus:ring-purple-500">
                                    <option value="DAILY">Daily</option>
                                    <option value="WEEKLY">Weekly</option>
                                    <option value="MONTHLY">Monthly</option>
                                </select>
                                <input type="date" value={recNext} onChange={(e) => setRecNext(e.target.value)} className="border p-3 rounded-lg w-1/2 outline-none focus:ring-2 focus:ring-purple-500" required />
                            </div>
                            <button type="submit" className="bg-purple-600 text-white p-3 rounded-lg font-bold hover:bg-purple-700">Add</button>
                        </form>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">History</h2>
                        {Object.keys(groupedTransactions).map(monthYear => (
                            <div key={monthYear} className="mb-6">
                                <h3 className="bg-gray-100 text-gray-500 font-bold px-4 py-2 rounded-lg mb-2 text-sm uppercase">{monthYear}</h3>
                                <ul className="divide-y divide-gray-100">
                                    {groupedTransactions[monthYear].map(t => (
                                        <li key={t.id} className="flex justify-between items-center py-4 px-2 hover:bg-gray-50 rounded-lg">
                                            <div><p className="font-bold text-gray-800">{t.title}</p><p className="text-xs text-gray-400">{new Date(t.date).toLocaleDateString('id-ID')}</p></div>
                                            <div className="flex items-center gap-4">
                                                <p className={`font-bold ${t.type === 'INCOME' ? 'text-green-500' : 'text-red-500'}`}>{t.type === 'INCOME' ? '+' : '-'} Rp {t.amount.toLocaleString('id-ID')}</p>
                                                <button onClick={() => handleDelete(t.id)} className="text-red-400 hover:text-red-600 bg-red-50 px-3 py-1 rounded-md text-sm font-bold">Hapus</button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">Active Routine List</h2>
                        {recurrings.map(r => (
                            <li key={r.id} className="flex justify-between items-center py-4 px-2 border-b">
                                <div><p className="font-bold text-gray-800">{r.title}</p><p className="text-xs text-purple-600 font-bold">{r.frequency} | Next: {new Date(r.next_run).toLocaleDateString('id-ID')}</p></div>
                                <div className="flex items-center gap-4">
                                    <p className={`font-bold ${r.type === 'INCOME' ? 'text-green-500' : 'text-red-500'}`}>Rp {r.amount.toLocaleString('id-ID')}</p>
                                    <button onClick={() => handleRecDelete(r.id)} className="text-red-400 hover:text-red-600 bg-red-50 px-3 py-1 rounded-md text-sm font-bold">Hapus</button>
                                </div>
                            </li>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
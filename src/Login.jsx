import { useState } from 'react';
import api from './api';

export default function Login({ onLoginSuccess }) {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const endpoint = isRegister ? '/auth/register' : '/auth/login';
        try {
            const res = await api.post(endpoint, { username, password });
            if (!isRegister) {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('username', res.data.username);
                onLoginSuccess();
            } else {
                setIsRegister(false);
                alert('Registrasi berhasil, silakan login.');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Terjadi kesalahan');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
                <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
                    {isRegister ? 'Buat Akun' : 'Masuk Ke Tracker'}
                </h2>
                {error && <div className="bg-red-500 text-white p-3 rounded-lg mb-4 text-center">{error}</div>}
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} className="border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                    <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                    <button type="submit" className="bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700 transition-colors">
                        {isRegister ? 'Daftar' : 'Login'}
                    </button>
                </form>
                <button onClick={() => setIsRegister(!isRegister)} className="mt-6 text-blue-600 w-full text-center hover:underline">
                    {isRegister ? 'Sudah punya akun? Login' : 'Belum punya akun? Daftar gratis'}
                </button>
            </div>
        </div>
    );
}
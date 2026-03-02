import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

const RegisterPage = ({ setView }) => {
    const { register } = useAuth();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await register(fullName, email, password);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 animate-fade-in">
            <div className="w-full max-w-md p-8 space-y-8 bg-gray-800 rounded-2xl shadow-lg border border-gray-700">
                <div className="text-center">
                     <h1 className="text-3xl font-bold text-white tracking-tight">Dr<span className="text-purple-400">AIT</span> <span className="text-purple-400">Connect</span></h1>
                     <p className="mt-2 text-gray-400">Create your account to get started.</p>
                     <div className="mt-3 bg-purple-900/20 border border-purple-700/30 rounded-lg px-4 py-2.5 text-sm text-purple-300">
                         💡 Use your personal email & create a password you'll remember!
                     </div>
                </div>
                {error && (
                    <div className="bg-red-900/50 border border-red-500 text-red-300 px-4 py-3 rounded-lg text-sm text-center">
                        {error}
                    </div>
                )}
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <Input 
                        id="fullName"
                        type="text"
                        placeholder="Name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                    />
                    <Input 
                        id="email"
                        type="email"
                        placeholder="yourname@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <Input 
                        id="password"
                        type="password"
                        placeholder="Create a password you'll remember"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <Button type="submit" fullWidth>
                        Sign Up
                    </Button>
                </form>
                <p className="text-center text-sm text-gray-400">
                    Already have an account?{' '}
                    <a href="#" onClick={() => setView('login')} className="font-medium text-purple-400 hover:text-purple-500">
                        Log in
                    </a>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;
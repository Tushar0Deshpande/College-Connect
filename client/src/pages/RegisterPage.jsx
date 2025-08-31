import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

const RegisterPage = ({ setView }) => {
    const { login } = useAuth();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        // In a real app, you'd send this data to your backend to create a user
        console.log("Registering with:", { fullName, email, password });
        login({ email, name: fullName }); // Simulate login after registration
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 animate-fade-in">
            <div className="w-full max-w-md p-8 space-y-8 bg-gray-800 rounded-2xl shadow-lg border border-gray-700">
                <div className="text-center">
                     <h1 className="text-3xl font-bold text-white">College<span className="text-purple-400">Connect</span></h1>
                     <p className="mt-2 text-gray-400">Create your account to get started.</p>
                </div>
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <Input 
                        id="fullName"
                        type="text"
                        placeholder="Tushar Sharma"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                    />
                    <Input 
                        id="email"
                        type="email"
                        placeholder="your.email@university.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <Input 
                        id="password"
                        type="password"
                        placeholder="Create a strong password"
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
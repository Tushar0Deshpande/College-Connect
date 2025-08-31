import React from 'react';

const Input = ({ id, type, placeholder, value, onChange }) => {
    return (
        <div>
            <label htmlFor={id} className="sr-only">{placeholder}</label>
            <input 
                id={id}
                name={id}
                type={type}
                required
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                placeholder={placeholder}
                value={value}
                onChange={onChange}
            />
        </div>
    );
};

export default Input;
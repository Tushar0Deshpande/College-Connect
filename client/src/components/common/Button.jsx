import React from 'react';

const Button = ({ children, type = 'button', onClick, fullWidth = false }) => {
    const widthClass = fullWidth ? 'w-full' : '';

    return (
        <button
            type={type}
            onClick={onClick}
            className={`
                ${widthClass}
                flex justify-center items-center bg-gradient-to-r from-purple-600 to-indigo-600 
                hover:from-purple-700 hover:to-indigo-700 text-white font-bold 
                py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105
            `}
        >
            {children}
        </button>
    );
};

export default Button;
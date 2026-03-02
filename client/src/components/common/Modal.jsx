import React from 'react';

// A simple, reusable Modal component
const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50 animate-fade-in"
            onClick={onClose} // Close modal when clicking the backdrop
        >
            <div 
                className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg p-8 border border-gray-700 relative"
                onClick={e => e.stopPropagation()} // Prevent modal from closing when clicking inside it
            >
                <button 
                    onClick={onClose} 
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <h2 className="text-2xl font-bold text-white mb-6">{title}</h2>
                <div>
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Modal;
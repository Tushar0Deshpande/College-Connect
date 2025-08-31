import React from 'react';
import { useAuth } from '../../hooks/useAuth.js'; 
import { HomeIcon, EventsIcon, ProfileIcon, ConnectionsIcon } from '../common/Icons.jsx';

const NavItem = ({ view, activeView, setActiveView, icon, label }) => (
    <li>
        <a href="#" onClick={() => setActiveView(view)} 
           className={`flex items-center p-4 rounded-xl transition-all duration-300 group ${activeView === view ? 'nav-item-active' : 'nav-item-inactive'}`}>
            <div className={`transition-transform duration-300 ${activeView === view ? 'scale-110' : 'group-hover:scale-110'}`}>{icon}</div>
            <span className="ml-4 font-semibold">{label}</span>
        </a>
    </li>
);

const Sidebar = ({ activeView, setActiveView }) => {
    const { user: currentUser } = useAuth();

    return (
        <nav className="w-72 bg-gray-800 p-6 flex-shrink-0 hidden md:flex flex-col justify-between border-r border-gray-700">
            <div>
                <div className="text-center mb-12">
                    <h1 className="text-3xl font-bold text-white">Dr.Ait<span className="text-purple-400">Connect</span></h1>
                </div>
                <ul className="space-y-3">
                   <NavItem view="home" activeView={activeView} setActiveView={setActiveView} icon={<HomeIcon />} label="Home Feed" />
                   <NavItem view="events" activeView={activeView} setActiveView={setActiveView} icon={<EventsIcon />} label="Events" />
                   <NavItem view="profile" activeView={activeView} setActiveView={setActiveView} icon={<ProfileIcon />} label="My Profile" />
                   <NavItem view="connections" activeView={activeView} setActiveView={setActiveView} icon={<ConnectionsIcon />} label="Connections" />
                </ul>
            </div>
             {currentUser && (
                <div className="flex items-center cursor-pointer" onClick={() => setActiveView('profile')}>
                    <img src={currentUser.profilePicture} className="w-12 h-12 rounded-full" alt="User Avatar" />
                    <div className="ml-3">
                        <p className="font-bold text-white">{currentUser.name}</p>
                        <span className="text-xs text-gray-400 hover:text-purple-400">View Profile</span>
                    </div>
                </div>
             )}
        </nav>
    );
};

// --- ENSURING CORRECT EXPORT ---
export default Sidebar;
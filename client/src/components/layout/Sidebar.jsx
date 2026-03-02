import React from 'react';
import { useAuth } from '../../hooks/useAuth.js'; 
import { HomeIcon, EventsIcon, ProfileIcon, ConnectionsIcon, LogoutIcon, ChatIcon, ConfessionsIcon } from '../common/Icons.jsx';

const NavItem = ({ view, activeView, setActiveView, icon, label, badge }) => (
    <li>
        <a href="#" onClick={() => setActiveView(view)} 
           className={`flex items-center p-4 rounded-xl transition-all duration-300 group ${activeView === view ? 'nav-item-active' : 'nav-item-inactive'}`}>
            <div className={`transition-transform duration-300 ${activeView === view ? 'scale-110' : 'group-hover:scale-110'}`}>{icon}</div>
            <span className="ml-4 font-semibold">{label}</span>
            {badge > 0 && (
                <span className="ml-auto bg-purple-600 text-white text-xs px-2 py-0.5 rounded-full">{badge}</span>
            )}
        </a>
    </li>
);

const Sidebar = ({ activeView, setActiveView }) => {
    const { user: currentUser, logout } = useAuth();

    return (
        <nav className="w-72 bg-gray-800 p-6 flex-shrink-0 hidden md:flex flex-col justify-between border-r border-gray-700">
            <div>
                <div className="text-center mb-12">
                    <h1 className="text-3xl font-bold text-white tracking-tight">Dr<span className="text-purple-400">AIT</span> <span className="text-purple-400">Connect</span></h1>
                </div>
                <ul className="space-y-3">
                   <NavItem view="home" activeView={activeView} setActiveView={setActiveView} icon={<HomeIcon />} label="Home Feed" />
                   <NavItem view="events" activeView={activeView} setActiveView={setActiveView} icon={<EventsIcon />} label="Events" />
                   <NavItem view="confessions" activeView={activeView} setActiveView={setActiveView} icon={<ConfessionsIcon />} label="Confessions 🔥" />
                   <NavItem view="connections" activeView={activeView} setActiveView={setActiveView} icon={<ConnectionsIcon />} label="Connections" />
                   <NavItem view="chat" activeView={activeView} setActiveView={setActiveView} icon={<ChatIcon />} label="Messages" />
                   <NavItem view="profile" activeView={activeView} setActiveView={setActiveView} icon={<ProfileIcon />} label="My Profile" />
                </ul>
            </div>

            <div>
                {/* Contact Us */}
                <div className="mb-4 p-3 rounded-xl bg-gray-700/40 border border-gray-600">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">📬 Contact Us</p>
                    <p className="text-xs text-gray-400 mb-1">Queries or feature ideas?</p>
                    <a href="mailto:fv5615338@gmail.com" className="text-sm text-purple-400 hover:text-purple-300 font-medium break-all transition-colors">
                        fv5615338@gmail.com
                    </a>
                </div>

                {currentUser && (
                    <div className="flex items-center cursor-pointer p-2 rounded-lg hover:bg-gray-700" onClick={() => setActiveView('profile')}>
                        <img src={currentUser.profilePicture} className="w-12 h-12 rounded-full" alt="User Avatar" />
                        <div className="ml-3">
                            <div className="flex items-center space-x-1.5">
                                <p className="font-bold text-white">{currentUser.name}</p>
                                {currentUser.badge && <span className="text-sm">{currentUser.badge}</span>}
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className="text-xs text-gray-400 hover:text-purple-400">View Profile</span>
                                {currentUser.streak > 0 && (
                                    <span className="text-xs bg-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded-full">🔥 {currentUser.streak}</span>
                                )}
                            </div>
                        </div>
                    </div>
                 )}
                 <button 
                    onClick={logout} 
                    className="flex items-center w-full p-4 rounded-xl text-gray-400 hover:bg-red-800 hover:text-white transition-all duration-300 group mt-2"
                 >
                     <LogoutIcon />
                     <span className="ml-4 font-semibold">Logout</span>
                 </button>
            </div>
        </nav>
    );
};

export default Sidebar;
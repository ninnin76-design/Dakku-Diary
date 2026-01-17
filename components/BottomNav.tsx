
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { label: '홈', icon: 'home', path: '/' },
    { label: '갤러리', icon: 'grid_view', path: '/gallery' },
    { label: '숍', icon: 'storefront', path: '/shop' },
    { label: '설정', icon: 'settings', path: '/settings' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50 px-4 pb-4">
      <div className="relative bg-white/95 backdrop-blur-xl rounded-[32px] shadow-2xl shadow-primary/20 border border-white/50 h-20 flex items-center justify-around px-6">
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${
              location.pathname === item.path ? 'text-primary scale-110' : 'text-[#D9C9CC]'
            }`}
          >
            <span className={`material-symbols-outlined text-2xl ${location.pathname === item.path ? 'filled' : ''}`}>
              {item.icon}
            </span>
            <span className="text-[10px] font-bold font-sans">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default BottomNav;

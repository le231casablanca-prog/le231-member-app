export default function BottomNav({ activeTab, onTabChange }) {
    const tabs = [
        { id: 'home', icon: 'home', label: 'Accueil' },
        { id: 'planning', icon: 'calendar_month', label: 'Planning' },
        { id: 'training', icon: 'fitness_center', label: 'Training' },
        { id: 'notifications', icon: 'notifications', label: 'Notifs' },
        { id: 'profile', icon: 'person', label: 'Profil' },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-[#05070a]/80 backdrop-blur-[24px] border-t border-white/5 pb-[env(safe-area-inset-bottom)] z-50">
            <div className="flex max-w-md mx-auto h-20 items-center justify-around px-4">
                {tabs.map(tab => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${isActive
                                ? 'text-[#10b981] scale-110'
                                : 'text-slate-500 hover:text-[#10b981]/70'
                                }`}
                            onClick={() => onTabChange(tab.id)}
                        >
                            <span className={`material-symbols-outlined ${isActive ? 'font-variation-fill drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]' : ''}`}>
                                {tab.icon}
                            </span>
                            <span className={`text-[9px] font-extrabold uppercase tracking-[0.1em] ${isActive ? 'opacity-100' : 'opacity-60'}`}>{tab.label}</span>
                        </button>
                    )
                })}
            </div>

            <style>{`
                .font-variation-fill {
                    font-variation-settings: 'FILL' 1, 'wght' 600, 'GRAD' 0, 'opsz' 24;
                }
            `}</style>
        </nav>
    );
}

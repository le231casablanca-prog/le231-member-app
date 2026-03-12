import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function Profile({ member, onLogout, showToast }) {
    const [bookings, setBookings] = useState([]);

    useEffect(() => {
        if (member?.id) fetchBookings();
    }, [member]);

    const fetchBookings = async () => {
        const { data } = await supabase.from('bookings').select('*').eq('member_id', member.id);
        setBookings(data || []);
    };

    return (
        <div className="flex-1 flex flex-col bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-0 overflow-hidden pb-16">
            {/* Header Section */}
            <header className="flex items-center bg-background-light dark:bg-background-dark p-4 pt-8 justify-between sticky top-0 z-10 border-b border-slate-200 dark:border-slate-800">
                <div className="text-slate-900 dark:text-slate-100 flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                    <span className="material-symbols-outlined">arrow_back_ios_new</span>
                </div>
                <h2 className="text-slate-900 dark:text-slate-100 text-lg font-bold leading-tight tracking-tight flex-1 text-center font-display">Mon Profil</h2>
                <div className="flex w-10 items-center justify-end">
                    <button className="flex items-center justify-center rounded-full size-10 bg-transparent text-slate-900 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
                        <span className="material-symbols-outlined">settings</span>
                    </button>
                </div>
            </header>

            <main className="flex-1 overflow-y-auto no-scrollbar">
                {/* Profile Card Section */}
                <div className="flex p-6 @container">
                    <div className="flex w-full flex-col gap-4 items-center">
                        <div className="flex gap-4 flex-col items-center">
                            <div className="relative">
                                <div
                                    className="bg-center bg-no-repeat aspect-square bg-cover rounded-full min-h-32 w-32 border-4 border-primary/20 shadow-xl"
                                    style={{ backgroundImage: `url("https://i.pravatar.cc/200?img=${member?.avatar || 11}")` }}
                                ></div>
                                <div className="absolute bottom-1 right-1 bg-primary text-background-dark rounded-full p-1 border-2 border-background-dark">
                                    <span className="material-symbols-outlined text-sm font-bold">verified</span>
                                </div>
                            </div>
                            <div className="flex flex-col items-center justify-center text-center">
                                <p className="text-slate-900 dark:text-slate-100 text-2xl font-bold leading-tight tracking-tight">
                                    {member?.name || 'Membre'}
                                </p>
                                <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/30">
                                    <span className="material-symbols-outlined text-primary text-sm font-bold">workspace_premium</span>
                                    <p className="text-primary text-sm font-bold tracking-wide uppercase">{member?.plan || 'Standard'}</p>
                                </div>
                                <p className="text-slate-500 dark:text-slate-400 text-sm mt-3">
                                    Inscrit depuis le {member?.joined || '—'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Membership Quick Stats */}
                <div className="grid grid-cols-3 gap-4 px-6 mb-8">
                    <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-3 text-center border border-slate-200 dark:border-slate-800">
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider mb-1">Séances</p>
                        <p className="text-lg font-bold text-primary">{bookings.length}</p>
                    </div>
                    <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-3 text-center border border-slate-200 dark:border-slate-800">
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider mb-1">Points</p>
                        <p className="text-lg font-bold text-primary">2.4k</p>
                    </div>
                    <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-3 text-center border border-slate-200 dark:border-slate-800">
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider mb-1">Statut</p>
                        <p className={`text-lg font-bold ${member?.status === 'actif' ? 'text-green-500' : 'text-primary'}`}>
                            {member?.status === 'actif' ? 'Actif' : (member?.status || 'Inactif')}
                        </p>
                    </div>
                </div>

                {/* Menu Section */}
                <div className="px-4 space-y-1 mb-8">
                    <h3 className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] px-3 mb-3">Paramètres personnels</h3>

                    <button className="w-full flex items-center gap-4 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800/50 px-3 min-h-[64px] rounded-xl transition-colors group">
                        <div className="text-slate-900 dark:text-slate-100 flex items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0 size-10 group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                            <span className="material-symbols-outlined">person</span>
                        </div>
                        <div className="flex flex-1 flex-col text-left">
                            <p className="text-slate-900 dark:text-slate-100 text-sm font-semibold">Informations du compte</p>
                            <p className="text-slate-500 dark:text-slate-400 text-[11px]">{member?.email}</p>
                        </div>
                        <span className="material-symbols-outlined text-slate-400 group-hover:text-primary transition-colors">chevron_right</span>
                    </button>

                    <button className="w-full flex items-center gap-4 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800/50 px-3 min-h-[64px] rounded-xl transition-colors group">
                        <div className="text-slate-900 dark:text-slate-100 flex items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0 size-10 group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                            <span className="material-symbols-outlined">payments</span>
                        </div>
                        <div className="flex flex-1 flex-col text-left">
                            <p className="text-slate-900 dark:text-slate-100 text-sm font-semibold">Historique des paiements</p>
                            <p className="text-slate-500 dark:text-slate-400 text-[11px]">Factures et modes de paiement</p>
                        </div>
                        <span className="material-symbols-outlined text-slate-400 group-hover:text-primary transition-colors">chevron_right</span>
                    </button>

                    <button className="w-full flex items-center gap-4 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800/50 px-3 min-h-[64px] rounded-xl transition-colors group">
                        <div className="text-slate-900 dark:text-slate-100 flex items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0 size-10 group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                            <span className="material-symbols-outlined">fitness_center</span>
                        </div>
                        <div className="flex flex-1 flex-col text-left">
                            <p className="text-slate-900 dark:text-slate-100 text-sm font-semibold">Préférences d'entraînement</p>
                            <p className="text-slate-500 dark:text-slate-400 text-[11px]">Objectifs, programmes favoris</p>
                        </div>
                        <span className="material-symbols-outlined text-slate-400 group-hover:text-primary transition-colors">chevron_right</span>
                    </button>

                    <button className="w-full flex items-center gap-4 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800/50 px-3 min-h-[64px] rounded-xl transition-colors group">
                        <div className="text-slate-900 dark:text-slate-100 flex items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0 size-10 group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                            <span className="material-symbols-outlined">notifications</span>
                        </div>
                        <div className="flex flex-1 flex-col text-left">
                            <p className="text-slate-900 dark:text-slate-100 text-sm font-semibold">Notifications</p>
                            <p className="text-slate-500 dark:text-slate-400 text-[11px]">Push, email, rappels de séance</p>
                        </div>
                        <span className="material-symbols-outlined text-slate-400 group-hover:text-primary transition-colors">chevron_right</span>
                    </button>
                </div>

                <div className="px-6 py-4">
                    <button
                        onClick={onLogout}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl border-2 border-red-500/20 bg-red-500/10 text-red-500 font-bold hover:bg-red-500 hover:text-white transition-all shadow-lg active:scale-95"
                    >
                        <span className="material-symbols-outlined">logout</span>
                        Déconnexion
                    </button>
                    <p className="text-center text-slate-500 text-[10px] mt-6 font-medium">Version 2.4.1 (LE 231 App)</p>
                </div>
            </main>
        </div>
    );
}


import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function Notifications({ member }) {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (member?.id) {
            fetchNotifications();

            // Realtime subscription
            const channel = supabase
                .channel('notifications_changes')
                .on('postgres_changes', {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'notifications',
                    filter: `member_id=eq.${member.id}`
                }, (payload) => {
                    setNotifications(prev => [payload.new, ...prev]);
                })
                .subscribe();

            return () => {
                supabase.removeChannel(channel);
            };
        }
    }, [member]);

    const fetchNotifications = async () => {
        setLoading(true);
        const { data } = await supabase
            .from('notifications')
            .select('*')
            .eq('member_id', member.id)
            .order('created_at', { ascending: false });

        setNotifications(data || []);
        setLoading(false);
    };

    const markAsRead = async (id) => {
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', id);

        if (!error) {
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        }
    };

    const deleteNotification = async (id) => {
        const { error } = await supabase
            .from('notifications')
            .delete()
            .eq('id', id);

        if (!error) {
            setNotifications(prev => prev.filter(n => n.id !== id));
        }
    };

    return (
        <div className="relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 pb-24">
            <header className="p-4 border-b border-slate-200 dark:border-slate-800 sticky top-0 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md z-10">
                <h1 className="text-2xl font-black">Notifications</h1>
                <p className="text-sm text-slate-500 font-medium">Restez informé de votre activité</p>
            </header>

            <main className="flex-1 px-4 py-6">
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
                        <span className="material-symbols-outlined text-6xl mb-4">notifications_off</span>
                        <p className="font-bold">Aucune notification</p>
                        <p className="text-sm">Vous êtes à jour !</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {notifications.map(n => (
                            <div
                                key={n.id}
                                className={`p-4 rounded-xl border transition-all ${n.is_read ? 'bg-slate-50 dark:bg-slate-900/20 border-slate-200 dark:border-slate-800 opacity-70' : 'bg-white dark:bg-slate-800 border-primary/20 shadow-sm shadow-primary/5'}`}
                                onClick={() => markAsRead(n.id)}
                            >
                                <div className="flex items-start gap-4">
                                    <div className={`size-10 rounded-full flex items-center justify-center shrink-0 ${n.type === 'confirmation' ? 'bg-emerald-500/10 text-emerald-500' :
                                            n.type === 'reminder' ? 'bg-orange-500/10 text-orange-500' :
                                                'bg-primary/10 text-primary'
                                        }`}>
                                        <span className="material-symbols-outlined">
                                            {n.type === 'confirmation' ? 'verified' :
                                                n.type === 'reminder' ? 'alarm' :
                                                    'info'}
                                        </span>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className="font-bold text-sm">{n.title}</h3>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); deleteNotification(n.id); }}
                                                className="text-slate-400 hover:text-red-500"
                                            >
                                                <span className="material-symbols-outlined text-sm">close</span>
                                            </button>
                                        </div>
                                        <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">{n.message}</p>
                                        <span className="text-[10px] text-slate-400 font-medium block mt-2">
                                            {new Date(n.created_at).toLocaleDateString('fr-FR', {
                                                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                                            })}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

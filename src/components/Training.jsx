import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

const getWeekDates = () => {
    const now = new Date();
    const day = now.getDay(); // 0 (Sun) to 6 (Sat)
    const diffToMonday = day === 0 ? -6 : 1 - day;

    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);

    return Array.from({ length: 6 }, (_, i) => {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        return {
            label: d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', ''),
            full: d.toLocaleDateString('fr-FR', { weekday: 'long' }).charAt(0).toUpperCase() + d.toLocaleDateString('fr-FR', { weekday: 'long' }).slice(1),
            num: d.getDate()
        };
    });
};

export default function Training({ member, showToast }) {
    const [programs, setPrograms] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [exercises, setExercises] = useState([]);
    const [weekDates, setWeekDates] = useState([]);
    const [selectedDay, setSelectedDay] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const dates = getWeekDates();
        setWeekDates(dates);

        const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long' });
        const normalizedToday = today.charAt(0).toUpperCase() + today.slice(1);

        if (dates.some(d => d.full === normalizedToday)) {
            setSelectedDay(normalizedToday);
        } else {
            setSelectedDay('Lundi');
        }

        fetchData();
    }, [member]);

    const fetchData = async () => {
        try {
            const [
                { data: progData },
                { data: sessData },
                { data: exData }
            ] = await Promise.all([
                supabase.from('programs').select('*'),
                supabase.from('sessions').select('*'),
                supabase.from('exercises').select('*')
            ]);

            const all = progData || [];
            const mine = member?.id
                ? all.filter(p => p.assigned_to && Array.isArray(p.assigned_to) && p.assigned_to.includes(member.id))
                : [];

            setPrograms(mine);
            setSessions(sessData || []);
            setExercises(exData || []);
        } catch (e) {
            console.error('Erreur chargement entraînement:', e);
        }
        setLoading(false);
    };

    const getSessionById = (sessionId) => sessions.find(s => s.id === sessionId);
    const getExerciseById = (exerciseId) => exercises.find(e => e.id === exerciseId);

    // Get current session for the selected day
    const getActiveSession = () => {
        for (const p of programs) {
            const entry = (p.schedule || []).find(s => s.day === selectedDay);
            if (entry) {
                return { program: p, session: getSessionById(entry.sessionId) };
            }
        }
        return null;
    };

    const active = getActiveSession();

    return (
        <div className="flex-1 flex flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 min-h-0 overflow-hidden pb-16">
            {/* Header */}
            <header className="flex items-center justify-between px-4 pt-6 pb-2 sticky top-0 bg-background-light dark:bg-background-dark z-20 border-b border-transparent">
                <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-900 dark:text-slate-100">arrow_back_ios</span>
                    <h1 className="text-xl font-bold tracking-tight font-display">Séance LE 231</h1>
                </div>
                <button className="bg-primary/10 text-primary p-2 rounded-lg hover:bg-primary/20 transition-colors">
                    <span className="material-symbols-outlined">calendar_today</span>
                </button>
            </header>

            {/* Horizontal Day Selector */}
            <div className="flex gap-3 px-4 py-4 overflow-x-auto no-scrollbar shrink-0">
                {weekDates.map((d, idx) => {
                    const isActive = selectedDay === d.full;

                    return (
                        <button
                            key={d.label}
                            onClick={() => setSelectedDay(d.full)}
                            className={`flex flex-col items-center justify-center min-w-[56px] h-20 rounded-xl transition-all ${isActive
                                    ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-105 z-10'
                                    : 'bg-slate-200 dark:bg-slate-800/50 hover:bg-slate-300 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400'
                                }`}
                        >
                            <p className={`text-[10px] uppercase font-bold ${isActive ? 'opacity-80' : 'opacity-60'}`}>{d.label}</p>
                            <p className="text-lg font-bold">{d.num}</p>
                            {isActive && <div className="w-1 h-1 bg-white rounded-full mt-1"></div>}
                        </button>
                    );
                })}
            </div>

            {/* Main Content Area */}
            <main className="flex-1 px-4 pb-16 overflow-y-auto no-scrollbar">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 opacity-50">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4"></div>
                        <p className="font-medium">Chargement de votre séance...</p>
                    </div>
                ) : !active ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center px-8">
                        <div className="size-20 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-6">
                            <span className="material-symbols-outlined text-4xl">bedtime</span>
                        </div>
                        <h3 className="text-xl font-bold mb-2">Repos aujourd'hui !</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Aucune séance n'est prévue pour ce {selectedDay.toLowerCase()}. Profitez-en pour bien récupérer.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Featured WOD Card */}
                        <div className="relative overflow-hidden rounded-xl bg-slate-900 mb-8 p-5 shadow-2xl">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl -mr-10 -mt-10"></div>
                            <div className="relative z-10">
                                <p className="text-primary text-xs font-bold tracking-widest uppercase mb-1">Programme du jour</p>
                                <h2 className="text-2xl font-bold text-white mb-4">{active.session.name}</h2>
                                <div className="flex items-center gap-3 mb-6">
                                    <div
                                        className="size-10 rounded-full bg-cover bg-center border border-white/10"
                                        style={{ backgroundImage: "url('https://i.pravatar.cc/100?img=12')" }}
                                    ></div>
                                    <div>
                                        <p className="text-white text-sm font-semibold">Marc Lefebvre</p>
                                        <p className="text-slate-400 text-xs">Coach Expert Performance</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => showToast('Séance démarrée ! Bon courage 💪', 'success')}
                                        className="flex-1 bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors active:scale-95"
                                    >
                                        <span className="material-symbols-outlined text-lg">play_arrow</span>
                                        Démarrer
                                    </button>
                                    <button className="bg-slate-800 text-white p-3 rounded-lg hover:bg-slate-700 transition-colors">
                                        <span className="material-symbols-outlined text-lg">share</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Exercise List Header */}
                        <div className="flex items-center justify-between mb-4 px-1">
                            <h3 className="text-lg font-bold">Exercices ({active.session.exercises?.length || 0})</h3>
                            <button className="text-sm text-primary font-bold hover:underline">Voir démo</button>
                        </div>

                        {/* Exercise Cards */}
                        <div className="space-y-4">
                            {(active.session.exercises || []).map((ex, i) => {
                                const details = getExerciseById(ex.exerciseId);
                                return (
                                    <div key={i} className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-xl p-4 flex gap-4 hover:border-primary/30 transition-colors group">
                                        <div className="size-20 rounded-lg bg-slate-200 dark:bg-slate-700 overflow-hidden flex-shrink-0">
                                            <img
                                                className="w-full h-full object-cover transition-transform group-hover:scale-110"
                                                src={`https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=200&h=200&fit=crop&q=80&exercise=${i}`}
                                                alt={details?.name}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-bold text-base mb-2">{details?.name || 'Exercice'}</h4>
                                            <div className="flex flex-wrap gap-x-4 gap-y-1">
                                                <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                                    <span className="material-symbols-outlined text-sm">rebase_edit</span>
                                                    <span className="text-[11px] font-bold">{ex.sets} Séries</span>
                                                </div>
                                                <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                                    <span className="material-symbols-outlined text-sm">repeat</span>
                                                    <span className="text-[11px] font-bold">{ex.reps} Reps</span>
                                                </div>
                                                <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                                    <span className="material-symbols-outlined text-sm">timer</span>
                                                    <span className="text-[11px] font-bold">{ex.rest}s Repos</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="material-symbols-outlined text-slate-300 dark:text-slate-600">drag_indicator</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="py-10 text-center">
                            <button
                                onClick={() => showToast('Séance validée ! Félicitations 🏁', 'success')}
                                className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-8 py-3 rounded-full text-slate-900 dark:text-white font-bold hover:bg-primary hover:text-white transition-all border border-slate-200 dark:border-slate-700"
                            >
                                <span className="material-symbols-outlined">verified</span>
                                Valider ma séance
                            </button>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}


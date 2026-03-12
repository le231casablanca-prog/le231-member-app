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
        <div className="flex-1 flex flex-col bg-transparent text-white min-h-0 overflow-hidden pb-16">
            {/* Header */}
            <header className="flex items-center justify-between px-6 pt-8 pb-4 sticky top-0 bg-[#0a0e1a]/80 backdrop-blur-xl z-20 border-b border-white/5">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-black tracking-tighter uppercase">SÉANCE ÉLITE</h1>
                </div>
                <div className="flex size-10 items-center justify-center rounded-xl bg-white/5 border border-white/10">
                    <span className="material-symbols-outlined text-[20px] text-[#00ff88]">fitness_center</span>
                </div>
            </header>

            {/* Horizontal Day Selector */}
            <div className="flex gap-4 px-6 py-6 overflow-x-auto no-scrollbar shrink-0">
                {weekDates.map((d, idx) => {
                    const isActive = selectedDay === d.full;

                    return (
                        <button
                            key={d.label}
                            onClick={() => setSelectedDay(d.full)}
                            className={`flex flex-col items-center justify-center min-w-[64px] h-20 rounded-2xl transition-all duration-300 border ${isActive
                                ? 'bg-[#00ff88] text-black border-transparent shadow-[0_10px_25px_rgba(0,255,136,0.3)] scale-105 z-10'
                                : 'bg-white/5 border-white/5 text-[#8b8fa3] hover:bg-white/10'
                                }`}
                        >
                            <p className={`text-[10px] uppercase font-black tracking-widest mb-1 ${isActive ? 'opacity-70' : 'opacity-50'}`}>{d.label}</p>
                            <p className="text-xl font-black">{d.num}</p>
                        </button>
                    );
                })}
            </div>

            {/* Main Content Area */}
            <main className="flex-1 px-6 pb-20 overflow-y-auto no-scrollbar space-y-6">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 opacity-50">
                        <div className="loading-spinner mb-4"></div>
                        <p className="font-black uppercase tracking-widest text-xs">Immersion...</p>
                    </div>
                ) : !active ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center px-8 bg-white/5 rounded-[32px] border border-white/5">
                        <div className="size-20 rounded-[24px] bg-white/5 flex items-center justify-center text-[#8b8fa3] mb-6 border border-white/5">
                            <span className="material-symbols-outlined text-4xl">airline_seat_recline_extra</span>
                        </div>
                        <h3 className="text-xl font-black mb-2 uppercase tracking-tight">Repos aujourd'hui</h3>
                        <p className="text-sm text-[#8b8fa3] font-medium leading-relaxed">
                            Aucune séance n'est prévue pour ce {selectedDay.toLowerCase()}. Profitez-en pour bien récupérer.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Featured WOD Card */}
                        <div className="relative overflow-hidden rounded-[32px] bg-[#00ff88] p-6 shadow-[0_20px_40px_rgba(0,255,136,0.15)] group transition-all duration-500">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-white/20 blur-[80px] -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-700"></div>
                            <div className="relative z-10">
                                <p className="text-black text-[10px] font-black tracking-widest uppercase mb-1 opacity-60">Session du Jour</p>
                                <h2 className="text-3xl font-black text-black mb-4 tracking-tighter uppercase leading-tight">{active.session.name}</h2>
                                <div className="flex items-center gap-3 mb-8 bg-black/5 p-3 rounded-2xl border border-black/5">
                                    <div
                                        className="size-10 rounded-full bg-cover bg-center border-2 border-black/10"
                                        style={{ backgroundImage: "url('https://i.pravatar.cc/100?img=12')" }}
                                    ></div>
                                    <div>
                                        <p className="text-black text-sm font-black uppercase tracking-tight">Marc Lefebvre</p>
                                        <p className="text-black/60 text-[10px] font-bold uppercase tracking-wider italic">Expert Performance</p>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => showToast('Session Élite démarrée ! 💪', 'success')}
                                        className="flex-1 bg-black text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl uppercase text-xs tracking-widest hover:bg-black/90"
                                    >
                                        <span className="material-symbols-outlined text-lg">bolt</span>
                                        Démarrer
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Exercise List Header */}
                        <div className="flex items-center justify-between mb-4 px-2">
                            <h3 className="text-white text-lg font-black tracking-tighter uppercase flex items-center gap-3">
                                <div className="w-1 h-5 bg-[#00ff88] rounded-full"></div>
                                EXERCICES ({active.session.exercises?.length || 0})
                            </h3>
                        </div>

                        {/* Exercise Cards */}
                        <div className="space-y-4">
                            {(active.session.exercises || []).map((ex, i) => {
                                const details = getExerciseById(ex.exerciseId);
                                return (
                                    <div key={i} className="bg-white/5 border border-white/5 rounded-[28px] p-5 flex gap-5 hover:border-[#00ff88]/30 transition-all duration-300 group">
                                        <div className="size-20 rounded-[20px] bg-white/5 overflow-hidden flex-shrink-0 border border-white/10 group-hover:border-[#00ff88]/30 transition-colors">
                                            <img
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 grayscale group-hover:grayscale-0 opacity-60 group-hover:opacity-100"
                                                src={`https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=200&h=200&fit=crop&q=80&exercise=${i}`}
                                                alt={details?.name}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-black text-white text-[15px] mb-3 uppercase tracking-tight leading-tight group-hover:text-[#00ff88] transition-colors">{details?.name || 'Exercice Élite'}</h4>
                                            <div className="flex flex-wrap gap-2">
                                                <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                                                    <span className="material-symbols-outlined text-[14px] text-[#00ff88]">rebase_edit</span>
                                                    <span className="text-[10px] font-black text-white">{ex.sets} SERIES</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                                                    <span className="material-symbols-outlined text-[14px] text-[#00d2ff]">repeat</span>
                                                    <span className="text-[10px] font-black text-white">{ex.reps} REPS</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="py-12 text-center">
                            <button
                                onClick={() => showToast('Performance validée ! 🏁', 'success')}
                                className="inline-flex items-center gap-3 bg-white/5 hover:bg-[#00ff88] px-10 py-5 rounded-[24px] text-[#8b8fa3] hover:text-black font-black uppercase text-xs tracking-[0.2em] transition-all duration-300 border border-white/10 hover:border-transparent active:scale-95 group"
                            >
                                <span className="material-symbols-outlined font-black group-hover:animate-bounce">verified</span>
                                Valider la séance
                            </button>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}


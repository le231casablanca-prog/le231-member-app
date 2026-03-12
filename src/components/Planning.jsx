import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import ConfirmationModal from './ConfirmationModal';

const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export default function Planning({ member, showToast }) {
    const [classes, setClasses] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [selectedClassForBooking, setSelectedClassForBooking] = useState(null);
    const [selectedDay, setSelectedDay] = useState(() => {
        return DAYS[new Date().getDay()];
    });
    const [planningType, setPlanningType] = useState('small_group'); // small_group or personal_training
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchClasses();
    }, []);

    useEffect(() => {
        if (member?.id) fetchBookings();
    }, [member]);

    const fetchClasses = async () => {
        try {
            const { data, error } = await supabase.from('classes').select('*').order('time', { ascending: true });
            if (error) {
                console.error('Erreur chargement cours:', error);
                setClasses([]);
            } else {
                setClasses(data || []);
            }
        } catch (e) {
            console.error('Erreur:', e);
            setClasses([]);
        }
        setLoading(false);
    };

    const fetchBookings = async () => {
        if (!member?.id) return;
        try {
            const { data, error } = await supabase.from('bookings').select('*').eq('member_id', member.id);
            if (error) {
                console.error('Erreur chargement réservations:', error);
                setBookings([]);
            } else {
                setBookings(data || []);
            }
        } catch (e) {
            console.error('Erreur:', e);
            setBookings([]);
        }
    };

    const isBooked = (classId) => bookings.some(b => b.class_id === classId);

    const handleBookClick = (cls) => {
        if (!member?.id) {
            showToast('Votre profil membre est introuvable.', 'error');
            return;
        }

        if (isBooked(cls.id)) {
            // Cancel booking instantly
            handleCancelBooking(cls);
        } else {
            // Show confirmation modal
            if ((cls.booked || 0) >= cls.capacity) {
                showToast('Ce cours est complet !', 'error');
                return;
            }
            setSelectedClassForBooking(cls);
        }
    };

    const handleCancelBooking = async (cls) => {
        const { error } = await supabase.from('bookings').delete()
            .eq('member_id', member.id).eq('class_id', cls.id);

        if (error) {
            showToast('Erreur lors de l\'annulation.', 'error');
        } else {
            setBookings(prev => prev.filter(b => b.class_id !== cls.id));
            await supabase.from('classes').update({ booked: Math.max(0, (cls.booked || 0) - 1) }).eq('id', cls.id);
            setClasses(prev => prev.map(c => c.id === cls.id ? { ...c, booked: Math.max(0, (c.booked || 0) - 1) } : c));
            showToast('Réservation annulée.', 'info');
        }
    };

    const confirmBook = async () => {
        const cls = selectedClassForBooking;
        if (!cls) return;

        const { error } = await supabase.from('bookings').insert([{
            member_id: member.id,
            class_id: cls.id,
            class_name: cls.name,
            day: cls.day,
            time: cls.time
        }]);

        if (error) {
            showToast('Erreur lors de la réservation.', 'error');
            console.error('Erreur booking:', error);
        } else {
            setBookings(prev => [...prev, { member_id: member.id, class_id: cls.id }]);
            await supabase.from('classes').update({ booked: (cls.booked || 0) + 1 }).eq('id', cls.id);

            // Notification de confirmation
            await supabase.from('notifications').insert([{
                member_id: member.id,
                title: 'Réservation Confirmée',
                message: `Votre séance de ${cls.name} le ${cls.day} à ${cls.time} est confirmée.`,
                type: 'confirmation'
            }]);

            setClasses(prev => prev.map(c => c.id === cls.id ? { ...c, booked: (c.booked || 0) + 1 } : c));
            showToast(`Réservation confirmée pour ${cls.name} !`, 'success');
        }
        setSelectedClassForBooking(null);
    };

    const filteredClasses = classes.filter(c => c.day === selectedDay && (c.type || 'small_group') === (planningType === 'personal_training' ? 'personal_training' : 'small_group'));

    return (
        <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#05070a] font-display text-white antialiased pt-4">

            <header className="flex items-center px-6 pb-6 border-white/5 justify-between">
                <div>
                    <h1 className="text-3xl font-black tracking-tighter text-white">PLANNING</h1>
                    <p className="text-[10px] text-[#94a3b8] font-black uppercase tracking-[0.2em]">Réservez votre Élite Session</p>
                </div>
                <div className="flex size-12 shrink-0 items-center overflow-hidden rounded-full border-2 border-[#10b981] shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                    <img className="h-full w-full object-cover" alt="Avatar" src={`https://i.pravatar.cc/80?img=${member?.avatar || 11}`} />
                </div>
            </header>

            <main className="flex-1 flex flex-col w-full pb-24 px-6 overflow-y-auto">
                <section className="mb-6">
                    <div className="flex bg-white/5 backdrop-blur-xl rounded-[20px] p-1.5 border border-white/10 shadow-2xl">
                        <button
                            className={`flex-1 py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all duration-300 ${planningType === 'small_group'
                                ? 'bg-[#10b981] text-black shadow-[0_4px_15px_rgba(16,185,129,0.3)]'
                                : 'text-[#475569] hover:text-white'}`}
                            onClick={() => setPlanningType('small_group')}
                        >
                            Small Group
                        </button>
                        <button
                            className={`flex-1 py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all duration-300 ${planningType === 'personal_training'
                                ? 'bg-[#6366f1] text-white shadow-[0_4px_15px_rgba(99,102,241,0.3)]'
                                : 'text-[#475569] hover:text-white'}`}
                            onClick={() => setPlanningType('personal_training')}
                        >
                            Coaching Solo
                        </button>
                    </div>
                </section>

                <section className="mb-8">
                    <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2">
                        {DAYS.map((day) => {
                            const isToday = day === DAYS[new Date().getDay()];
                            const isSelected = selectedDay === day;
                            const activeColor = planningType === 'small_group' ? '#10b981' : '#6366f1';

                            return (
                                <button
                                    key={day}
                                    onClick={() => setSelectedDay(day)}
                                    className={`flex flex-col items-center justify-center min-w-[70px] h-[90px] rounded-[22px] transition-all duration-300 border ${isSelected
                                        ? `bg-white/10 border-[${activeColor}]/50 shadow-[0_10px_20px_rgba(0,0,0,0.4)]`
                                        : 'bg-white/5 border-white/5 opacity-40 hover:opacity-100 hover:bg-white/10'
                                        }`}
                                >
                                    <span className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isSelected ? `text-[${activeColor}]` : 'text-[#94a3b8]'}`}>{day.substring(0, 3)}</span>
                                    <span className={`text-xl font-black ${isSelected ? 'text-white' : 'text-[#475569]'}`}>{day === selectedDay ? day.substring(0, 3).toUpperCase() : day.substring(0, 3)}</span>
                                    {isToday && !isSelected && <div className="size-1.5 bg-[#f59e0b] rounded-full mt-1"></div>}
                                    {isSelected && <div className={`w-6 h-1 rounded-full mt-2`} style={{ backgroundColor: activeColor }}></div>}
                                </button>
                            );
                        })}
                    </div>
                </section>

                <section>
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-white text-xl font-black tracking-tighter uppercase flex items-center gap-3">
                            <div className={`w-1.5 h-6 rounded-full ${planningType === 'small_group' ? 'bg-[#10b981]' : 'bg-[#6366f1]'}`}></div>
                            DISPONIBILITÉS
                        </h3>
                        <span className={`text-[#94a3b8] text-[10px] font-bold uppercase tracking-widest`}>{filteredClasses.length} SESSIONS</span>
                    </div>

                    <div className="space-y-5">
                        {loading ? (
                            <div className="text-center py-12 text-[#475569] font-black uppercase tracking-widest opacity-50">Immersion...</div>
                        ) : filteredClasses.length === 0 ? (
                            <div className="text-center py-16 bg-white/5 rounded-[32px] border border-dashed border-white/10">
                                <span className="material-symbols-outlined text-4xl text-[#475569] mb-3">calendar_today</span>
                                <p className="text-[#475569] text-xs font-bold uppercase tracking-widest">Aucune session pour {selectedDay}</p>
                            </div>
                        ) : (
                            filteredClasses.map(cls => {
                                const booked = isBooked(cls.id);
                                const isFull = (cls.booked || 0) >= cls.capacity;
                                const spotsLeft = cls.capacity - (cls.booked || 0);
                                const activeColorClass = planningType === 'small_group' ? '#10b981' : '#6366f1';

                                return (
                                    <div key={cls.id} className={`group relative overflow-hidden bg-white/5 backdrop-blur-[24px] rounded-[32px] p-5 border transition-all duration-500 flex items-center gap-5 ${booked ? `border-[${activeColorClass}]/40 shadow-[0_0_30px_rgba(0,0,0,0.2)]` : 'border-white/5 hover:border-white/20'}`}>
                                        <div className="flex-shrink-0">
                                            <div className={`size-16 rounded-[24px] overflow-hidden border-2 p-0.5 ${booked ? `border-[${activeColorClass}]` : 'border-white/10'}`}>
                                                <img
                                                    src={`https://i.pravatar.cc/150?u=${cls.coach}`}
                                                    className="w-full h-full object-cover rounded-[20px]"
                                                    alt={cls.coach}
                                                />
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start mb-1">
                                                <div>
                                                    <h4 className="text-white font-black text-lg tracking-tight uppercase leading-none mb-1">{cls.name}</h4>
                                                    <p className={`text-[10px] font-black uppercase tracking-widest`} style={{ color: activeColorClass }}>Coach {cls.coach}</p>
                                                </div>
                                                {booked && (
                                                    <div className="bg-[#10b981]/10 px-3 py-1 rounded-full border border-[#10b981]/20">
                                                        <span className="text-[9px] font-black text-[#10b981] uppercase tracking-[0.1em]">CONFIRMÉ</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-4 mt-3">
                                                <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                                                    <span className="material-symbols-outlined text-[16px] text-[#94a3b8]">schedule</span>
                                                    <span className="text-[11px] font-black text-white">{cls.time}</span>
                                                </div>
                                                {!booked && (
                                                    <div className="flex items-center gap-2">
                                                        <span className="material-symbols-outlined text-[16px] text-[#475569]">groups</span>
                                                        <span className={`text-[11px] font-extrabold ${spotsLeft <= 2 ? 'text-[#ef4444]' : 'text-[#475569]'}`}>
                                                            {isFull ? 'COMPLET' : `${spotsLeft} PLACES`}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleBookClick(cls)}
                                            disabled={isFull && !booked}
                                            className={`size-14 rounded-[22px] flex items-center justify-center transition-all duration-300 active:scale-90 ${booked
                                                ? 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white'
                                                : isFull
                                                    ? 'bg-white/5 text-[#475569] border border-white/5 cursor-not-allowed'
                                                    : `bg-white/10 text-white border border-white/10 hover:bg-[${activeColorClass}] hover:text-black hover:border-transparent hover:shadow-[0_10px_20px_rgba(0,0,0,0.3)]`
                                                }`}
                                        >
                                            <span className="material-symbols-outlined font-black">
                                                {booked ? 'close' : isFull ? 'block' : 'arrow_forward_ios'}
                                            </span>
                                        </button>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </section>
            </main>

            <ConfirmationModal
                isOpen={!!selectedClassForBooking}
                onClose={() => setSelectedClassForBooking(null)}
                onConfirm={confirmBook}
                cls={selectedClassForBooking}
                member={member}
            />

            <style jsx="true">{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
}

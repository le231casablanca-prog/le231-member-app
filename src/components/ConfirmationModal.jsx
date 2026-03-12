import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function ConfirmationModal({ isOpen, onClose, onConfirm, cls, member }) {
    const [coachInfo, setCoachInfo] = useState(null);
    const [conceptInfo, setConceptInfo] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && cls) {
            fetchDetails();
        }
    }, [isOpen, cls]);

    const fetchDetails = async () => {
        setLoading(true);
        try {
            if (cls.coach_id) {
                const { data: coachData } = await supabase.from('coaches').select('*').eq('id', cls.coach_id).single();
                setCoachInfo(coachData);
            }
            if (cls.concept_id) {
                const { data: conceptData } = await supabase.from('course_concepts').select('*').eq('id', cls.concept_id).single();
                setConceptInfo(conceptData);
            }
        } catch (error) {
            console.error('Error fetching details:', error);
        }
        setLoading(false);
    };

    if (!isOpen || !cls) return null;

    const accentColor = (cls.type || 'small_group') === 'personal_training' ? 'orange-500' : 'primary';

    return (
        <div className="fixed inset-0 z-[100] flex flex-col bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 overflow-y-auto">
            {/* Header */}
            <header className="flex items-center p-4 sticky top-0 z-50 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md justify-between border-b border-slate-200 dark:border-slate-800">
                <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
                    <span className="material-symbols-outlined text-xl">close</span>
                </button>
                <h2 className="text-lg font-bold">Confirmation</h2>
                <div className="w-10"></div>
            </header>

            <div className="flex-1 px-6 py-6 overflow-y-auto pb-32">
                {/* Coach Profile */}
                <div className={`flex items-center gap-5 p-5 rounded-2xl bg-slate-100 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 mb-6`}>
                    <div className="relative">
                        <div className={`size-16 rounded-xl border-2 border-${accentColor} bg-slate-300 dark:bg-slate-700 flex items-center justify-center font-black text-2xl text-slate-500 shadow-lg overflow-hidden`}>
                            {coachInfo?.avatar_url ? <img src={coachInfo.avatar_url} className="w-full h-full object-cover" /> : (cls.coach?.charAt(0) || '?')}
                        </div>
                        <div className={`absolute -bottom-2 -right-2 bg-${accentColor === 'primary' ? 'primary' : 'orange-500'} text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shadow`}>Pro</div>
                    </div>
                    <div className="flex flex-col">
                        <p className="text-slate-900 dark:text-slate-100 text-xl font-bold">Coach {coachInfo?.name || cls.coach}</p>
                        <p className={`text-${accentColor === 'primary' ? 'primary' : 'orange-500'} text-sm font-medium`}>{coachInfo?.specialties || `Expert ${cls.name}`}</p>
                        <div className="flex items-center gap-1 mt-1 text-slate-500 dark:text-slate-400">
                            <span className="material-symbols-outlined text-sm text-yellow-500 fill-1">star</span>
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">5.0</span>
                        </div>
                    </div>
                </div>

                {/* Session Details Section */}
                <h3 className="text-slate-900 dark:text-slate-100 text-sm font-bold uppercase tracking-widest mb-4 opacity-70">Détails de la Session</h3>

                <div className="space-y-3 mb-8">
                    <div className="flex items-center gap-4 bg-slate-100 dark:bg-slate-800/20 p-4 rounded-xl border border-slate-200 dark:border-slate-800/60">
                        <div className={`flex items-center justify-center rounded-lg bg-${accentColor}/10 text-${accentColor === 'primary' ? 'primary' : 'orange-500'} shrink-0 size-12`}>
                            <span className="material-symbols-outlined">calendar_today</span>
                        </div>
                        <div className="flex flex-col flex-1">
                            <p className="text-slate-900 dark:text-slate-100 text-sm font-semibold">Date & Heure</p>
                            <p className="text-slate-500 dark:text-slate-400 text-xs">Durée: {conceptInfo?.duration || 60} minutes</p>
                        </div>
                        <div className="text-right">
                            <p className="text-slate-900 dark:text-slate-100 text-sm font-medium">{cls.day}</p>
                            <p className={`text-${accentColor === 'primary' ? 'primary' : 'orange-500'} text-sm font-bold`}>{cls.time}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 bg-slate-100 dark:bg-slate-800/20 p-4 rounded-xl border border-slate-200 dark:border-slate-800/60">
                        <div className={`flex items-center justify-center rounded-lg bg-${accentColor}/10 text-${accentColor === 'primary' ? 'primary' : 'orange-500'} shrink-0 size-12`}>
                            <span className="material-symbols-outlined">fitness_center</span>
                        </div>
                        <div className="flex flex-col flex-1">
                            <p className="text-slate-900 dark:text-slate-100 text-sm font-semibold">Format</p>
                            <p className="text-slate-500 dark:text-slate-400 text-xs">Au club LE 231</p>
                        </div>
                        <div className="shrink-0">
                            <span className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-full">
                                {(cls.type || 'small_group') === 'personal_training' ? 'Solo' : 'Groupe'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Program Summary */}
                <h3 className="text-slate-900 dark:text-slate-100 text-sm font-bold uppercase tracking-widest mb-4 opacity-70">Résumé du Concept</h3>
                <div className={`bg-${accentColor}/5 border border-${accentColor}/20 p-5 rounded-2xl mb-6`}>
                    <div className="flex items-start gap-4">
                        <div className={`size-10 rounded-full bg-${accentColor === 'primary' ? 'primary' : 'orange-500'} flex items-center justify-center text-white shrink-0 shadow-lg shadow-primary/20`}>
                            <span className="material-symbols-outlined text-xl">bolt</span>
                        </div>
                        <div>
                            <p className="text-slate-900 dark:text-slate-100 font-bold">{conceptInfo?.name || cls.name}</p>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 leading-relaxed">
                                {conceptInfo?.description || "Préparez-vous à une session intense. Assurez-vous d'arriver 10 minutes en avance avec une bouteille d'eau et une serviette."}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3 text-emerald-500 bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20">
                    <span className="material-symbols-outlined text-sm">verified</span>
                    <span className="text-xs font-medium">L'annulation est gratuite jusqu'à 2h avant.</span>
                </div>
            </div>

            {/* Bottom Actions */}
            <div className="fixed bottom-0 left-0 right-0 p-6 bg-background-light dark:bg-background-dark border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mx-auto max-w-md mb-6">
                    <div className="flex flex-col">
                        <p className="text-slate-500 dark:text-slate-400 text-sm">Tarif</p>
                        <p className="text-slate-900 dark:text-slate-100 text-2xl font-black">Inclus</p>
                    </div>
                    <div className="flex -space-x-2">
                        <div className={`px-3 py-1.5 rounded-full border border-${accentColor}/30 bg-${accentColor}/10 flex items-center justify-center text-${accentColor === 'primary' ? 'primary' : 'orange-500'} font-bold text-xs`}>
                            Abonnement {member?.plan || 'Standard'}
                        </div>
                    </div>
                </div>

                <button
                    onClick={onConfirm}
                    className={`w-full max-w-md mx-auto bg-${accentColor === 'primary' ? 'primary' : 'orange-500'} hover:opacity-90 text-white py-4 rounded-2xl font-bold text-lg transition-all active:scale-[0.98] shadow-xl shadow-primary/20 flex items-center justify-center gap-2`}
                >
                    Confirmer la Réservation
                    <span className="material-symbols-outlined font-bold">arrow_forward</span>
                </button>
            </div>
        </div>
    );
}


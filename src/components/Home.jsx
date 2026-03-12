import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function Home({ member, showToast }) {
    const [nextClass, setNextClass] = useState(null);

    useEffect(() => {
        fetchNextClass();
    }, []);

    const fetchNextClass = async () => {
        try {
            const now = new Date();
            const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
            const today = dayNames[now.getDay()];

            const { data } = await supabase
                .from('classes')
                .select('*')
                .eq('day', today)
                .order('time', { ascending: true })
                .limit(1);

            if (data && data.length > 0) setNextClass(data[0]);
        } catch (e) {
            console.error('Erreur chargement prochain cours:', e);
        }
    };

    const displayName = member?.name ? member.name.split(' ')[0] : 'Membre';
    const memberId = member?.id || 'UNKNOWN';

    return (
        <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#05070a] font-display text-slate-100 antialiased">
            {/* Header */}
            <header className="flex items-center bg-[#05070a]/40 backdrop-blur-[24px] p-4 sticky top-0 z-50 border-b border-white/5 justify-between">
                <div className="flex size-12 shrink-0 items-center overflow-hidden rounded-full border-2 border-[#10b981] shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                    <img className="h-full w-full object-cover" alt="Avatar" src={`https://i.pravatar.cc/80?img=${member?.avatar || 11}`} />
                </div>
                <div className="flex-1 ml-4">
                    <h2 className="text-white text-xl font-extrabold leading-tight tracking-tight">Salut, {displayName} 👋</h2>
                    <p className="text-[#94a3b8] text-xs font-semibold uppercase tracking-widest">Abonnement {member?.plan || 'Standard'}</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setActiveTab('notifications')}
                        className="flex size-11 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white hover:bg-[#10b981]/20 transition-all"
                    >
                        <span className="material-symbols-outlined">notifications</span>
                    </button>
                </div>
            </header>

            <main className="flex-1 pb-24">
                {/* Hero Section */}
                <section className="p-4">
                    <div className="relative min-h-[320px] w-full overflow-hidden rounded-[24px] bg-slate-900 flex flex-col justify-end shadow-2xl">
                        <div className="absolute inset-0">
                            <img className="h-full w-full object-cover opacity-40 mix-blend-overlay" alt="Luxury gym interior" src="https://lh3.googleusercontent.com/aida-public/AB6AXuADluxWMgKyH3fS3qbOVs9StdnuGxtb03HlLmx06meKOHSjKBU0u1ao4JL9sC600FhwRUjwS_YwwcMbAAdf_rPN9ux7btgSq-PWWmIL4c-a9I_UqkdEbRPQiFfUu9a2_SjA2VFNdq319uBt5sPtEcVcsVbYtFTDB5V7CjGQOZOe1CBx8CZetHfTXSCUKmLSCal0txGFP7_O61FfCJW7PsE5OhDjQarGQm9B3heYYiqPqVKMF1ZpI5j1xH8f9SE8B69opYvpj7fVjxlK" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#05070a] via-[#05070a]/60 to-transparent"></div>
                        </div>
                        <div className="relative p-8">
                            <h1 className="text-white text-5xl font-black leading-[0.9] tracking-tighter mb-3">TRANSFORME<br />TON CORPS</h1>
                            <p className="text-[#94a3b8] text-sm mb-6 max-w-[240px] font-medium leading-relaxed">Élevez votre entraînement avec nos programmes exclusifs MANAGYM PREMIÈRE.</p>
                            <button
                                onClick={() => setActiveTab('planning')}
                                className="flex w-full items-center justify-center rounded-2xl bg-[#10b981] px-8 py-4.5 text-black text-base font-black shadow-[0_8px_30px_rgba(16,185,129,0.3)] hover:brightness-110 active:scale-95 transition-all"
                            >
                                RÉSERVER MAINTENANT
                            </button>
                        </div>
                    </div>
                </section>

                {/* Upcoming Session Highlight */}
                {nextClass && (
                    <section className="px-4 py-2">
                        <h3 className="text-white text-lg font-black tracking-tight mb-4 flex items-center gap-2">
                            <div className="w-1.5 h-6 bg-[#10b981] rounded-full"></div>
                            PROCHAIN COURS
                        </h3>
                        <div className="bg-white/5 backdrop-blur-[24px] border border-white/5 rounded-[24px] p-5 flex items-center justify-between group active:scale-[0.98] transition-all">
                            <div className="flex items-center gap-5">
                                <div className="flex flex-col items-center justify-center bg-gradient-to-br from-[#10b981] to-[#6366f1] rounded-2xl px-4 py-2 text-black shadow-lg shadow-[#10b981]/20">
                                    <span className="text-[10px] font-black uppercase tracking-tighter">{nextClass.time.split(':')[0]}h</span>
                                    <span className="text-2xl font-black">{nextClass.time.split(':')[1] || '00'}</span>
                                </div>
                                <div>
                                    <h4 className="font-extrabold text-white text-lg">{nextClass.name}</h4>
                                    <p className="text-xs text-[#94a3b8] font-bold">Coach {nextClass.coach} • <span className="text-[#10b981]">{nextClass.booked || 0} inscrits</span></p>
                                </div>
                            </div>
                            <span className="material-symbols-outlined text-[#94a3b8] group-hover:text-white transition-colors">arrow_forward_ios</span>
                        </div>
                    </section>
                )}

                {/* Quick Links */}
                <section className="p-4 grid grid-cols-2 gap-4">
                    <button className="flex flex-col items-start gap-4 p-6 rounded-[24px] bg-white/5 border border-white/5 shadow-xl hover:border-[#10b981]/30 transition-all group overflow-hidden relative">
                        <div className="absolute -top-4 -right-4 size-24 bg-[#10b981]/5 blur-2xl"></div>
                        <div className="size-14 rounded-2xl bg-[#10b981]/10 flex items-center justify-center text-[#10b981] group-hover:bg-[#10b981] group-hover:text-black transition-all">
                            <span className="material-symbols-outlined text-2xl">person</span>
                        </div>
                        <div className="text-left">
                            <p className="font-extrabold text-white text-base">Coaching Pro</p>
                            <p className="text-[10px] text-[#94a3b8] font-bold uppercase tracking-widest">Suivi 1-on-1</p>
                        </div>
                    </button>
                    <button className="flex flex-col items-start gap-4 p-6 rounded-[24px] bg-white/5 border border-white/5 shadow-xl hover:border-[#6366f1]/30 transition-all group overflow-hidden relative">
                        <div className="absolute -top-4 -right-4 size-24 bg-[#6366f1]/5 blur-2xl"></div>
                        <div className="size-14 rounded-2xl bg-[#6366f1]/10 flex items-center justify-center text-[#6366f1] group-hover:bg-[#6366f1] group-hover:text-black transition-all">
                            <span className="material-symbols-outlined text-2xl">qr_code</span>
                        </div>
                        <div className="text-left">
                            <p className="font-extrabold text-white text-base">Pass Accès</p>
                            <p className="text-[10px] text-[#94a3b8] font-bold uppercase tracking-widest">Entrée Club</p>
                        </div>
                    </button>
                </section>

                {/* Meet Our Coaches */}
                <section className="py-6">
                    <div className="flex items-center justify-between px-6 mb-5">
                        <h3 className="text-white text-xl font-black tracking-tighter">ÉLITE COACHS</h3>
                        <button className="text-[#10b981] text-xs font-black uppercase tracking-widest">Exploration</button>
                    </div>
                    <div className="flex gap-4 overflow-x-auto px-6 hide-scrollbar">
                        {[
                            { name: 'Marcus Chen', role: 'Cross-Training', rating: '4.9', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBx3bTCUxNJITk_eF9kE4-MHb8Lgb1_kIF7f16PqpGIkcHoT9PmL-y38ew9qPXX92Gh81vSoc0Il5WK8MnXR250dcdxCTFUgkDh-6eNB41FyLeOSHmgn_PkcH4y8qMLXAPSyFZPy0dNPpzwzXJnAxgr3cWG3LSCcuzj7PGmrJqQUTyUZMa5vnz1jEJ7nj_w1aWJP7wiXPcY22ia5B-pwCRfnL5jsHj5kp5X06MCBvvHwj09txLpNI31QOzIUzLJ7vTwX-iTf0C2_oSx' },
                            { name: 'Elena Rodriguez', role: 'Yoga & Mobilité', rating: '5.0', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDr4qwGNQCCn4sdOkRHS-ElfXbKCWQ7hyhmnT2CEcSBL_-prAxN70siFA-03zZxvQVFb5-oPc9yMR4O8-Vo7NKbcvixiQ9uQLozSQm2yUxnlk_3AuIn3QNtiheGGqcML6ex-1NhCa7y8pufkbKhYalw6uXfw3vErcYj56h82_wBfEgDWcMt0-Za4NyiSL4IC6oqj7_JE-9NdPRg2IdkRtIQJmDYz_iYeG3HnJWjSYhgnr890icQ738w7135x-SXP6WpiHaRC7r-dHBb' },
                            { name: 'James Wilson', role: 'HIIT Trainer', rating: '4.8', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCCzonfwQu0fOyH9SDktgSpAoM9yhLFvU-OTFtVlnOiRm1e8BLA7z8x4O5G_UYkwk2uc8e3iXxVL-JNC3sCI5a6Qhc_UrpM6X7W2tlRtHx5gS-vxaIiNSucIZQ9sXTjudd7gjm4gDunCoe_jbMethydCX1cQTKso_Aexk_Fhz5TON6iN4fDneX4uPl99rWkknsSZdabJv8q37KE2vz94dlx14tyfsC35G9RR_BhJdgnldW81bTMUCJIes3ybpqtuSUaYjHZNchFelTB' }
                        ].map((coach, idx) => (
                            <div className="flex flex-col shrink-0 w-48 gap-3" key={idx}>
                                <div className="aspect-[3/4] rounded-[24px] overflow-hidden relative group shadow-2xl">
                                    <img className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" alt={`Coach ${coach.name}`} src={coach.img} />
                                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-xl rounded-xl p-1.5 px-3 flex items-center gap-1.5 border border-white/10">
                                        <span className="material-symbols-outlined text-[14px] text-[#f59e0b] fill-1">star</span>
                                        <span className="text-[11px] font-black text-white">{coach.rating}</span>
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                </div>
                                <div className="px-1">
                                    <p className="font-black text-white text-lg leading-tight uppercase tracking-tighter">{coach.name}</p>
                                    <p className="text-[10px] text-[#10b981] font-bold uppercase tracking-[0.2em] mt-1">{coach.role}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}

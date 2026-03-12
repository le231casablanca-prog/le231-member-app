import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function Login({ showToast, toast }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [isRegister, setIsRegister] = useState(false);
    const [name, setName] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!email || !password) {
            setError('Veuillez remplir tous les champs.');
            return;
        }

        setLoading(true);

        if (isRegister) {
            if (!name) {
                setError('Veuillez entrer votre nom.');
                setLoading(false);
                return;
            }

            // 1. Create auth account
            const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
                email,
                password,
                options: { data: { name } }
            });

            if (signUpError) {
                if (signUpError.message.includes('rate limit')) {
                    setError('La limite d\'envois d\'emails Supabase a été atteinte. Veuillez réessayer dans une heure.');
                } else if (signUpError.message.includes('Email address is invalid')) {
                    setError('Format d\'email invalide.');
                } else {
                    setError(signUpError.message);
                }
                setLoading(false);
                return;
            }

            // 2. If auto-confirmed, user is logged in automatically via onAuthStateChange
            // If email confirmation is required, show a message
            if (signUpData?.user?.identities?.length === 0) {
                setError('Un compte avec cet email existe déjà.');
                setLoading(false);
                return;
            }

            if (signUpData?.session) {
                // Auto-confirmed — user is now logged in
                showToast('Compte créé et connecté !', 'success');
            } else {
                // Email confirmation required
                showToast('Compte créé ! Vérifiez votre email pour confirmer.', 'success');
            }
            setLoading(false);

        } else {
            // Login
            const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
            if (authError) {
                setLoading(false);
                if (authError.message.includes('Invalid login credentials')) {
                    setError('Email ou mot de passe incorrect.');
                } else if (authError.message.includes('Email not confirmed')) {
                    setError('Vérifiez votre boîte mail pour confirmer votre compte.');
                } else if (authError.message.includes('rate limit')) {
                    setError('Trop de tentatives. Veuillez réessayer plus tard.');
                } else {
                    setError('Erreur : ' + authError.message);
                }
            }
            // If success, onAuthStateChange handles the rest
        }
    };

    return (
        <div className="login-screen">
            <div className="login-bg-shape s1"></div>
            <div className="login-bg-shape s2"></div>

            <div className="login-card">
                <div className="login-logo">
                    <div className="logo-icon">
                        <span className="material-symbols-outlined text-4xl">fitness_center</span>
                    </div>
                    <h1 className="font-display">LE 231</h1>
                    <p className="login-subtitle">Espace Membre</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form" noValidate>
                    {isRegister && (
                        <div className="input-group">
                            <span className="material-symbols-outlined">person</span>
                            <input
                                type="text"
                                placeholder="Votre nom complet"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                    )}

                    <div className="input-group">
                        <span className="material-symbols-outlined">mail</span>
                        <input
                            type="email"
                            placeholder="votre@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                        />
                    </div>

                    <div className="input-group">
                        <span className="material-symbols-outlined">lock</span>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button type="button" className="toggle-pass" onClick={() => setShowPassword(!showPassword)}>
                            <span className="material-symbols-outlined">
                                {showPassword ? 'visibility_off' : 'visibility'}
                            </span>
                        </button>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 text-red-500 p-3 rounded-lg flex items-center gap-2 text-sm font-medium mt-2 border border-red-500/20">
                            <span className="material-symbols-outlined">report</span>
                            {error}
                        </div>
                    )}

                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? (
                            <><span className="spinner"></span> {isRegister ? 'Création...' : 'Connexion...'}</>
                        ) : (
                            <>
                                <span className="material-symbols-outlined">
                                    {isRegister ? 'person_add' : 'login'}
                                </span>
                                {isRegister ? 'Créer mon compte' : 'Se connecter'}
                            </>
                        )}
                    </button>
                </form>

                <button className="switch-mode" onClick={() => { setIsRegister(!isRegister); setError(''); }}>
                    {isRegister ? 'Déjà inscrit ? Se connecter' : 'Pas encore inscrit ? Créer un compte'}
                </button>
            </div>
        </div>
    );
}

import { useState, useEffect } from 'react';
import { supabase } from './lib/supabaseClient';
import Login from './components/Login';
import Home from './components/Home';
import Planning from './components/Planning';
import Training from './components/Training';
import Profile from './components/Profile';
import Notifications from './components/Notifications';
import BottomNav from './components/BottomNav';
import Toast from './components/Toast';

export default function App() {
    const [user, setUser] = useState(null);
    const [memberData, setMemberData] = useState(null);
    const [activeTab, setActiveTab] = useState('home');
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    const showToast = (message, type = 'info') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
                setUser(session.user);
                fetchOrCreateMember(session.user);
            }
            setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
                setUser(session.user);
                fetchOrCreateMember(session.user);
            } else {
                setUser(null);
                setMemberData(null);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    // Fetch the member from the members table. If they don't exist, create them automatically.
    const fetchOrCreateMember = async (authUser) => {
        const email = authUser.email;
        const name = authUser.user_metadata?.name || email.split('@')[0];

        // 1. Try to fetch existing member
        const { data: existing } = await supabase
            .from('members')
            .select('*')
            .eq('email', email)
            .single();

        if (existing) {
            setMemberData(existing);
            return;
        }

        // 2. Member doesn't exist yet — create one
        const newMember = {
            name,
            email,
            plan: 'Standard',
            status: 'actif',
            joined: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }),
            avatar: Math.floor(Math.random() * 70) + 1,
        };

        const { data: created, error } = await supabase
            .from('members')
            .insert([newMember])
            .select()
            .single();

        if (error) {
            console.error('Erreur création membre:', error);
            // Fallback: use local data so the app still works
            setMemberData({ ...newMember, id: 0 });
        } else {
            setMemberData(created);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        setUser(null);
        setMemberData(null);
        setActiveTab('home');
    };

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="loading-spinner"></div>
                <p>Chargement...</p>
            </div>
        );
    }

    if (!user) {
        return <Login showToast={showToast} toast={toast} />;
    }

    const pages = {
        home: <Home member={memberData} showToast={showToast} setActiveTab={setActiveTab} />,
        planning: <Planning member={memberData} showToast={showToast} />,
        training: <Training member={memberData} showToast={showToast} />,
        notifications: <Notifications member={memberData} />,
        profile: <Profile member={memberData} onLogout={handleLogout} showToast={showToast} />,
    };

    return (
        <div className="app-shell">
            <div className="page-content">
                {pages[activeTab] || pages.home}
            </div>
            <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
            {toast && <Toast message={toast.message} type={toast.type} />}
        </div>
    );
}

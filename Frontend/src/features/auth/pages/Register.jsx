import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import TextType from '../components/TextType';
import { useSelector, useDispatch } from 'react-redux';
import { useAuth } from '../hook/useAuth';
import { Navigate } from 'react-router';

export const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [theme, setTheme] = useState('light');
    const [isRegistered, setIsRegistered] = useState(false);
    const [localError, setLocalError] = useState(null);

    const user = useSelector(state => state.auth.user);
    const loading = useSelector(state => state.auth.loading);
    const authError = useSelector(state => state.auth.error);

    const { handleRegister } = useAuth();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    // Load saved theme on mount and apply it
    useEffect(() => {
        // Clear any previous auth errors when the register page loads
        dispatch({ type: 'auth/setError', payload: null });

        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            setTheme('dark');
            document.documentElement.classList.add('dark');
        } else {
            setTheme('light');
            document.documentElement.classList.remove('dark');
        }
    }, [dispatch]);

    if (!loading && user) {
        return <Navigate to="/" replace />;
    }

    const handleThemeChange = (selectedTheme) => {
        if (selectedTheme === 'dark') {
            setTheme('dark');
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            setTheme('light');
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    };

    const toggleTheme = () => {
        handleThemeChange(theme === 'light' ? 'dark' : 'light');
    };

    const submitForm = async (event) => {
        event.preventDefault();
        setLocalError(null);

        // Client-side validation
        const passwordRegex = /^(?=.*[A-Z]).{8,}$/;
        if (!passwordRegex.test(password)) {
            setLocalError("Password must be at least 8 characters long and contain at least one uppercase letter.");
            return;
        }

        const payload = {
            username,
            email,
            password,
        };

        try {
            await handleRegister(payload);
            setIsRegistered(true);
        } catch (error) {
            console.error('Registration failed:', error);
        }
    };

    return (
        <div className="bg-surface font-body text-on-surface selection:bg-primary-container selection:text-on-primary-container min-h-screen flex flex-col">
            <nav className="bg-background flex justify-between items-center px-8 py-6 w-full max-w-none fixed top-0 left-0 z-50">
                <div className="flex items-center gap-2">
                    <span className="text-2xl font-black text-on-background tracking-tighter uppercase font-headline">CosmicX AI</span>
                </div>
                <div className="flex items-center gap-6">
                    <button type="button" className="material-symbols-outlined text-on-background opacity-60 hover:bg-primary-container transition-colors duration-200 p-2 rounded-full">settings</button>
                    <button
                        type="button"
                        className="material-symbols-outlined text-on-background opacity-60 hover:bg-primary-container transition-colors duration-200 p-2 rounded-full"
                        onClick={toggleTheme}
                    >
                        contrast
                    </button>
                </div>
            </nav>

            <main className="flex-grow flex items-center justify-center pt-24 pb-12 px-6 blueprint-grid relative">
                <div className="w-full max-w-xl bg-surface-container-lowest ink-line rounded-lg overflow-hidden relative shadow-sm">
                    <div className="block md:absolute top-0 right-0 md:p-6 p-2 flex flex-col items-end gap-2">
                        <span className="font-label text-[10px] uppercase tracking-widest font-bold text-outline">Appearance</span>
                        <div className="flex gap-1 bg-surface-container p-1 rounded-lg border-2 border-on-background">
                            <button
                                type="button"
                                className={`px-3 py-1 text-[10px] font-label font-bold rounded uppercase transition-all ${theme === 'light'
                                    ? 'bg-primary text-on-primary'
                                    : 'text-on-surface opacity-60 hover:text-primary'
                                    }`}
                                onClick={() => handleThemeChange('light')}
                            >
                                Violet Light
                            </button>
                            <button
                                type="button"
                                className={`px-3 py-1 text-[10px] font-label font-bold rounded uppercase transition-all ${theme === 'dark'
                                    ? 'bg-primary text-on-primary'
                                    : 'text-on-surface opacity-60 hover:text-primary'
                                    }`}
                                onClick={() => handleThemeChange('dark')}
                            >
                                Deep Indigo
                            </button>
                        </div>
                    </div>

                    <div className="px-8 pt-12 pb-6">
                        <div className="flex items-center gap-4 mb-2">
                            <span className="material-symbols-outlined text-primary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>shield_person</span>
                            <span className="font-label text-xs font-bold text-primary tracking-[0.2em] uppercase">Security Protocol 09-X</span>
                        </div>
                        <h1 className="text-5xl md:text-6xl md:pt-5 font-black tracking-tighter uppercase leading-none mb-4">
                            REGISTER TO THE
                            <span className="text-primary">
                                <TextType
                                    text={["COSMICX"]}
                                    typingSpeed={75}
                                    pauseDuration={1500}
                                    showCursor
                                    cursorCharacter="█"
                                    texts={["COSMICX"]}
                                    deletingSpeed={50}
                                    variableSpeedEnabled={false}
                                    variableSpeedMin={60}
                                    variableSpeedMax={120}
                                    cursorBlinkDuration={0.5}
                                />
                            </span>
                        </h1>
                        <p className="text-on-surface-variant max-w-md leading-relaxed">Access the next generation of neural synthesis. Register your credentials to initialize the CosmicX environment.</p>
                    </div>

                    {(authError || localError) && (
                        <div className="mx-8 mb-6 p-4 bg-error-container text-on-error-container border-l-4 border-error font-label text-xs uppercase tracking-widest animate-shake">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-sm">warning</span>
                                ERROR: {localError || authError}
                            </div>
                        </div>
                    )}

                    {isRegistered ? (
                        <div className="px-8 pb-12 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
                            <div className="mb-8 flex justify-center">
                                <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center text-primary text-4xl animate-pulse">
                                    <span className="material-symbols-outlined text-4xl">mail</span>
                                </div>
                            </div>
                            <h2 className="text-3xl font-black uppercase tracking-tighter mb-4">Verification Sent</h2>
                            <p className="text-on-surface-variant leading-relaxed mb-8">
                                We've transmitted a specialized verification link to <span className="text-primary font-bold">{email}</span>. 
                                Please authorize your account via that link to initialize your session.
                            </p>
                            <div className="space-y-4">
                                <Link to="/login" className="block w-full bg-primary text-on-primary py-4 font-headline font-black uppercase tracking-widest hover:opacity-90 transition-all">
                                    Return to Login
                                </Link>
                                <button 
                                    onClick={() => setIsRegistered(false)} 
                                    className="text-xs font-label font-bold uppercase text-outline hover:text-on-background transition-colors"
                                >
                                    I entered the wrong email
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form className="px-8 pb-12 space-y-8" onSubmit={submitForm}>
                            <div className="space-y-2">
                            <div className="flex justify-between items-end">
                                <label className="font-label text-xs font-bold uppercase tracking-widest text-on-background">Username</label>
                                <span className="font-label text-[10px] text-outline">REF_ID: AUTO</span>
                            </div>
                            <div className="relative group">
                                <input
                                    className="w-full bg-surface py-4 px-4 border-2 border-outline focus:border-primary focus:ring-0 outline-none transition-all font-body text-on-surface placeholder:opacity-40"
                                    placeholder="Enter your unique handle"
                                    type="text"
                                    name="username"
                                    autoComplete="username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20">
                                    <span className="material-symbols-outlined">fingerprint</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-end">
                                <label className="font-label text-xs font-bold uppercase tracking-widest text-on-background">Email Address</label>
                                <span className="font-label text-[10px] text-outline">COMMS_LINK</span>
                            </div>
                            <div className="relative group">
                                <input
                                    className="w-full bg-surface py-4 px-4 border-2 border-outline focus:border-primary focus:ring-0 outline-none transition-all font-body text-on-surface placeholder:opacity-40"
                                    placeholder="name@domain.ai"
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20">
                                    <span className="material-symbols-outlined">alternate_email</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-end">
                                <label className="font-label text-xs font-bold uppercase tracking-widest text-on-background">Security Key</label>
                                <span className="font-label text-[10px] text-outline">ENCRYPTION: AES-256</span>
                            </div>
                            <div className="relative group">
                                <input
                                    className="w-full bg-surface py-4 px-4 border-2 border-outline focus:border-primary focus:ring-0 outline-none transition-all font-body text-on-surface placeholder:opacity-40"
                                    placeholder="••••••••••••"
                                    type="password"
                                    name="password"
                                    autoComplete="new-password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20">
                                    <span className="material-symbols-outlined">key</span>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full bg-primary text-on-primary py-6 rounded-none font-black text-xl tracking-widest uppercase ink-line purple-glow transition-all flex items-center justify-center gap-3 ${loading ? 'opacity-50 cursor-not-allowed' : 'active:scale-[0.98] hover:brightness-110'}`}
                            >
                                {loading ? (
                                    <>
                                        Initializing...
                                        <span className="material-symbols-outlined animate-spin">sync</span>
                                    </>
                                ) : (
                                    <>
                                        Create Account
                                        <span className="material-symbols-outlined">arrow_forward</span>
                                    </>
                                )}
                            </button>
                            <div className="mt-6 flex justify-between items-center">
                                <div className="h-[2px] bg-outline-variant flex-grow mr-4"></div>
                                <p className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Already authorized? <Link to="/login" className="text-primary hover:underline">Sign In</Link></p>
                                <div className="h-[2px] bg-outline-variant flex-grow ml-4"></div>
                            </div>
                        </div>
                    </form>
                )}

                    <div className="bg-surface-container border-t-2 border-on-background px-8 py-4 flex justify-between items-center overflow-hidden">
                        <div className="flex gap-4">
                            <div className="flex flex-col">
                                <span className="font-label text-[9px] text-outline leading-none">STATUS</span>
                                <span className="font-label text-[11px] font-bold text-primary leading-none">READY</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="font-label text-[9px] text-outline leading-none">VERSION</span>
                                <span className="font-label text-[11px] font-bold text-on-surface leading-none">2.4.0_V</span>
                            </div>
                        </div>
                        <div className="h-2 w-32 bg-primary opacity-20 rounded-full relative overflow-hidden">
                            <div className="absolute top-0 left-0 h-full w-1/3 bg-primary"></div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="bg-background w-full border-t-2 border-on-background flex flex-col md:flex-row justify-between items-center px-12 py-8">
                <div className="font-label text-xs uppercase tracking-widest text-on-background opacity-60">
                    © 2026 COSMICX AI. ENGINEERED FOR PRECISION.
                </div>
                <div className="flex gap-8 mt-4 md:mt-0">
                    <a className="font-label text-xs uppercase tracking-widest text-on-background hover:text-primary transition-colors" href="#">Privacy</a>
                    <a className="font-label text-xs uppercase tracking-widest text-on-background hover:text-primary transition-colors" href="#">Terms</a>
                    <a className="font-label text-xs uppercase tracking-widest text-on-background hover:text-primary transition-colors" href="#">Support</a>
                </div>
            </footer>
        </div>
    );
};

export default Register;
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import TextType from '../components/TextType';
import { useSelector, useDispatch } from 'react-redux';
import { Navigate } from 'react-router';
import { useAuth } from '../hook/useAuth';
import { setError } from '../auth.slice';

export const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [theme, setTheme] = useState('light');
    const [resendStatus, setResendStatus] = useState(null); // 'idle' | 'loading' | 'success' | 'error'

    const user = useSelector(state => state.auth.user);
    const loading = useSelector(state => state.auth.loading);
    const authError = useSelector(state => state.auth.error);
    const isUnverified = useSelector(state => state.auth.isUnverified);

    const { handleLogin, handleResendVerification } = useAuth();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const submitForm = async (event) => {
        event.preventDefault();

        const payload = {
            email,
            password,
        };

        console.log("Submitting login form with payload:", payload);
        try {
            await handleLogin(payload);
            navigate('/'); // Now only navigates if handleLogin doesn't throw
        } catch (err) {
            console.error('Login failed:', err);
        }
    };

    const onResendClick = async () => {
        if (!email) return;
        try {
            setResendStatus('loading');
            await handleResendVerification({ email });
            setResendStatus('success');
        } catch (err) {
            setResendStatus('error');
        }
    };

    // Load saved theme on mount and apply it
    useEffect(() => {
        // Clear any previous auth errors when the login page loads
        dispatch(setError(null));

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

    return (
        <div className="bg-background font-body text-on-background min-h-screen flex flex-col blueprint-grid">
            <header className="w-full top-0 left-0 bg-background flex justify-between items-center px-8 py-6 max-w-none">
                <div className="font-['Epilogue'] tracking-tight text-2xl font-black text-on-background uppercase">
                    COSMICX AI
                </div>
                <div className="flex gap-4">
                    <button
                        type="button"
                        className="material-symbols-outlined text-primary"
                        onClick={() => handleThemeChange(theme === 'light' ? 'dark' : 'light')}
                    >
                        contrast
                    </button>
                </div>
            </header>

            <main className="flex-grow flex items-center justify-center px-4 py-12">
                <div className="relative w-full max-w-2xl bg-surface-container-lowest ink-line rounded-lg p-8 md:p-12 shadow-[8px_8px_0px_0px_var(--sys-on-background)]">
                    <div className="absolute -top-4 -left-4 bg-primary text-on-primary px-4 py-1 text-xs font-label tracking-widest uppercase ink-line">
                        AUTH_MODULE_V1.0
                    </div>

                    <div className="block md:absolute top-0 right-0 md:p-6 p-2 flex flex-col items-end gap-2">
                        <span className="text-[10px] font-label font-bold text-outline uppercase tracking-tighter">Appearance Mode</span>
                        <div className="flex bg-surface-container ink-line rounded-full p-1 gap-1">
                            <button
                                type="button"
                                className={`px-3 py-1 text-[10px] font-label font-bold rounded-full uppercase transition-all ${theme === 'light'
                                    ? 'bg-primary text-on-primary'
                                    : 'text-on-surface opacity-40 hover:opacity-100'
                                    }`}
                                onClick={() => handleThemeChange('light')}
                            >
                                VIOLET LIGHT
                            </button>
                            <button
                                type="button"
                                className={`px-3 py-1 text-[10px] font-label font-bold rounded-full uppercase transition-all ${theme === 'dark'
                                    ? 'bg-primary text-on-primary'
                                    : 'text-on-surface opacity-40 hover:opacity-100'
                                    }`}
                                onClick={() => handleThemeChange('dark')}
                            >
                                DEEP INDIGO
                            </button>
                        </div>
                    </div>

                    <div className="mt-8 mb-12">
                        <span className="text-primary font-label text-sm font-bold uppercase tracking-[0.3em] block mb-2">Access Portal</span>
                        <h1 className="text-4xl md:text-6xl font-black text-on-background leading-none tracking-tighter uppercase">
                            LOGIN TO THE<br />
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
                    </div>

                    {authError && (
                        <div className="mb-6 p-4 bg-error-container text-on-error-container border-l-4 border-error font-label text-xs uppercase tracking-widest animate-shake">
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-sm">warning</span>
                                    ERROR: {authError}
                                </div>
                                {isUnverified && (
                                    <button
                                        type="button"
                                        onClick={onResendClick}
                                        disabled={resendStatus === 'loading'}
                                        className="self-start text-[10px] bg-error text-on-error px-3 py-1 font-bold hover:opacity-90 transition-all flex items-center gap-2"
                                    >
                                        <span className="material-symbols-outlined text-xs">forward_to_inbox</span>
                                        {resendStatus === 'loading' ? 'TRANSMITTING...' : 'RESEND VERIFICATION LINK'}
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {resendStatus === 'success' && (
                        <div className="mb-6 p-4 bg-primary-container text-on-primary-container border-l-4 border-primary font-label text-xs uppercase tracking-widest animate-in fade-in">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-sm">check_circle</span>
                                SUCCESS: Verification link has been re-transmitted.
                            </div>
                        </div>
                    )}

                    <form className="space-y-8" onSubmit={submitForm}>
                        <div className="grid grid-cols-1 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-label font-bold text-on-background uppercase tracking-widest flex items-center gap-2">
                                    <span className="material-symbols-outlined text-sm">alternate_email</span>
                                    Email Address
                                </label>
                                <input
                                    className="w-full bg-surface-container-low ink-line px-4 py-4 focus:ring-2 focus:ring-primary focus:outline-none font-label text-sm tracking-wider placeholder:opacity-30"
                                    placeholder="ARCHITECT@COSMICX.AI"
                                    type="email"
                                    name="email"
                                    autoComplete="username"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-label font-bold text-on-background uppercase tracking-widest flex items-center gap-2">
                                    <span className="material-symbols-outlined text-sm">lock</span>
                                    Secure Key
                                </label>
                                <input
                                    className="w-full bg-surface-container-low ink-line px-4 py-4 focus:ring-2 focus:ring-primary focus:outline-none font-label text-sm tracking-wider placeholder:opacity-30"
                                    placeholder="••••••••••••"
                                    type="password"
                                    name="password"
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-4">
                            <div className="flex items-center gap-2">
                                <input
                                    className="w-5 h-5 border-2 border-on-background text-primary focus:ring-primary rounded-none"
                                    id="remember"
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                />
                                <label className="text-xs font-label font-bold uppercase cursor-pointer" htmlFor="remember">Persist Session</label>
                            </div>
                            <a className="text-xs font-label font-bold uppercase text-primary hover:underline underline-offset-4 decoration-2" href="#">Lost Credentials?</a>
                        </div>

                        <button type="submit" className="w-full bg-primary text-on-primary font-headline font-black py-6 rounded-none text-xl uppercase tracking-widest glow-button active:scale-[0.98] transition-all flex items-center justify-center gap-4">
                            Initialize Login
                            <span className="material-symbols-outlined">arrow_forward</span>
                        </button>
                    </form>

                    <div className="mt-12 pt-8 border-t-2 border-dashed border-outline-variant flex flex-col md:flex-row items-center justify-between gap-4">
                        <p className="text-[10px] font-label font-bold text-outline uppercase">Not part of the grid yet?</p>
                        <Link to="/register" className="px-6 py-2 ink-line font-label text-xs font-bold uppercase hover:bg-on-background hover:text-white transition-colors">
                            Request Access
                        </Link>
                    </div>

                    <div className="absolute -bottom-10 right-0 flex items-center gap-4 opacity-20 pointer-events-none select-none">
                        <span className="material-symbols-outlined text-8xl" style={{ fontVariationSettings: "'FILL' 0" }}>grid_view</span>
                    </div>
                </div>
            </main>

            <footer className="bg-background w-full border-t-2 border-on-background flex flex-col md:flex-row justify-between items-center px-12 py-8">
                <div className="font-['Space_Grotesk'] text-xs uppercase tracking-widest text-on-background">
                    © 2026 COSMICX AI. ENGINEERED FOR PRECISION.
                </div>
                <div className="flex gap-8 mt-4 md:mt-0">
                    <a className="font-['Space_Grotesk'] text-xs uppercase tracking-widest text-on-background hover:text-primary transition-colors" href="#">Privacy</a>
                    <a className="font-['Space_Grotesk'] text-xs uppercase tracking-widest text-on-background hover:text-primary transition-colors" href="#">Terms</a>
                    <a className="font-['Space_Grotesk'] text-xs uppercase tracking-widest text-on-background hover:text-primary transition-colors" href="#">Support</a>
                </div>
            </footer>
        </div>
    );
};

export default Login;
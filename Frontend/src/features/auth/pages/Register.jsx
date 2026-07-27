import { useState, useEffect } from "react";
import { Link, Navigate } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import TextType from "../components/TextType";
import { useAuth } from "../hook/useAuth";

export const Register = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  const user = useSelector((state) => state.auth.user);
  const loading = useSelector((state) => state.auth.loading);
  const authError = useSelector((state) => state.auth.error);

  const { handleRegister } = useAuth();
  const dispatch = useDispatch();

  const handleResend = async () => {
    setResendMessage("");
    setResendLoading(true);
    try {
      await handleRegister({ username, email, password });
      setResendMessage("A new verification link is on its way.");
    } catch (error) {
      console.error("Resend failed:", error);
    } finally {
      setResendLoading(false);
    }
  };

  useEffect(() => {
    dispatch({ type: "auth/setError", payload: null });
    document.documentElement.classList.add("dark");
    localStorage.setItem("theme", "dark");
  }, [dispatch]);

  if (!loading && user) return <Navigate to="/" replace />;

  const submitForm = async (event) => {
    event.preventDefault();
    setLocalError(null);

    const passwordRegex = /^(?=.*[A-Z]).{8,}$/;
    if (!passwordRegex.test(password)) {
      setLocalError(
        "Password must be at least 8 characters long and contain at least one uppercase letter.",
      );
      return;
    }

    try {
      await handleRegister({ username, email, password });
      setIsRegistered(true);
    } catch (error) {
      console.error("Registration failed:", error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col ops-visual text-on-background">
      <nav className="flex justify-between items-center px-6 md:px-8 py-6 w-full">
        <span className="text-4xl font-bebas text-on-background tracking-[0.05em] leading-none">
          COSMICX AI
        </span>
        <Link
          to="/login"
          className="ops-ghost px-5 py-3 text-xs font-semibold tracking-[0.18em]"
        >
          SIGN IN
        </Link>
      </nav>

      <main className="flex-grow flex items-center px-6 md:px-12 py-10">
        <div className="w-full max-w-3xl">
          <span className="ops-label block mb-4">SECURITY PROTOCOL 09-X</span>
          <h1 className="font-bebas text-[clamp(56px,9vw,116px)] leading-[0.95] tracking-[0.05em] mb-6">
            REGISTER TO THE <br />
            <TextType
              text={["COSMICX"]}
              texts={["COSMICX"]}
              typingSpeed={75}
              deletingSpeed={50}
              pauseDuration={1500}
              showCursor
              cursorCharacter="|"
              variableSpeedEnabled={false}
              variableSpeedMin={60}
              variableSpeedMax={120}
              cursorBlinkDuration={0.5}
            />
          </h1>
          <p className="ops-body max-w-2xl mb-8">
            Access the next generation of neural synthesis. Register your
            credentials to initialize the CosmicX environment.
          </p>

          {(authError || localError) && (
            <div
              className="mb-6 p-4 ops-body"
              style={{
                background: "rgba(240, 240, 250, 0.08)",
                borderLeft: "3px solid #f0f0fa",
                borderRadius: "4px",
              }}
            >
              ERROR: {localError || authError}
            </div>
          )}

          {isRegistered ? (
            <div className="max-w-xl">
              <div
                className="flex items-center justify-center w-16 h-16 mb-6"
                style={{
                  border: "1px solid rgba(240, 240, 250, 0.35)",
                  borderRadius: "50%",
                  background: "rgba(240, 240, 250, 0.08)",
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "30px" }}
                >
                  mark_email_read
                </span>
              </div>

              <span className="ops-label block mb-3">
                STEP 2 OF 2 / EMAIL AUTHORIZATION
              </span>
              <h2 className="font-bebas text-5xl tracking-[0.05em] mb-4">
                VERIFICATION SENT
              </h2>
              <p className="ops-body mb-6">
                We transmitted a secure activation link to the address below.
                Open it to initialize your session.
              </p>

              <div
                className="flex items-center gap-3 px-4 py-4 mb-6"
                style={{
                  background: "rgba(240, 240, 250, 0.08)",
                  border: "1px solid rgba(240, 240, 250, 0.24)",
                  borderRadius: "4px",
                }}
              >
                <span
                  className="material-symbols-outlined flex-shrink-0"
                  style={{ fontSize: "20px" }}
                >
                  mail
                </span>
                <span
                  className="text-sm font-semibold tracking-[0.05em] truncate"
                  style={{ color: "var(--sys-on-surface)" }}
                >
                  {email}
                </span>
              </div>

              <div className="space-y-3">
                <Link
                  to="/login"
                  className="ops-ghost w-full py-5 text-sm font-bold tracking-[0.22em] flex items-center justify-center"
                >
                  RETURN TO LOGIN
                </Link>

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendLoading}
                  className="ops-ghost w-full py-4 text-xs font-bold tracking-[0.2em] flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {resendLoading ? "SENDING..." : "RESEND VERIFICATION EMAIL"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsRegistered(false);
                    setResendMessage("");
                  }}
                  className="w-full text-center text-xs font-bold tracking-[0.18em] underline underline-offset-4 py-2"
                >
                  I ENTERED THE WRONG EMAIL
                </button>
              </div>

              {resendMessage && (
                <p
                  className="ops-label mt-4"
                  style={{ color: "var(--sys-on-surface)" }}
                >
                  {resendMessage}
                </p>
              )}

              <p
                className="ops-label mt-6"
                style={{ color: "rgba(240, 240, 250, 0.4)" }}
              >
                DIDN'T RECEIVE IT? CHECK YOUR SPAM/PROMOTIONS FOLDER — DELIVERY
                CAN TAKE A FEW MINUTES.
              </p>
            </div>
          ) : (
            <form className="space-y-6 max-w-xl" onSubmit={submitForm}>
              <label className="block space-y-2">
                <span className="ops-label">USERNAME / REF_ID: AUTO</span>
                <input
                  className="w-full bg-black/40 px-4 py-4 outline-none text-sm"
                  style={{
                    border: "1px solid rgba(240, 240, 250, 0.35)",
                    borderRadius: "4px",
                    color: "var(--sys-on-surface)",
                  }}
                  placeholder="ENTER YOUR UNIQUE HANDLE"
                  type="text"
                  name="username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </label>

              <label className="block space-y-2">
                <span className="ops-label">EMAIL ADDRESS / COMMS_LINK</span>
                <input
                  className="w-full bg-black/40 px-4 py-4 outline-none text-sm"
                  style={{
                    border: "1px solid rgba(240, 240, 250, 0.35)",
                    borderRadius: "4px",
                    color: "var(--sys-on-surface)",
                  }}
                  placeholder="NAME@DOMAIN.AI"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>

              <label className="block space-y-2">
                <span className="ops-label">
                  SECURITY KEY / ENCRYPTION: AES-256
                </span>
                <input
                  className="w-full bg-black/40 px-4 py-4 outline-none text-sm"
                  style={{
                    border: "1px solid rgba(240, 240, 250, 0.35)",
                    borderRadius: "4px",
                    color: "var(--sys-on-surface)",
                  }}
                  placeholder="............"
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </label>

              <button
                type="submit"
                disabled={loading}
                className="ops-ghost w-full py-5 text-sm font-bold tracking-[0.22em] flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? "INITIALIZING..." : "CREATE ACCOUNT"}
                <span className="material-symbols-outlined">
                  {loading ? "sync" : "arrow_forward"}
                </span>
              </button>

              <p className="ops-label">
                ALREADY AUTHORIZED?{" "}
                <Link
                  to="/login"
                  className="underline underline-offset-4 hover:text-white"
                >
                  SIGN IN
                </Link>
              </p>
            </form>
          )}
        </div>
      </main>

      <footer
        className="w-full flex flex-col md:flex-row justify-between items-center gap-4 px-6 md:px-12 py-6"
        style={{ borderTop: "1px solid rgba(240, 240, 250, 0.16)" }}
      >
        <div className="ops-label">
          2026 COSMICX AI / ENGINEERED FOR PRECISION
        </div>
        <div className="flex gap-8">
          <a className="ops-label hover:text-white transition-colors" href="#">
            PRIVACY
          </a>
          <a className="ops-label hover:text-white transition-colors" href="#">
            TERMS
          </a>
          <a className="ops-label hover:text-white transition-colors" href="#">
            SUPPORT
          </a>
        </div>
      </footer>
    </div>
  );
};

export default Register;

import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import request from "../api";

// SCREEN 1 (Login) and SCREEN 2 (Create Account)
function Auth({ onLogin }) {
    const [mode, setMode] = useState("login");

    const [role, setRole] = useState("Admin");
    const [name, setName] = useState("");
    const [email, setEmail] = useState(localStorage.getItem("rememberEmail") || "");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [remember, setRemember] = useState(true);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            // CREATE ACCOUNT
            if (mode === "signup") {
                if (!name.trim() || name.trim().length < 2) {
                    throw new Error("Full Name must be at least 2 letters");
                }
                if (password.length < 6) {
                    throw new Error("Password must be at least 6 characters");
                }
                if (password !== confirm) {
                    throw new Error("Passwords do not match");
                }
                const data = await request("/auth/signup", "POST", { name, email, password });
                onLogin(data);
                return;
            }

            // LOGIN
            const data = await request("/auth/login", "POST", { email, password, role });

            if (remember) {
                localStorage.setItem("rememberEmail", email);
            } else {
                localStorage.removeItem("rememberEmail");
            }

            onLogin(data);
        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    const socialLogin = (provider) => {
        alert(provider + " sign-in is not connected yet. Please use email and password.");
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            setLoading(true);
            const data = await request("/auth/google", "POST", {
                token: credentialResponse.credential,
            });
            onLogin(data);
        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    const tagColors = { box: "#fbbf24", wrench: "#60a5fa", shield: "#34d399", bolt: "#c084fc" };
    const isLogin = mode === "login";

    return (
        <div className="auth-page">
            {/* LEFT BRAND PANEL */}
            <section className="auth-brand">
                <img src="/auth-ring.svg" alt="" className="auth-ring-img" />
                <div className="auth-logo">
                    <img
                        src="/logo.svg"
                        alt="Parts-Ledger"
                        style={{ width: "56px", height: "56px", objectFit: "contain" }}
                    />
                </div>
                <h2>Parts-Ledger</h2>
                <small>AUTO SPARES POS &amp; INVENTORY</small>
                <div className="auth-art">
                    <img src="/auth-art.svg" alt="Parts-Ledger" className="auth-art-img" />
                </div>
                <div className="auth-tags">
                    {(isLogin
                        ? [
                              { label: "12k+ Parts", icon: "box" },
                              { label: "Job Tracking", icon: "wrench" },
                              { label: "Secure Access", icon: "shield" },
                              { label: "Fast & Reliable", icon: "bolt" },
                          ]
                        : [
                              { label: "Shop Setup", icon: "box" },
                              { label: "Live Analytics", icon: "bolt" },
                              { label: "Cloud Backup", icon: "shield" },
                              { label: "Instant POS Ready", icon: "wrench" },
                          ]
                    ).map((item) => (
                        <span key={item.label} className="auth-tag-item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={tagColors[item.icon] || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                {item.icon === "box" && (
                                    <>
                                        <path d="M21 8l-9-5-9 5 9 5 9-5z" />
                                        <path d="M3 8v8l9 5 9-5V8" />
                                    </>
                                )}
                                {item.icon === "wrench" && (
                                    <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.1 2.1-2.8-2.8 2.1-2.3z" />
                                )}
                                {item.icon === "shield" && (
                                    <path d="M12 3l7 3v6c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V6l7-3z" />
                                )}
                                {item.icon === "bolt" && (
                                    <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
                                )}
                            </svg>
                            {item.label}
                        </span>
                    ))}
                </div>
            </section>

            {/* RIGHT FORM */}
            <section className="auth-form-side">
                <form className="auth-card" onSubmit={handleSubmit}>
                    <h2>{isLogin ? "Welcome Back!" : "Create Account"}</h2>
                    <p className="muted">
                        {isLogin
                            ? "Login to manage your Auto Spare Parts inventory."
                            : "Join us to manage your auto spare parts & workshop easily."}
                    </p>

                    {isLogin && (
                        <label>
                            Login Role
                            <select value={role} onChange={(e) => setRole(e.target.value)}>
                                <option>Admin</option>
                                <option>Staff</option>
                                <option>Mechanic</option>
                            </select>
                        </label>
                    )}

                    {!isLogin && (
                        <label>
                            Full Name / Shop Owner
                            <input
                                type="text"
                                placeholder="Enter your full name"
                                value={name}
                                onChange={(e) => setName(e.target.value.replace(/[^A-Za-z\s]/g, ""))}
                                required
                            />
                        </label>
                    )}

                    <label>
                        {isLogin ? "Email or Username" : "Email Address"}
                        <input
                            type="email"
                            placeholder="Enter your email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </label>

                    <label>
                        Password
                        <div className="password-box">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder={isLogin ? "Enter password" : "Create a password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                className="link-btn"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </label>

                    {!isLogin && (
                        <label>
                            Confirm Password
                            <input
                                type="password"
                                placeholder="Re-enter your password"
                                value={confirm}
                                onChange={(e) => setConfirm(e.target.value)}
                                required
                            />
                        </label>
                    )}

                    {isLogin && (
                        <div className="row-between">
                            <label className="check">
                                <input
                                    type="checkbox"
                                    checked={remember}
                                    onChange={(e) => setRemember(e.target.checked)}
                                />
                                Remember Me
                            </label>
                            <button
                                type="button"
                                className="link-btn"
                                onClick={() => alert("Please contact your shop Admin to reset your password.")}
                            >
                                Forgot Password?
                            </button>
                        </div>
                    )}

                    <button type="submit" className="btn primary full" disabled={loading}>
                        {loading ? "Please wait..." : isLogin ? "Login" : "Create Account"}
                    </button>

                    <div className="divider">Or</div>

                    <div style={{ display: "flex", justifyContent: "center", marginBottom: "10px" }}>
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={() => alert("Google sign-in failed")}
                            width="100%"
                        />
                    </div>
                    <button type="button" className="btn outline full" onClick={() => socialLogin("Microsoft")}>
                        <b style={{ color: "#00a4ef" }}>▦</b>&nbsp; Continue with Microsoft
                    </button>

                    <p className="switch-line">
                        {isLogin ? "New to Parts-Ledger? " : "Already have an account? "}
                        <button
                            type="button"
                            className="link-btn"
                            onClick={() => setMode(isLogin ? "signup" : "login")}
                        >
                            {isLogin ? "Create account" : "Login"}
                        </button>
                    </p>
                </form>
            </section>
        </div>
    );
}

export default Auth;
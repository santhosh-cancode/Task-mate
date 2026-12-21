import React, { useState, useEffect, useCallback } from "react";
import {
  CheckSquare,
  Mail,
  Lock,
  User,
  ArrowRight,
  CalendarDays,
  BarChart3,
  ListChecks,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Eye,
  EyeOff
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ToastContainer from "./components/Toast";

import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Calendar from "./pages/Calendar";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

import { API_URL } from "./api";
import "./App.css";

function getPasswordStrength(value) {
  if (!value) return { score: 0, label: "", className: "" };
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  if (score <= 2) return { score: 33, label: "Weak", className: "weak" };
  if (score <= 3) return { score: 66, label: "Good", className: "good" };
  return { score: 100, label: "Strong", className: "strong" };
}

function App() {
  const [page, setPage] = useState("dashboard");
  const [globalSearch, setGlobalSearch] = useState("");
  const [toasts, setToasts] = useState([]);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("taskmate_theme") || "light"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("taskmate_theme", theme);
  }, [theme]);

  const [token, setToken] = useState(
    localStorage.getItem("taskmate_token")
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("taskmate_user"));
    } catch {
      return null;
    }
  });

  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const notify = useCallback((text, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message: text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleLogout = useCallback((reason) => {
    localStorage.removeItem("taskmate_token");
    localStorage.removeItem("taskmate_user");

    setToken(null);
    setUser(null);
    setPage("dashboard");
    setGlobalSearch("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setMessage(typeof reason === "string" ? reason : "");
  }, []);

  const handleGlobalSearch = (value) => {
    setGlobalSearch(value);
    if (value.trim() && page !== "tasks") {
      setPage("tasks");
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "/register" : "/login";

      const body = isRegister
        ? { name, email, password }
        : { email, password };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      if (isRegister) {
        setMessage("Registration successful! Please login.");
        setIsRegister(false);
        setPassword("");
        setShowPassword(false);
      } else {
        localStorage.setItem("taskmate_token", data.access_token);
        localStorage.setItem("taskmate_user", JSON.stringify(data.user));

        setToken(data.access_token);
        setUser(data.user);
        notify(`Signed in as ${data.user?.name || "User"}`, "success");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // LOGIN AND REGISTER SCREEN
  if (!token) {
    const isSuccessMessage =
      message && message.toLowerCase().includes("successful");
    const strength = isRegister ? getPasswordStrength(password) : null;

    return (
      <div className="auth-page">
        <aside className="auth-hero">
          <div className="auth-orb auth-orb-1" />
          <div className="auth-orb auth-orb-2" />

          <div className="auth-hero-brand">
            <div className="auth-hero-icon">
              <CheckSquare size={22} />
            </div>
            <span>TaskMate</span>
          </div>

          <div className="auth-hero-content">
            <div className="auth-hero-badge">
              <Sparkles size={13} />
              Smart Productivity Workspace
            </div>

            <h1>Organize your work with clarity and momentum.</h1>

            <p>
              Plan daily priorities, track every deadline, and visualize your
              progress in one calm, focused workspace.
            </p>

            <div className="auth-features">
              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <ListChecks size={17} />
                </div>
                <div>
                  <strong>Structured Task Management</strong>
                  <span>Prioritize, filter, sort, and export tasks effortlessly.</span>
                </div>
              </div>

              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <CalendarDays size={17} />
                </div>
                <div>
                  <strong>Interactive Deadline Calendar</strong>
                  <span>Click any date to review or quick-add scheduled tasks.</span>
                </div>
              </div>

              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <BarChart3 size={17} />
                </div>
                <div>
                  <strong>Live Productivity Analytics</strong>
                  <span>Track completion rates, overdue risk, and priority balance.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-hero-footer">
            TaskMate &bull; Focus on what matters most.
          </div>
        </aside>

        <section className="auth-form-panel">
          <div className="auth-card">
            <div className="auth-mobile-brand">
              <div className="auth-logo-badge">
                <CheckSquare size={21} />
              </div>
              <h1>TaskMate</h1>
            </div>

            <div className="auth-card-header">
              <h1 className="auth-logo">
                {isRegister ? "Create account" : "Welcome back"}
              </h1>

              <p className="auth-subtitle">
                {isRegister
                  ? "Create your account"
                  : "Welcome back! Please login"}
              </p>
            </div>

            <form onSubmit={handleAuth}>
              {isRegister && (
                <div className="auth-field">
                  <label className="auth-label">Full Name</label>
                  <div className="auth-input-wrap">
                    <span className="auth-input-icon">
                      <User size={17} />
                    </span>
                    <input
                      className="auth-input"
                      type="text"
                      placeholder="Full Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="auth-field">
                <label className="auth-label">Email Address</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">
                    <Mail size={17} />
                  </span>
                  <input
                    className="auth-input"
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label className="auth-label">Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">
                    <Lock size={17} />
                  </span>
                  <input
                    className="auth-input auth-input-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password (minimum 8 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {isRegister && password.length > 0 && (
                  <div className="password-strength">
                    <div className="password-strength-track">
                      <div
                        className={`password-strength-fill ${strength.className}`}
                        style={{ width: `${strength.score}%` }}
                      />
                    </div>
                    <span className={`password-strength-label ${strength.className}`}>
                      {strength.label}
                    </span>
                  </div>
                )}
              </div>

              {message && (
                <p
                  className={`auth-message ${
                    isSuccessMessage ? "success" : "error"
                  }`}
                >
                  {isSuccessMessage ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <AlertCircle size={16} />
                  )}
                  <span>{message}</span>
                </p>
              )}

              <button
                type="submit"
                className="auth-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="auth-spinner" />
                    Please wait...
                  </>
                ) : (
                  <>
                    {isRegister ? "Create Account" : "Login"}
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            <p className="auth-switch">
              {isRegister
                ? "Already have an account?"
                : "Don't have an account?"}

              <button
                type="button"
                className="auth-switch-button"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setMessage("");
                  setShowPassword(false);
                }}
              >
                {isRegister ? "Login" : "Register"}
              </button>
            </p>
          </div>
        </section>
      </div>
    );
  }

  // MAIN TASKMATE APPLICATION
  return (
    <div className="app-shell">
      <Sidebar page={page} setPage={setPage} />

      <Header
        page={page}
        searchQuery={globalSearch}
        onSearchChange={handleGlobalSearch}
      />

      {page === "dashboard" && (
        <Dashboard
          user={user}
          onNavigate={setPage}
          onUnauthorized={handleLogout}
        />
      )}
      {page === "tasks" && (
        <Tasks
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          notify={notify}
          onUnauthorized={handleLogout}
        />
      )}
      {page === "calendar" && (
        <Calendar
          notify={notify}
          onUnauthorized={handleLogout}
        />
      )}
      {page === "analytics" && (
        <Analytics onUnauthorized={handleLogout} />
      )}
      {page === "settings" && (
        <Settings
          user={user}
          theme={theme}
          setTheme={setTheme}
          onLogout={() => handleLogout()}
          notify={notify}
          onUnauthorized={handleLogout}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;

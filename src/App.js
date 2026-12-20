
import React, { useState, useEffect } from "react";
import {
  CheckSquare,
  Mail,
  Lock,
  User,
  LogOut,
  ArrowRight,
  CalendarDays,
  BarChart3,
  ListChecks,
  AlertCircle,
  CheckCircle2,
  Sparkles
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Calendar from "./pages/Calendar";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

import "./App.css";

const API_URL = "https://santhoshsakthivel.pythonanywhere.com";

function App() {
  const [page, setPage] = useState("dashboard");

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
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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
      } else {
        localStorage.setItem("taskmate_token", data.access_token);
        localStorage.setItem("taskmate_user", JSON.stringify(data.user));

        setToken(data.access_token);
        setUser(data.user);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("taskmate_token");
    localStorage.removeItem("taskmate_user");

    setToken(null);
    setUser(null);
    setPage("dashboard");
    setEmail("");
    setPassword("");
    setMessage("");
  };

  // LOGIN AND REGISTER SCREEN
  if (!token) {
    const isSuccessMessage =
      message && message.toLowerCase().includes("successful");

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
                  <span>Prioritize, filter, and complete tasks effortlessly.</span>
                </div>
              </div>

              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <CalendarDays size={17} />
                </div>
                <div>
                  <strong>Visual Deadline Calendar</strong>
                  <span>Stay ahead of upcoming due dates at a glance.</span>
                </div>
              </div>

              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <BarChart3 size={17} />
                </div>
                <div>
                  <strong>Live Productivity Analytics</strong>
                  <span>Track completion rates and priority balance.</span>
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
                    className="auth-input"
                    type="password"
                    placeholder="Password (minimum 8 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    required
                  />
                </div>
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

      <Header />

      <div className="user-bar">
        <span className="user-bar-info">
          <span className="user-bar-dot" />
          Welcome, <strong>{user?.name || "User"}</strong>
        </span>

        <button
          onClick={handleLogout}
          className="logout-button"
        >
          <LogOut size={14} />
          Logout
        </button>
      </div>

      {page === "dashboard" && <Dashboard />}
      {page === "tasks" && <Tasks />}
      {page === "calendar" && <Calendar />}
      {page === "analytics" && <Analytics />}
      {page === "settings" && (
        <Settings
          user={user}
          theme={theme}
          setTheme={setTheme}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default App;


import React, { useState } from "react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Calendar from "./pages/Calendar";
import Analytics from "./pages/Analytics";

import "./App.css";

const API_URL = "http://127.0.0.1:5000";

function App() {
  const [page, setPage] = useState("dashboard");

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
    return (
      <div style={styles.authPage}>
        <div style={styles.authCard}>
          <h1 style={styles.logo}>TaskMate</h1>

          <p style={styles.subtitle}>
            {isRegister
              ? "Create your account"
              : "Welcome back! Please login"}
          </p>

          <form onSubmit={handleAuth}>
            {isRegister && (
              <input
                style={styles.input}
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}

            <input
              style={styles.input}
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              style={styles.input}
              type="password"
              placeholder="Password (minimum 8 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            {message && (
              <p style={styles.message}>{message}</p>
            )}

            <button
              type="submit"
              style={styles.button}
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isRegister
                ? "Create Account"
                : "Login"}
            </button>
          </form>

          <p style={styles.switchText}>
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              style={styles.switchButton}
              onClick={() => {
                setIsRegister(!isRegister);
                setMessage("");
              }}
            >
              {isRegister ? "Login" : "Register"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // MAIN TASKMATE APPLICATION
  return (
    <div>
      <Sidebar page={page} setPage={setPage} />

      <Header />

      <div style={styles.userBar}>
        <span>
          Welcome, <strong>{user?.name || "User"}</strong>
        </span>

        <button
          onClick={handleLogout}
          style={styles.logoutButton}
        >
          Logout
        </button>
      </div>

      {page === "dashboard" && <Dashboard />}
      {page === "tasks" && <Tasks />}
      {page === "calendar" && <Calendar />}
      {page === "analytics" && <Analytics />}
    </div>
  );
}

const styles = {
  authPage: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f4f6fa",
    padding: "20px",
    fontFamily: "Arial, sans-serif"
  },

  authCard: {
    width: "100%",
    maxWidth: "400px",
    background: "#ffffff",
    padding: "35px",
    borderRadius: "14px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
    boxSizing: "border-box"
  },

  logo: {
    textAlign: "center",
    color: "#2563eb",
    marginBottom: "8px"
  },

  subtitle: {
    textAlign: "center",
    color: "#64748b",
    marginBottom: "28px"
  },

  input: {
    width: "100%",
    padding: "13px",
    marginBottom: "15px",
    border: "1px solid #dbe1ea",
    borderRadius: "7px",
    boxSizing: "border-box",
    fontSize: "14px"
  },

  button: {
    width: "100%",
    padding: "13px",
    background: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "7px",
    fontSize: "15px",
    fontWeight: "bold",
    cursor: "pointer"
  },

  message: {
    color: "#dc2626",
    fontSize: "13px",
    marginBottom: "15px"
  },

  switchText: {
    textAlign: "center",
    marginTop: "22px",
    fontSize: "14px",
    color: "#64748b"
  },

  switchButton: {
    border: "none",
    background: "none",
    color: "#2563eb",
    fontWeight: "bold",
    cursor: "pointer",
    marginLeft: "5px"
  },

  userBar: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: "15px",
    padding: "12px 25px"
  },

  logoutButton: {
    background: "#dc2626",
    color: "#ffffff",
    border: "none",
    padding: "9px 16px",
    borderRadius: "6px",
    cursor: "pointer"
  }
};

export default App;

import React, { useState } from "react";
import {
  User,
  Mail,
  Sun,
  Moon,
  Power,
  Palette,
  ShieldCheck,
  Download,
  Database
} from "lucide-react";

import { apiFetch, getLocalTodayString } from "../api";

function Settings({ user, theme, setTheme, onLogout, notify, onUnauthorized }) {
  const displayName = user?.name || "User";
  const initial = displayName.trim().charAt(0).toUpperCase() || "U";
  const isDark = theme === "dark";
  const [exporting, setExporting] = useState(false);

  const exportBackupJson = async () => {
    setExporting(true);
    try {
      const tasks = await apiFetch("/tasks", {}, onUnauthorized);
      const payload = {
        app: "TaskMate",
        exported_at: new Date().toISOString(),
        user: { name: displayName, email: user?.email || "" },
        tasks: Array.isArray(tasks) ? tasks : []
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json"
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `taskmate-backup-${getLocalTodayString()}.json`;
      link.click();
      URL.revokeObjectURL(url);

      if (notify) {
        notify(`Backed up ${payload.tasks.length} tasks as JSON.`, "success");
      }
    } catch (err) {
      if (err.status !== 401 && notify) {
        notify(err.message || "Unable to export backup.", "error");
      }
    } finally {
      setExporting(false);
    }
  };

  return (
    <main className="dashboard">
      <div className="welcome">
        <h2>Settings</h2>
        <p>Manage your account, appearance, data backup, and session.</p>
      </div>

      <div className="settings-grid">
        {/* Account / Name Card */}
        <section className="panel settings-card settings-card-full">
          <div className="settings-card-header">
            <span className="settings-section-icon">
              <User size={18} />
            </span>
            <div>
              <h3>Account</h3>
              <p className="panel-subtitle">Your signed-in TaskMate profile</p>
            </div>
          </div>

          <div className="settings-profile-row">
            <div className="settings-profile">
              <div className="settings-avatar">{initial}</div>

              <div className="settings-profile-info">
                <div className="settings-profile-name">{displayName}</div>
                {user?.email && (
                  <div className="settings-profile-email">
                    <Mail size={14} />
                    <span>{user.email}</span>
                  </div>
                )}
                <span className="settings-status-pill">
                  <span className="user-bar-dot" />
                  Active Session
                </span>
              </div>
            </div>

            <button
              type="button"
              className="toolbar-export-btn"
              onClick={exportBackupJson}
              disabled={exporting}
            >
              {exporting ? <Database size={15} /> : <Download size={15} />}
              {exporting ? "Exporting..." : "Backup JSON"}
            </button>
          </div>
        </section>

        {/* Appearance / Dark & Light Mode Card */}
        <section className="panel settings-card">
          <div className="settings-card-header">
            <span className="settings-section-icon settings-icon-indigo">
              <Palette size={18} />
            </span>
            <div>
              <h3>Appearance</h3>
              <p className="panel-subtitle">Choose your preferred color mode</p>
            </div>
          </div>

          <div className="theme-toggle-row">
            <div>
              <strong className="theme-toggle-title">
                {isDark ? "Dark Mode" : "Light Mode"}
              </strong>
              <span className="theme-toggle-desc">
                {isDark
                  ? "Sleek low-glare workspace for night focus"
                  : "Bright, crisp workspace for daytime clarity"}
              </span>
            </div>

            <button
              type="button"
              className={`theme-switch ${isDark ? "is-dark" : ""}`}
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              aria-pressed={isDark}
            >
              <span className="theme-switch-thumb">
                {isDark ? <Moon size={13} /> : <Sun size={13} />}
              </span>
            </button>
          </div>

          <div className="theme-options">
            <button
              type="button"
              className={`theme-option ${!isDark ? "active" : ""}`}
              onClick={() => setTheme("light")}
            >
              <div className="theme-preview theme-preview-light">
                <span />
                <span />
                <span />
              </div>
              <div className="theme-option-label">
                <Sun size={15} />
                <span>Light</span>
              </div>
            </button>

            <button
              type="button"
              className={`theme-option ${isDark ? "active" : ""}`}
              onClick={() => setTheme("dark")}
            >
              <div className="theme-preview theme-preview-dark">
                <span />
                <span />
                <span />
              </div>
              <div className="theme-option-label">
                <Moon size={15} />
                <span>Dark</span>
              </div>
            </button>
          </div>
        </section>

        {/* Logout / Power Button Card */}
        <section className="panel settings-card settings-power-card">
          <div className="settings-card-header">
            <span className="settings-section-icon settings-icon-danger">
              <ShieldCheck size={18} />
            </span>
            <div>
              <h3>Session</h3>
              <p className="panel-subtitle">Sign out of your account securely</p>
            </div>
          </div>

          <div className="power-section">
            <button
              type="button"
              className="power-logout-btn"
              onClick={onLogout}
              aria-label="Logout"
              title="Logout"
            >
              <span className="power-ring" />
              <Power size={30} strokeWidth={2.3} />
            </button>

            <div className="power-label">
              <strong>Power Off / Logout</strong>
              <span>End your session as {displayName}</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Settings;

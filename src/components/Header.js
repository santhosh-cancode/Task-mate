import React from "react";
import { Search } from "lucide-react";

function Header() {
  return (
    <header className="header">
      <div className="header-title-group">
        <h2>Dashboard</h2>
        <p>Manage your work and stay productive.</p>
      </div>

      <div className="header-actions">
        <div className="search-box">
          <Search size={17} />
          <input placeholder="Search tasks..." />
        </div>
      </div>
    </header>
  );
}

export default Header;

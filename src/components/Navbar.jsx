import React, { useState } from "react";

import {
  Search,
  Bell,
  User,
  ChevronDown,
  CalendarDays,
  X,
  Settings,
  LogOut,
  CircleUserRound,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";

function Navbar() {
  const [search, setSearch] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const pageTitles = {
    "/": "Dashboard Overview",
    "/upload": "Upload Data",
    "/analytics": "Business Analytics",
    "/sales": "Sales Analytics",
    "/customers": "Customer Analytics",
    "/products": "Product Analytics",
    "/forecast": "Revenue Forecasting",
    "/reports": "Business Reports",
    "/settings": "Application Settings",
    "/data-quality": "Data Quality",
    "/insights": "Business Insights",
  };

  const title = pageTitles[location.pathname] || "SalesVision";

  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const handleSearch = (event) => {
    event.preventDefault();

    const value = search.trim().toLowerCase();

    if (!value) return;

    const pages = [
      { keywords: ["dashboard", "home"], path: "/" },
      { keywords: ["upload", "data"], path: "/upload" },
      { keywords: ["analytics"], path: "/analytics" },
      { keywords: ["sales"], path: "/sales" },
      { keywords: ["customer", "customers"], path: "/customers" },
      { keywords: ["product", "products"], path: "/products" },
      { keywords: ["forecast"], path: "/forecast" },
      { keywords: ["report", "reports"], path: "/reports" },
      { keywords: ["settings"], path: "/settings" },
      { keywords: ["quality"], path: "/data-quality" },
      { keywords: ["insights"], path: "/insights" },
    ];

    const matchedPage = pages.find((page) =>
      page.keywords.some((keyword) => keyword.includes(value))
    );

    if (matchedPage) {
      navigate(matchedPage.path);
      setSearch("");
    } else {
      window.alert("No matching page found.");
    }
  };

  return (
    <nav className="navbar">

      {/* PAGE TITLE */}

      <div className="navbar-left">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 9,
            marginBottom: 5,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "#22d3ee",
              boxShadow: "0 0 10px #22d3ee",
            }}
          />

          <span
            style={{
              color: "#64748b",
              fontSize: 10,
              letterSpacing: 1.5,
              fontWeight: 700,
            }}
          >
            SALESVISION WORKSPACE
          </span>
        </div>

        <h2>{title}</h2>
      </div>

      {/* RIGHT SIDE */}

      <div className="navbar-right">

        {/* SEARCH */}

        <form
          onSubmit={handleSearch}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 9,
            background: "#101a2c",
            border: "1px solid #263650",
            borderRadius: 10,
            padding: "0 12px",
          }}
        >
          <Search size={17} color="#94a3b8" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search pages..."
            style={{
              width: 135,
              padding: "11px 0",
              border: "none",
              outline: "none",
              background: "transparent",
              color: "white",
              boxShadow: "none",
            }}
          />

          <span
            style={{
              color: "#64748b",
              fontSize: 10,
              border: "1px solid #263650",
              padding: "3px 6px",
              borderRadius: 5,
            }}
          >
            ↵
          </span>
        </form>

        {/* DATE */}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            color: "#94a3b8",
            fontSize: 11,
          }}
        >
          <CalendarDays size={17} color="#22d3ee" />
          <span>{today}</span>
        </div>

        {/* NOTIFICATIONS */}

        <div style={{ position: "relative" }}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            aria-label="Notifications"
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 11,
              borderRadius: 10,
              background: "#101a2c",
              color: "#94a3b8",
              border: "1px solid #263650",
            }}
          >
            <Bell size={19} />

            <span
              style={{
                position: "absolute",
                top: 7,
                right: 7,
                width: 7,
                height: 7,
                background: "#22d3ee",
                borderRadius: "50%",
              }}
            />
          </button>

          {showNotifications && (
            <div
              style={{
                position: "absolute",
                top: 52,
                right: 0,
                width: 260,
                padding: 18,
                background: "#101a2c",
                border: "1px solid #263650",
                borderRadius: 13,
                boxShadow: "0 15px 40px rgba(0,0,0,0.4)",
                zIndex: 1200,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <h3 style={{ fontSize: 14 }}>Notifications</h3>

                <X
                  size={17}
                  color="#94a3b8"
                  style={{ cursor: "pointer" }}
                  onClick={() => setShowNotifications(false)}
                />
              </div>

              <p
                style={{
                  fontSize: 11,
                  color: "#94a3b8",
                  marginTop: 18,
                }}
              >
                No new notifications.
              </p>
            </div>
          )}
        </div>

        {/* PROFILE */}

        <div style={{ position: "relative" }}>
          <button
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              background: "transparent",
              color: "white",
              border: "none",
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(135deg, #0891b2, #2563eb)",
                color: "white",
              }}
            >
              <User size={19} />
            </div>

            <div style={{ textAlign: "left" }}>
              <h4 style={{ fontSize: 11, margin: 0 }}>
                Business Owner
              </h4>

              <p
                style={{
                  fontSize: 9,
                  color: "#64748b",
                  margin: "3px 0 0",
                }}
              >
                Administrator
              </p>
            </div>

            <ChevronDown size={14} color="#94a3b8" />
          </button>

          {showProfile && (
            <div
              style={{
                position: "absolute",
                top: 52,
                right: 0,
                width: 190,
                padding: 8,
                background: "#101a2c",
                border: "1px solid #263650",
                borderRadius: 12,
                boxShadow: "0 15px 40px rgba(0,0,0,0.4)",
                zIndex: 1200,
              }}
            >
              <div
                style={{
                  padding: 12,
                  borderBottom: "1px solid #263650",
                  marginBottom: 5,
                }}
              >
                <p style={{ fontSize: 12, color: "white" }}>
                  Business Owner
                </p>

                <p style={{ fontSize: 10, color: "#64748b" }}>
                  Administrator
                </p>
              </div>

              <button
                onClick={() => {
                  navigate("/settings");
                  setShowProfile(false);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  width: "100%",
                  padding: 11,
                  background: "transparent",
                  color: "#cbd5e1",
                  textAlign: "left",
                  borderRadius: 7,
                }}
              >
                <Settings size={16} />
                Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
import React, { useState } from "react";
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  TrendingUp,
  BarChart3,
  Settings,
  UploadCloud,
  Activity,
  Package,
  ShieldCheck,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Zap,
} from "lucide-react";

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
    },
    {
      name: "Upload Data",
      path: "/upload",
      icon: UploadCloud,
    },
    {
      name: "Analytics",
      path: "/analytics",
      icon: Activity,
    },
    {
      name: "Sales",
      path: "/sales",
      icon: ShoppingCart,
    },
    {
      name: "Customers",
      path: "/customers",
      icon: Users,
    },
    {
      name: "Products",
      path: "/products",
      icon: Package,
    },
    {
      name: "Forecast",
      path: "/forecast",
      icon: TrendingUp,
    },
    {
      name: "Insights",
      path: "/insights",
      icon: Lightbulb,
    },
    {
      name: "Reports",
      path: "/reports",
      icon: BarChart3,
    },
    {
      name: "Data Quality",
      path: "/data-quality",
      icon: ShieldCheck,
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings,
    },
  ];

  return (
    <>
      {/* MOBILE MENU BUTTON */}

      <button
        className="mobile-menu-button"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle sidebar"
      >
        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* MOBILE OVERLAY */}

      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`sidebar ${
          collapsed ? "sidebar-collapsed" : ""
        } ${mobileOpen ? "sidebar-mobile-open" : ""}`}
      >
        {/* LOGO */}

        <div className="sidebar-logo">
          <div className="logo-icon">
            <BarChart3 size={24} />
          </div>

          {!collapsed && (
            <div>
              <h2>SALESVISION</h2>

              <span
                style={{
                  color: "#64748b",
                  fontSize: 9,
                  letterSpacing: 1.2,
                }}
              >
                BUSINESS INTELLIGENCE
              </span>
            </div>
          )}
        </div>

        {/* NAVIGATION */}

        <div className="sidebar-menu">
          {!collapsed && (
            <p className="menu-heading">WORKSPACE</p>
          )}

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                title={collapsed ? item.name : ""}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  isActive
                    ? "menu-item active"
                    : "menu-item"
                }
              >
                <Icon size={19} />

                {!collapsed && (
                  <span>{item.name}</span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* COLLAPSE BUTTON */}

        <button
          className="sidebar-collapse-button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Collapse sidebar"
        >
          {collapsed ? (
            <ChevronRight size={18} />
          ) : (
            <ChevronLeft size={18} />
          )}

          {!collapsed && (
            <span>Collapse Sidebar</span>
          )}
        </button>

        {/* FOOTER */}

        {!collapsed && (
          <div className="sidebar-footer">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 8,
              }}
            >
              <Zap size={15} color="#22d3ee" />

              <p>SALESVISION</p>
            </div>

            <span>Smart Business Analytics</span>

            <small>Version 1.0.0</small>
          </div>
        )}
      </aside>
    </>
  );
}

export default Sidebar;
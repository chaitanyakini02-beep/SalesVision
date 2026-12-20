import React, { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  User,
  Globe,
  Bell,
  Palette,
  Database,
  Save,
  RotateCcw,
  CheckCircle,
  Download,
} from "lucide-react";

const SETTINGS_KEY = "salesVisionSettings";

const defaultSettings = {
  businessName: "My Business",
  currency: "GBP",
  dateFormat: "DD/MM/YYYY",
  theme: "dark",
  emailNotifications: true,
  salesAlerts: true,
  reportNotifications: false,
  compactMode: false,
};

function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(SETTINGS_KEY);

      if (savedSettings) {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(savedSettings),
        });
      }
    } catch (error) {
      console.error("Settings loading error:", error);
    }
  }, []);

  function updateSetting(key, value) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function showMessage(text, type = "success") {
    setMessage(text);
    setMessageType(type);

    setTimeout(() => {
      setMessage("");
    }, 3500);
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(settings)
      );

      showMessage("Settings saved successfully!");

    } catch (error) {
      console.error("Settings save error:", error);
      showMessage("Unable to save settings.", "error");
    }
  }

  function resetSettings() {
    const confirmed = window.confirm(
      "Are you sure you want to reset all settings?"
    );

    if (!confirmed) return;

    setSettings(defaultSettings);

    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify(defaultSettings)
    );

    showMessage("Settings restored to default.");
  }

  function exportSettings() {
    const data = JSON.stringify(settings, null, 2);

    const blob = new Blob([data], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "SalesVision_Settings.json";
    link.click();

    URL.revokeObjectURL(url);

    showMessage("Settings exported successfully.");
  }

  const sectionStyle = {
    background: "rgba(16, 26, 44, 0.88)",
    border: "1px solid rgba(148, 163, 184, 0.13)",
    borderRadius: "16px",
    padding: "24px",
    marginBottom: "22px",
  };

  const inputStyle = {
    width: "100%",
    background: "#0b1424",
    border: "1px solid rgba(148, 163, 184, 0.2)",
    borderRadius: "9px",
    padding: "12px 14px",
    color: "#e2e8f0",
    outline: "none",
    marginTop: "9px",
    boxSizing: "border-box",
  };

  const buttonStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "9px",
    padding: "12px 18px",
    borderRadius: "9px",
    border: "none",
    fontWeight: 600,
    cursor: "pointer",
  };

  function SettingRow({
    title,
    description,
    checked,
    onChange,
  }) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "20px",
          padding: "17px 0",
          borderBottom: "1px solid rgba(148,163,184,0.1)",
        }}
      >
        <div>
          <h4 style={{ margin: "0 0 6px", fontSize: "14px" }}>
            {title}
          </h4>

          <p
            style={{
              margin: 0,
              color: "#94a3b8",
              fontSize: "12px",
            }}
          >
            {description}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          style={{
            width: "48px",
            height: "26px",
            borderRadius: "30px",
            border: "none",
            background: checked ? "#0891b2" : "#334155",
            padding: "3px",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <span
            style={{
              display: "block",
              width: "20px",
              height: "20px",
              borderRadius: "50%",
              background: "#ffffff",
              transform: checked
                ? "translateX(22px)"
                : "translateX(0)",
              transition: "transform 0.2s",
            }}
          />
        </button>
      </div>
    );
  }

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ marginBottom: "28px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <SettingsIcon color="#22d3ee" size={28} />

          <h1 style={{ margin: 0, fontSize: "28px" }}>
            Settings
          </h1>
        </div>

        <p style={{ color: "#94a3b8", marginTop: "9px" }}>
          Manage your SalesVision application preferences.
        </p>
      </div>

      {/* Notification */}
      {message && (
        <div
          style={{
            ...sectionStyle,
            padding: "15px 18px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            borderColor:
              messageType === "error"
                ? "rgba(248,113,113,0.4)"
                : "rgba(34,211,238,0.3)",
          }}
        >
          <CheckCircle
            size={20}
            color={
              messageType === "error"
                ? "#f87171"
                : "#22d3ee"
            }
          />

          <span
            style={{
              color:
                messageType === "error"
                  ? "#fca5a5"
                  : "#a5f3fc",
            }}
          >
            {message}
          </span>
        </div>
      )}

      {/* Business Profile */}
      <section style={sectionStyle}>
        <SectionHeading
          icon={<User size={20} />}
          title="Business Profile"
          subtitle="Configure your business information."
        />

        <div style={{ marginTop: "23px" }}>
          <label style={labelStyle}>
            Business Name
          </label>

          <input
            type="text"
            value={settings.businessName}
            onChange={(e) =>
              updateSetting("businessName", e.target.value)
            }
            placeholder="Enter business name"
            style={inputStyle}
          />
        </div>
      </section>

      {/* Regional Preferences */}
      <section style={sectionStyle}>
        <SectionHeading
          icon={<Globe size={20} />}
          title="Regional Preferences"
          subtitle="Choose your preferred currency and date format."
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
            marginTop: "23px",
          }}
        >
          <div>
            <label style={labelStyle}>
              Display Currency
            </label>

            <select
              value={settings.currency}
              onChange={(e) =>
                updateSetting("currency", e.target.value)
              }
              style={inputStyle}
            >
              <option value="GBP">GBP (£) - British Pound</option>
              <option value="INR">INR (₹) - Indian Rupee</option>
              <option value="USD">USD ($) - US Dollar</option>
              <option value="EUR">EUR (€) - Euro</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>
              Date Format
            </label>

            <select
              value={settings.dateFormat}
              onChange={(e) =>
                updateSetting("dateFormat", e.target.value)
              }
              style={inputStyle}
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
        </div>

        <p style={infoTextStyle}>
          Currency and date selections are saved as preferences.
          They do not convert the original dataset values yet.
        </p>
      </section>

      {/* Appearance */}
      <section style={sectionStyle}>
        <SectionHeading
          icon={<Palette size={20} />}
          title="Appearance"
          subtitle="Manage your dashboard display preferences."
        />

        <div style={{ marginTop: "20px" }}>
          <label style={labelStyle}>
            Dashboard Theme
          </label>

          <select
            value={settings.theme}
            onChange={(e) =>
              updateSetting("theme", e.target.value)
            }
            style={inputStyle}
          >
            <option value="dark">Dark Mode</option>
            <option value="light">Light Mode</option>
          </select>

          <p style={infoTextStyle}>
            Theme selection is saved. Global light/dark theme
            switching will be connected in the next UI update.
          </p>

          <SettingRow
            title="Compact Dashboard"
            description="Save this preference for a more compact dashboard layout."
            checked={settings.compactMode}
            onChange={(value) =>
              updateSetting("compactMode", value)
            }
          />
        </div>
      </section>

      {/* Notifications */}
      <section style={sectionStyle}>
        <SectionHeading
          icon={<Bell size={20} />}
          title="Notifications"
          subtitle="Choose which application alerts you prefer."
        />

        <div style={{ marginTop: "12px" }}>
          <SettingRow
            title="Email Notifications"
            description="Preference for email-related notifications."
            checked={settings.emailNotifications}
            onChange={(value) =>
              updateSetting("emailNotifications", value)
            }
          />

          <SettingRow
            title="Sales Alerts"
            description="Preference for important sales alerts."
            checked={settings.salesAlerts}
            onChange={(value) =>
              updateSetting("salesAlerts", value)
            }
          />

          <SettingRow
            title="Report Notifications"
            description="Preference for report-related notifications."
            checked={settings.reportNotifications}
            onChange={(value) =>
              updateSetting("reportNotifications", value)
            }
          />
        </div>

        <p style={infoTextStyle}>
          These are saved preferences. Email delivery and
          real-time alerts are not connected yet.
        </p>
      </section>

      {/* Data Management */}
      <section style={sectionStyle}>
        <SectionHeading
          icon={<Database size={20} />}
          title="Data Management"
          subtitle="Manage your application preferences."
        />

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "22px",
          }}
        >
          <button
            onClick={exportSettings}
            style={{
              ...buttonStyle,
              background: "rgba(34,211,238,0.12)",
              color: "#22d3ee",
            }}
          >
            <Download size={17} />
            Export Settings
          </button>

          <button
            onClick={resetSettings}
            style={{
              ...buttonStyle,
              background: "rgba(248,113,113,0.12)",
              color: "#f87171",
            }}
          >
            <RotateCcw size={17} />
            Reset Settings
          </button>
        </div>
      </section>

      {/* Save Button */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: "30px",
        }}
      >
        <button
          onClick={saveSettings}
          style={{
            ...buttonStyle,
            background: "#0891b2",
            color: "#ffffff",
            padding: "14px 25px",
          }}
        >
          <Save size={18} />
          Save All Settings
        </button>
      </div>
    </div>
  );
}

function SectionHeading({ icon, title, subtitle }) {
  return (
    <div style={{ display: "flex", gap: "13px" }}>
      <div
        style={{
          width: "42px",
          height: "42px",
          borderRadius: "11px",
          background: "rgba(34,211,238,0.12)",
          color: "#22d3ee",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        {icon}
      </div>

      <div>
        <h3 style={{ margin: "0 0 6px" }}>
          {title}
        </h3>

        <p
          style={{
            margin: 0,
            color: "#94a3b8",
            fontSize: "13px",
          }}
        >
          {subtitle}
        </p>
      </div>
    </div>
  );
}

const labelStyle = {
  display: "block",
  color: "#cbd5e1",
  fontSize: "13px",
  fontWeight: 600,
};

const infoTextStyle = {
  color: "#64748b",
  fontSize: "12px",
  lineHeight: 1.6,
  marginTop: "13px",
};

export default Settings;
import React, { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  TrendingUp,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { loadSalesData } from "../utils/salesData";
import { generateAnalytics } from "../utils/analytics";

function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const data = await loadSalesData();
      const results = generateAnalytics(data);

      setAnalytics(results);
    } catch (err) {
      console.error("Dashboard Error:", err);
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      maximumFractionDigits: 0,
    }).format(value || 0);
  }

  function formatMonth(value) {
    const [year, month] = value.split("-");
    const date = new Date(Number(year), Number(month) - 1);

    return date.toLocaleDateString("en-GB", {
      month: "short",
      year: "2-digit",
    });
  }

  const cardStyle = {
    background: "rgba(16,26,44,0.88)",
    border: "1px solid rgba(148,163,184,0.13)",
    borderRadius: "16px",
    padding: "22px",
  };

  const tooltipStyle = {
    background: "#101a2c",
    border: "1px solid rgba(148,163,184,0.2)",
    borderRadius: "10px",
    color: "#e2e8f0",
  };

  if (loading) {
    return (
      <div className="page-content">
        <div style={{ ...cardStyle, textAlign: "center" }}>
          <RefreshCw
            size={30}
            color="#22d3ee"
            style={{ animation: "spin 1s linear infinite" }}
          />
          <h3>Loading Dashboard...</h3>
          <p style={{ color: "#94a3b8" }}>
            Preparing your business analytics.
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-content">
        <div style={cardStyle}>
          <AlertCircle color="#f87171" size={30} />

          <h2>Dashboard Loading Failed</h2>

          <p style={{ color: "#fca5a5" }}>{error}</p>

          <button
            onClick={loadDashboard}
            style={{
              background: "#0891b2",
              color: "#fff",
              border: "none",
              borderRadius: "9px",
              padding: "12px 18px",
              cursor: "pointer",
            }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(analytics.totalRevenue),
      icon: <DollarSign size={22} />,
      color: "#22d3ee",
    },
    {
      title: "Total Orders",
      value: analytics.totalOrders.toLocaleString(),
      icon: <ShoppingCart size={22} />,
      color: "#818cf8",
    },
    {
      title: "Total Customers",
      value: analytics.totalCustomers.toLocaleString(),
      icon: <Users size={22} />,
      color: "#34d399",
    },
    {
      title: "Total Products",
      value: analytics.totalProducts.toLocaleString(),
      icon: <Package size={22} />,
      color: "#fbbf24",
    },
  ];

  const topProducts = analytics.productRevenue.slice(0, 5);

  return (
    <div className="page-content">
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
          marginBottom: "26px",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "28px" }}>
            Business Dashboard
          </h1>

          <p style={{ color: "#94a3b8", marginTop: "8px" }}>
            Your business performance at a glance.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "11px 16px",
            background: "rgba(34,211,238,0.12)",
            color: "#22d3ee",
            border: "1px solid rgba(34,211,238,0.2)",
            borderRadius: "9px",
            cursor: "pointer",
          }}
        >
          <RefreshCw size={16} />
          Refresh Dashboard
        </button>
      </div>

      {/* KPI Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(200px,1fr))",
          gap: "17px",
          marginBottom: "22px",
        }}
      >
        {stats.map((stat) => (
          <div key={stat.title} style={cardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ color: "#94a3b8", fontSize: "13px" }}>
                {stat.title}
              </span>

              <span style={{ color: stat.color }}>
                {stat.icon}
              </span>
            </div>

            <h2 style={{ fontSize: "25px", margin: "16px 0 5px" }}>
              {stat.value}
            </h2>

            <span
              style={{
                color: "#64748b",
                fontSize: "12px",
              }}
            >
              Based on active dataset
            </span>
          </div>
        ))}
      </div>

      {/* Additional KPIs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(200px,1fr))",
          gap: "17px",
          marginBottom: "22px",
        }}
      >
        <div style={cardStyle}>
          <span style={{ color: "#94a3b8", fontSize: "13px" }}>
            Average Order Value
          </span>

          <h2 style={{ marginBottom: 0 }}>
            {formatCurrency(analytics.averageOrderValue)}
          </h2>
        </div>

        <div style={cardStyle}>
          <span style={{ color: "#94a3b8", fontSize: "13px" }}>
            Total Units Sold
          </span>

          <h2 style={{ marginBottom: 0 }}>
            {analytics.totalUnits.toLocaleString()}
          </h2>
        </div>

        <div style={cardStyle}>
          <span style={{ color: "#94a3b8", fontSize: "13px" }}>
            Countries Served
          </span>

          <h2 style={{ marginBottom: 0 }}>
            {analytics.countryRevenue.length.toLocaleString()}
          </h2>
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      <div
        style={{
          ...cardStyle,
          marginBottom: "22px",
        }}
      >
        <h3 style={{ marginTop: 0 }}>
          Monthly Revenue Performance
        </h3>

        <p style={{ color: "#94a3b8", fontSize: "13px" }}>
          Revenue trend across the dataset.
        </p>

        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics.monthlyRevenue}>
              <defs>
                <linearGradient
                  id="revenueGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#22d3ee"
                    stopOpacity={0.35}
                  />

                  <stop
                    offset="95%"
                    stopColor="#22d3ee"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#263449"
              />

              <XAxis
                dataKey="month"
                tickFormatter={formatMonth}
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
              />

              <YAxis
                stroke="#94a3b8"
                tickFormatter={(value) =>
                  `£${Math.round(value / 1000)}k`
                }
              />

              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [
                  formatCurrency(value),
                  "Revenue",
                ]}
                labelFormatter={formatMonth}
              />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#22d3ee"
                strokeWidth={3}
                fill="url(#revenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Product Chart and Countries */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(300px,1fr))",
          gap: "20px",
          marginBottom: "22px",
        }}
      >
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>
            Top 5 Products
          </h3>

          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topProducts}
                layout="vertical"
                margin={{ left: 10, right: 15 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#263449"
                />

                <XAxis
                  type="number"
                  stroke="#94a3b8"
                />

                <YAxis
                  type="category"
                  dataKey="stockCode"
                  width={75}
                  stroke="#94a3b8"
                  tick={{ fontSize: 11 }}
                />

                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [
                    formatCurrency(value),
                    "Revenue",
                  ]}
                />

                <Bar
                  dataKey="revenue"
                  fill="#22d3ee"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>
            Top 5 Countries
          </h3>

          {analytics.countryRevenue.slice(0, 5).map((item, index) => (
            <div
              key={item.country}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
                padding: "15px 0",
                borderBottom:
                  "1px solid rgba(148,163,184,0.1)",
              }}
            >
              <div style={{ display: "flex", gap: "12px" }}>
                <span style={{ color: "#22d3ee" }}>
                  0{index + 1}
                </span>

                <span>{item.country}</span>
              </div>

              <strong>
                {formatCurrency(item.revenue)}
              </strong>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Transactions */}
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>
          Recent Transactions
        </h3>

        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "600px",
            }}
          >
            <thead>
              <tr>
                {[
                  "Invoice",
                  "Date",
                  "Product",
                  "Country",
                  "Revenue",
                ].map((heading) => (
                  <th
                    key={heading}
                    style={tableHeaderStyle}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {analytics.recentTransactions.map((item, index) => (
                <tr key={`${item.invoiceNo}-${index}`}>
                  <td style={tableCellStyle}>
                    {item.invoiceNo}
                  </td>

                  <td style={tableCellStyle}>
                    {item.date.toLocaleDateString("en-GB")}
                  </td>

                  <td style={tableCellStyle}>
                    {item.description}
                  </td>

                  <td style={tableCellStyle}>
                    {item.country}
                  </td>

                  <td style={tableCellStyle}>
                    {formatCurrency(item.revenue)}
                  </td>
                </tr>
              ))}

              {analytics.recentTransactions.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    style={tableCellStyle}
                  >
                    No transactions available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Note */}
      <div
        style={{
          marginTop: "20px",
          display: "flex",
          alignItems: "center",
          gap: "9px",
          color: "#64748b",
          fontSize: "12px",
        }}
      >
        <TrendingUp size={16} color="#22d3ee" />

        Analytics generated from the currently active dataset.
      </div>
    </div>
  );
}

const tableHeaderStyle = {
  textAlign: "left",
  padding: "14px",
  color: "#22d3ee",
  fontSize: "12px",
  borderBottom: "1px solid rgba(148,163,184,0.2)",
  whiteSpace: "nowrap",
};

const tableCellStyle = {
  padding: "14px",
  color: "#cbd5e1",
  fontSize: "13px",
  borderBottom: "1px solid rgba(148,163,184,0.08)",
  whiteSpace: "nowrap",
};

export default Dashboard;
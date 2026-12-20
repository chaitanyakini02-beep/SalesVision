import React, { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import {
  DollarSign,
  ShoppingCart,
  Package,
  TrendingUp,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { loadSalesData } from "../utils/salesData";
import { generateAnalytics } from "../utils/analytics";

function Sales() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadSalesAnalytics();
  }, []);

  async function loadSalesAnalytics() {
    setLoading(true);
    setError("");

    try {
      const data = await loadSalesData();
      const results = generateAnalytics(data);

      setAnalytics(results);
    } catch (err) {
      console.error("Sales Analytics Error:", err);
      setError(err.message || "Unable to load sales analytics.");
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
          <RefreshCw size={28} color="#22d3ee" />
          <h3>Loading Sales Analytics...</h3>
          <p style={{ color: "#94a3b8" }}>
            Processing your sales performance.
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
          <h2>Sales Analytics Error</h2>
          <p style={{ color: "#fca5a5" }}>{error}</p>

          <button onClick={loadSalesAnalytics}>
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
      icon: <DollarSign />,
      color: "#22d3ee",
    },
    {
      title: "Total Orders",
      value: analytics.totalOrders.toLocaleString(),
      icon: <ShoppingCart />,
      color: "#818cf8",
    },
    {
      title: "Units Sold",
      value: analytics.totalUnits.toLocaleString(),
      icon: <Package />,
      color: "#34d399",
    },
    {
      title: "Average Order Value",
      value: formatCurrency(analytics.averageOrderValue),
      icon: <TrendingUp />,
      color: "#fbbf24",
    },
  ];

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
          marginBottom: "25px",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "28px" }}>
            Sales Analytics
          </h1>

          <p style={{ color: "#94a3b8", marginTop: "8px" }}>
            Monitor revenue, orders and sales performance.
          </p>
        </div>

        <button
          onClick={loadSalesAnalytics}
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
          Refresh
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
                color: "#94a3b8",
                fontSize: "13px",
              }}
            >
              {stat.title}
              <span style={{ color: stat.color }}>
                {stat.icon}
              </span>
            </div>

            <h2 style={{ fontSize: "25px", margin: "17px 0 5px" }}>
              {stat.value}
            </h2>

            <span style={{ color: "#64748b", fontSize: "12px" }}>
              Active dataset
            </span>
          </div>
        ))}
      </div>

      {/* Monthly Revenue */}
      <div style={{ ...cardStyle, marginBottom: "22px" }}>
        <h3 style={{ marginTop: 0 }}>
          Monthly Revenue Trend
        </h3>

        <p style={{ color: "#94a3b8", fontSize: "13px" }}>
          Month-wise revenue performance.
        </p>

        <div style={{ width: "100%", height: 330 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics.monthlyRevenue}>
              <defs>
                <linearGradient
                  id="salesRevenueGradient"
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
                fill="url(#salesRevenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Country Performance */}
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>
          Top 10 Countries by Revenue
        </h3>

        <div style={{ width: "100%", height: 390 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={analytics.countryRevenue.slice(0, 10)}
              layout="vertical"
              margin={{ left: 20, right: 25 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#263449"
              />

              <XAxis
                type="number"
                stroke="#94a3b8"
                tickFormatter={(value) =>
                  `£${Math.round(value / 1000)}k`
                }
              />

              <YAxis
                type="category"
                dataKey="country"
                width={110}
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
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
                fill="#3b82f6"
                radius={[0, 6, 6, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Performance Table */}
      <div
        style={{
          ...cardStyle,
          marginTop: "22px",
        }}
      >
        <h3 style={{ marginTop: 0 }}>
          Monthly Sales Performance
        </h3>

        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "450px",
            }}
          >
            <thead>
              <tr>
                <th style={tableHeaderStyle}>Month</th>
                <th style={tableHeaderStyle}>Revenue</th>
                <th style={tableHeaderStyle}>Share of Revenue</th>
              </tr>
            </thead>

            <tbody>
              {analytics.monthlyRevenue.map((item) => {
                const share =
                  analytics.totalRevenue > 0
                    ? (item.revenue / analytics.totalRevenue) * 100
                    : 0;

                return (
                  <tr key={item.month}>
                    <td style={tableCellStyle}>
                      {formatMonth(item.month)}
                    </td>

                    <td style={tableCellStyle}>
                      {formatCurrency(item.revenue)}
                    </td>

                    <td style={tableCellStyle}>
                      {share.toFixed(2)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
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
};

const tableCellStyle = {
  padding: "14px",
  color: "#cbd5e1",
  fontSize: "13px",
  borderBottom: "1px solid rgba(148,163,184,0.08)",
};

export default Sales;
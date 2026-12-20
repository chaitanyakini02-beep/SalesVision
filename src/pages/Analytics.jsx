import React, { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import {
  Activity,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Globe,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { loadSalesData } from "../utils/salesData";
import { generateAnalytics } from "../utils/analytics";

const COLORS = [
  "#22d3ee",
  "#818cf8",
  "#34d399",
  "#fbbf24",
  "#f87171",
  "#c084fc",
  "#60a5fa",
];

function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    setLoading(true);
    setError("");

    try {
      const data = await loadSalesData();
      const results = generateAnalytics(data);
      setAnalytics(results);
    } catch (err) {
      console.error("Analytics Error:", err);
      setError(err.message || "Unable to load analytics.");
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

    return new Date(Number(year), Number(month) - 1)
      .toLocaleDateString("en-GB", {
        month: "short",
        year: "numeric",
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
          <h3>Loading Business Analytics...</h3>
          <p style={{ color: "#94a3b8" }}>
            Processing business performance data.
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
          <h2>Analytics Error</h2>
          <p style={{ color: "#fca5a5" }}>{error}</p>

          <button onClick={loadAnalytics}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const {
    totalRevenue,
    totalOrders,
    totalUnits,
    totalCustomers,
    totalProducts,
    averageOrderValue,
    monthlyRevenue,
    countryRevenue,
    productRevenue,
  } = analytics;

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(totalRevenue),
      icon: <DollarSign />,
      color: "#22d3ee",
    },
    {
      title: "Total Orders",
      value: totalOrders.toLocaleString(),
      icon: <ShoppingCart />,
      color: "#818cf8",
    },
    {
      title: "Total Customers",
      value: totalCustomers.toLocaleString(),
      icon: <Users />,
      color: "#34d399",
    },
    {
      title: "Total Products",
      value: totalProducts.toLocaleString(),
      icon: <Package />,
      color: "#fbbf24",
    },
    {
      title: "Average Order Value",
      value: formatCurrency(averageOrderValue),
      icon: <Activity />,
      color: "#c084fc",
    },
    {
      title: "Units Sold",
      value: totalUnits.toLocaleString(),
      icon: <Globe />,
      color: "#60a5fa",
    },
  ];

  const topCountries = countryRevenue.slice(0, 10);
  const topProducts = productRevenue.slice(0, 5);

  const countryShare = countryRevenue.slice(0, 6).map((item) => ({
    name: item.country,
    value: item.revenue,
  }));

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
            Business Analytics
          </h1>

          <p style={{ color: "#94a3b8", marginTop: "8px" }}>
            Complete overview of business performance and trends.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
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
          Refresh Analytics
        </button>
      </div>

      {/* KPI Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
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

            <h2 style={{ fontSize: "24px", margin: "17px 0 5px" }}>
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
          Revenue Growth Analysis
        </h3>

        <p style={{ color: "#94a3b8", fontSize: "13px" }}>
          Historical monthly revenue performance.
        </p>

        <div style={{ width: "100%", height: 340 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyRevenue}>
              <defs>
                <linearGradient
                  id="analyticsRevenueGradient"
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
                fill="url(#analyticsRevenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Country and Product Charts */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
          gap: "20px",
          marginBottom: "22px",
        }}
      >
        {/* Country Revenue */}
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>
            Country-wise Revenue
          </h3>

          <div style={{ width: "100%", height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topCountries}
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
                  tickFormatter={(value) =>
                    `£${Math.round(value / 1000)}k`
                  }
                />

                <YAxis
                  type="category"
                  dataKey="country"
                  width={105}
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
                  fill="#818cf8"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Country Share */}
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>
            Revenue Distribution
          </h3>

          <div style={{ width: "100%", height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={countryShare}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={65}
                  outerRadius={105}
                  paddingAngle={4}
                >
                  {countryShare.map((item, index) => (
                    <Cell
                      key={item.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [
                    formatCurrency(value),
                    "Revenue",
                  ]}
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <p
            style={{
              color: "#64748b",
              fontSize: "11px",
              textAlign: "center",
            }}
          >
            Shows the top 6 countries only.
          </p>
        </div>
      </div>

      {/* Product Performance */}
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>
          Top 5 Products by Revenue
        </h3>

        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topProducts}
              margin={{ left: 10, right: 15 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#263449"
              />

              <XAxis
                dataKey="stockCode"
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
              />

              <Bar
                dataKey="revenue"
                fill="#34d399"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Country Table */}
      <div style={{ ...cardStyle, marginTop: "22px" }}>
        <h3 style={{ marginTop: 0 }}>
          Country Performance Summary
        </h3>

        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              minWidth: "450px",
              borderCollapse: "collapse",
            }}
          >
            <thead>
              <tr>
                <th style={tableHeaderStyle}>Country</th>
                <th style={tableHeaderStyle}>Revenue</th>
                <th style={tableHeaderStyle}>Revenue Contribution</th>
              </tr>
            </thead>

            <tbody>
              {countryRevenue.slice(0, 10).map((item) => {
                const share =
                  totalRevenue > 0
                    ? (item.revenue / totalRevenue) * 100
                    : 0;

                return (
                  <tr key={item.country}>
                    <td style={tableCellStyle}>
                      {item.country}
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

      {/* Information */}
      <div
        style={{
          ...cardStyle,
          marginTop: "22px",
          borderColor: "rgba(34,211,238,0.2)",
        }}
      >
        <h3 style={{ color: "#22d3ee", marginTop: 0 }}>
          Analytics Information
        </h3>

        <p
          style={{
            color: "#94a3b8",
            fontSize: "13px",
            lineHeight: 1.8,
          }}
        >
          All metrics and charts are calculated from the active
          dataset using the SalesVision analytics engine.
          Revenue is calculated from positive sales transactions.
          Cancelled invoices and negative quantities are excluded
          by the current data-cleaning rules.
        </p>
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

export default Analytics;
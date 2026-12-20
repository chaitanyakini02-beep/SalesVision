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
  Lightbulb,
  TrendingUp,
  TrendingDown,
  Globe,
  Package,
  CalendarDays,
  Users,
  RefreshCw,
  AlertCircle,
  DollarSign,
  ShoppingCart,
} from "lucide-react";

import { loadSalesData } from "../utils/salesData";
import { generateAnalytics } from "../utils/analytics";

function Insights() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadInsights();
  }, []);

  async function loadInsights() {
    setLoading(true);
    setError("");

    try {
      const data = await loadSalesData();
      setAnalytics(generateAnalytics(data));
    } catch (err) {
      console.error("Insights Error:", err);
      setError(err.message || "Unable to generate business insights.");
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
          <h3>Generating Business Insights...</h3>
          <p style={{ color: "#94a3b8" }}>
            Analysing your business performance.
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
          <h2>Insights Error</h2>
          <p style={{ color: "#fca5a5" }}>{error}</p>
          <button onClick={loadInsights}>Try Again</button>
        </div>
      </div>
    );
  }

  const {
    totalRevenue,
    totalOrders,
    totalCustomers,
    averageOrderValue,
    monthlyRevenue,
    countryRevenue,
    productRevenue,
    customerRevenue,
  } = analytics;

  const bestMonth =
    monthlyRevenue.length > 0
      ? [...monthlyRevenue].sort(
          (a, b) => b.revenue - a.revenue
        )[0]
      : null;

  const topProduct = productRevenue[0] || null;
  const leadingCountry = countryRevenue[0] || null;

  const repeatCustomers = customerRevenue.filter(
    (customer) => customer.orders > 1
  );

  const repeatRate =
    totalCustomers > 0
      ? (repeatCustomers.length / totalCustomers) * 100
      : 0;

  const averageMonthlyRevenue =
    monthlyRevenue.length > 0
      ? totalRevenue / monthlyRevenue.length
      : 0;

  const latestMonth =
    monthlyRevenue.length > 0
      ? monthlyRevenue[monthlyRevenue.length - 1]
      : null;

  const previousMonth =
    monthlyRevenue.length > 1
      ? monthlyRevenue[monthlyRevenue.length - 2]
      : null;

  const monthlyChange =
    latestMonth && previousMonth && previousMonth.revenue !== 0
      ? ((latestMonth.revenue - previousMonth.revenue) /
          previousMonth.revenue) *
        100
      : null;

  const insights = [
    {
      title: "Revenue Leader",
      description: leadingCountry
        ? `${leadingCountry.country} generates the highest revenue with ${formatCurrency(leadingCountry.revenue)}.`
        : "Country revenue information is unavailable.",
      icon: <Globe size={22} />,
      color: "#22d3ee",
    },
    {
      title: "Top Product",
      description: topProduct
        ? `${topProduct.description} is the leading product, generating ${formatCurrency(topProduct.revenue)}.`
        : "Product performance information is unavailable.",
      icon: <Package size={22} />,
      color: "#818cf8",
    },
    {
      title: "Best Revenue Month",
      description: bestMonth
        ? `${formatMonth(bestMonth.month)} recorded the highest monthly revenue of ${formatCurrency(bestMonth.revenue)}.`
        : "Monthly revenue information is unavailable.",
      icon: <CalendarDays size={22} />,
      color: "#fbbf24",
    },
    {
      title: "Customer Loyalty",
      description: `${repeatRate.toFixed(1)}% of identified customers placed more than one distinct order.`,
      icon: <Users size={22} />,
      color: "#34d399",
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
            Business Insights
          </h1>

          <p style={{ color: "#94a3b8", marginTop: "8px" }}>
            Discover business trends and data-driven opportunities.
          </p>
        </div>

        <button
          onClick={loadInsights}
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
          Refresh Insights
        </button>
      </div>

      {/* KPI Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
          gap: "17px",
          marginBottom: "22px",
        }}
      >
        {[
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
            title: "Average Order Value",
            value: formatCurrency(averageOrderValue),
            icon: <TrendingUp />,
            color: "#34d399",
          },
          {
            title: "Repeat Customer Rate",
            value: `${repeatRate.toFixed(1)}%`,
            icon: <Users />,
            color: "#fbbf24",
          },
        ].map((item) => (
          <div key={item.title} style={cardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                color: "#94a3b8",
                fontSize: "13px",
              }}
            >
              {item.title}
              <span style={{ color: item.color }}>
                {item.icon}
              </span>
            </div>

            <h2 style={{ fontSize: "25px", margin: "17px 0 5px" }}>
              {item.value}
            </h2>

            <span style={{ color: "#64748b", fontSize: "12px" }}>
              Calculated from active dataset
            </span>
          </div>
        ))}
      </div>

      {/* Automatic Insights */}
      <div style={{ ...cardStyle, marginBottom: "22px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "20px",
          }}
        >
          <Lightbulb color="#fbbf24" size={25} />
          <h3 style={{ margin: 0 }}>Automatic Business Insights</h3>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))",
            gap: "16px",
          }}
        >
          {insights.map((item) => (
            <div
              key={item.title}
              style={{
                padding: "18px",
                background: "#0b1220",
                border: "1px solid rgba(148,163,184,0.12)",
                borderRadius: "12px",
              }}
            >
              <span style={{ color: item.color }}>
                {item.icon}
              </span>

              <h4 style={{ margin: "13px 0 8px" }}>
                {item.title}
              </h4>

              <p
                style={{
                  color: "#94a3b8",
                  fontSize: "13px",
                  lineHeight: 1.7,
                  margin: 0,
                }}
              >
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      <div style={{ ...cardStyle, marginBottom: "22px" }}>
        <h3 style={{ marginTop: 0 }}>
          Revenue Performance Trend
        </h3>

        <p style={{ color: "#94a3b8", fontSize: "13px" }}>
          Monthly revenue over the dataset period.
        </p>

        <div style={{ width: "100%", height: 330 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyRevenue}>
              <defs>
                <linearGradient
                  id="insightsRevenueGradient"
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
                fill="url(#insightsRevenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Country Revenue */}
      <div style={{ ...cardStyle, marginBottom: "22px" }}>
        <h3 style={{ marginTop: 0 }}>
          Country Revenue Comparison
        </h3>

        <div style={{ width: "100%", height: 350 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={countryRevenue.slice(0, 10)}
              margin={{ left: 15, right: 20 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#263449"
              />

              <XAxis
                dataKey="country"
                stroke="#94a3b8"
                tick={{ fontSize: 11 }}
                angle={-15}
                textAnchor="end"
                height={65}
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
                fill="#818cf8"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Summary */}
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>
          Performance Summary
        </h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
            gap: "18px",
          }}
        >
          <div>
            <p style={{ color: "#94a3b8", fontSize: "13px" }}>
              Average Monthly Revenue
            </p>
            <h2>{formatCurrency(averageMonthlyRevenue)}</h2>
          </div>

          <div>
            <p style={{ color: "#94a3b8", fontSize: "13px" }}>
              Latest Month Revenue
            </p>
            <h2>
              {formatCurrency(latestMonth?.revenue || 0)}
            </h2>
          </div>

          <div>
            <p style={{ color: "#94a3b8", fontSize: "13px" }}>
              Month-on-Month Change
            </p>

            <h2
              style={{
                color:
                  monthlyChange === null
                    ? "#94a3b8"
                    : monthlyChange >= 0
                      ? "#34d399"
                      : "#f87171",
              }}
            >
              {monthlyChange === null
                ? "N/A"
                : `${monthlyChange >= 0 ? "+" : ""}${monthlyChange.toFixed(2)}%`}
            </h2>

            {monthlyChange !== null && (
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  fontSize: "12px",
                  color:
                    monthlyChange >= 0 ? "#34d399" : "#f87171",
                }}
              >
                {monthlyChange >= 0 ? (
                  <TrendingUp size={15} />
                ) : (
                  <TrendingDown size={15} />
                )}
                Compared with previous month
              </span>
            )}
          </div>
        </div>

        <p
          style={{
            color: "#64748b",
            fontSize: "12px",
            marginTop: "20px",
            lineHeight: 1.6,
          }}
        >
          These insights are generated using descriptive analytics
          and the available dataset. They identify historical
          patterns and should not be treated as guaranteed future
          business outcomes.
        </p>
      </div>
    </div>
  );
}

export default Insights;
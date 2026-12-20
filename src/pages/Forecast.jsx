import React, { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from "recharts";

import {
  TrendingUp,
  DollarSign,
  CalendarDays,
  Activity,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { loadSalesData } from "../utils/salesData";
import { generateAnalytics } from "../utils/analytics";

function Forecast() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadForecast();
  }, []);

  async function loadForecast() {
    setLoading(true);
    setError("");

    try {
      const data = await loadSalesData();
      setAnalytics(generateAnalytics(data));
    } catch (err) {
      console.error("Forecast Error:", err);
      setError(err.message || "Unable to generate forecast.");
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

  function getNextMonth(monthKey, offset = 1) {
    const [year, month] = monthKey.split("-").map(Number);

    const date = new Date(year, month - 1 + offset);

    return `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;
  }

  function linearRegression(values) {
    const n = values.length;

    if (n === 0) return { slope: 0, intercept: 0 };

    const xMean = (n - 1) / 2;
    const yMean =
      values.reduce((sum, value) => sum + value, 0) / n;

    let numerator = 0;
    let denominator = 0;

    values.forEach((value, index) => {
      numerator += (index - xMean) * (value - yMean);
      denominator += (index - xMean) ** 2;
    });

    const slope =
      denominator === 0 ? 0 : numerator / denominator;

    const intercept = yMean - slope * xMean;

    return { slope, intercept };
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
          <h3>Calculating Revenue Forecast...</h3>
          <p style={{ color: "#94a3b8" }}>
            Analysing historical revenue trends.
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
          <h2>Forecast Error</h2>
          <p style={{ color: "#fca5a5" }}>{error}</p>

          <button onClick={loadForecast}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const monthlyRevenue = analytics.monthlyRevenue;

  const historicalValues = monthlyRevenue.map(
    (item) => item.revenue
  );

  const regression = linearRegression(historicalValues);

  const lastMonth =
    monthlyRevenue.length > 0
      ? monthlyRevenue[monthlyRevenue.length - 1].month
      : null;

  const averageRevenue =
    historicalValues.length > 0
      ? historicalValues.reduce((sum, value) => sum + value, 0) /
        historicalValues.length
      : 0;

  const forecastValues = [];

  if (lastMonth) {
    for (let i = 1; i <= 3; i++) {
      const predictedRevenue =
        regression.intercept +
        regression.slope * (historicalValues.length - 1 + i);

      forecastValues.push({
        month: getNextMonth(lastMonth, i),
        actual: null,
        predicted: Math.max(0, predictedRevenue),
        type: "Forecast",
      });
    }
  }

  const chartData = [
    ...monthlyRevenue.map((item) => ({
      month: item.month,
      actual: item.revenue,
      predicted: null,
      type: "Actual",
    })),
    ...forecastValues,
  ];

  const nextMonthForecast =
    forecastValues.length > 0
      ? forecastValues[0].predicted
      : 0;

  const forecastChange =
    averageRevenue > 0
      ? ((nextMonthForecast - averageRevenue) / averageRevenue) *
        100
      : 0;

  const forecastCards = [
    {
      title: "Average Monthly Revenue",
      value: formatCurrency(averageRevenue),
      icon: <DollarSign />,
      color: "#22d3ee",
    },
    {
      title: "Next Month Forecast",
      value: formatCurrency(nextMonthForecast),
      icon: <TrendingUp />,
      color: "#34d399",
    },
    {
      title: "Three Month Forecast",
      value: formatCurrency(
        forecastValues.reduce(
          (sum, item) => sum + item.predicted,
          0
        )
      ),
      icon: <CalendarDays />,
      color: "#818cf8",
    },
    {
      title: "Forecast Change",
      value: `${forecastChange >= 0 ? "+" : ""}${forecastChange.toFixed(2)}%`,
      icon: <Activity />,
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
            Revenue Forecast
          </h1>

          <p style={{ color: "#94a3b8", marginTop: "8px" }}>
            Explore historical sales and projected revenue trends.
          </p>
        </div>

        <button
          onClick={loadForecast}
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
          Refresh Forecast
        </button>
      </div>

      {monthlyRevenue.length < 2 ? (
        <div style={cardStyle}>
          <AlertCircle color="#fbbf24" size={28} />
          <h3>Insufficient Historical Data</h3>
          <p style={{ color: "#94a3b8" }}>
            At least two months of revenue data are needed for
            this trend forecast.
          </p>
        </div>
      ) : (
        <>
          {/* Forecast KPI Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit,minmax(200px,1fr))",
              gap: "17px",
              marginBottom: "22px",
            }}
          >
            {forecastCards.map((item) => (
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

                <h2
                  style={{
                    fontSize: "25px",
                    margin: "17px 0 5px",
                  }}
                >
                  {item.value}
                </h2>

                <span
                  style={{ color: "#64748b", fontSize: "12px" }}
                >
                  Based on historical revenue
                </span>
              </div>
            ))}
          </div>

          {/* Forecast Chart */}
          <div style={{ ...cardStyle, marginBottom: "22px" }}>
            <h3 style={{ marginTop: 0 }}>
              Actual vs Predicted Revenue
            </h3>

            <p style={{ color: "#94a3b8", fontSize: "13px" }}>
              Historical revenue compared with the next three
              months' projected revenue.
            </p>

            <div style={{ width: "100%", height: 360 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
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
                    ]}
                    labelFormatter={formatMonth}
                  />

                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="actual"
                    name="Actual Revenue"
                    stroke="#22d3ee"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    connectNulls={false}
                  />

                  <Line
                    type="monotone"
                    dataKey="predicted"
                    name="Predicted Revenue"
                    stroke="#fbbf24"
                    strokeWidth={3}
                    strokeDasharray="7 5"
                    dot={{ r: 5 }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Forecast Table */}
          <div style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>
              Three Month Revenue Projection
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
                    <th style={tableHeaderStyle}>Forecast Month</th>
                    <th style={tableHeaderStyle}>
                      Predicted Revenue
                    </th>
                    <th style={tableHeaderStyle}>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {forecastValues.map((item) => (
                    <tr key={item.month}>
                      <td style={tableCellStyle}>
                        {formatMonth(item.month)}
                      </td>

                      <td style={tableCellStyle}>
                        {formatCurrency(item.predicted)}
                      </td>

                      <td style={tableCellStyle}>
                        <span
                          style={{
                            color: "#fbbf24",
                            background: "rgba(251,191,36,0.12)",
                            padding: "5px 10px",
                            borderRadius: "20px",
                            fontSize: "11px",
                          }}
                        >
                          Projected
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Methodology */}
          <div
            style={{
              ...cardStyle,
              marginTop: "22px",
              borderColor: "rgba(251,191,36,0.2)",
            }}
          >
            <h3 style={{ color: "#fbbf24", marginTop: 0 }}>
              Forecast Methodology
            </h3>

            <p
              style={{
                color: "#94a3b8",
                fontSize: "13px",
                lineHeight: 1.8,
              }}
            >
              SalesVision uses simple linear regression on historical
              monthly revenue. The model estimates a linear trend
              and extends that trend into the next three months.
              This is a statistical baseline, not a trained machine
              learning model. It does not currently account for
              seasonality, holidays, external market conditions or
              changing business factors.
            </p>
          </div>
        </>
      )}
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

export default Forecast;
import React, { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import {
  Users,
  UserCheck,
  Repeat,
  Wallet,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { loadSalesData } from "../utils/salesData";
import { generateAnalytics } from "../utils/analytics";

const COLORS = ["#22d3ee", "#818cf8"];

function Customers() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadCustomerAnalytics();
  }, []);

  async function loadCustomerAnalytics() {
    setLoading(true);
    setError("");

    try {
      const data = await loadSalesData();
      const results = generateAnalytics(data);
      setAnalytics(results);
    } catch (err) {
      console.error("Customer Analytics Error:", err);
      setError(err.message || "Unable to load customer analytics.");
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

  const customers = analytics?.customerRevenue || [];

  const repeatCustomers = customers.filter(
    (customer) => customer.orders > 1
  );

  const oneTimeCustomers = customers.filter(
    (customer) => customer.orders === 1
  );

  const repeatRate =
    customers.length > 0
      ? (repeatCustomers.length / customers.length) * 100
      : 0;

  const averageCustomerRevenue =
    customers.length > 0
      ? analytics.totalRevenue / customers.length
      : 0;

  const customerSegments = [
    {
      name: "Repeat Customers",
      value: repeatCustomers.length,
    },
    {
      name: "One-time Customers",
      value: oneTimeCustomers.length,
    },
  ];

  const stats = [
    {
      title: "Identified Customers",
      value: customers.length.toLocaleString(),
      icon: <Users />,
      color: "#22d3ee",
    },
    {
      title: "Repeat Customers",
      value: repeatCustomers.length.toLocaleString(),
      icon: <Repeat />,
      color: "#34d399",
    },
    {
      title: "Repeat Customer Rate",
      value: `${repeatRate.toFixed(1)}%`,
      icon: <UserCheck />,
      color: "#818cf8",
    },
    {
      title: "Average Customer Revenue",
      value: formatCurrency(averageCustomerRevenue),
      icon: <Wallet />,
      color: "#fbbf24",
    },
  ];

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
          <h3>Loading Customer Analytics...</h3>
          <p style={{ color: "#94a3b8" }}>
            Analysing customer performance.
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
          <h2>Customer Analytics Error</h2>
          <p style={{ color: "#fca5a5" }}>{error}</p>

          <button onClick={loadCustomerAnalytics}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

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
            Customer Analytics
          </h1>

          <p style={{ color: "#94a3b8", marginTop: "8px" }}>
            Understand customer behaviour, loyalty and revenue.
          </p>
        </div>

        <button
          onClick={loadCustomerAnalytics}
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
          gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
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
              Based on identified customers
            </span>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
          gap: "20px",
          marginBottom: "22px",
        }}
      >
        {/* Top Customers */}
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>
            Top 10 Customers by Revenue
          </h3>

          <p style={{ color: "#94a3b8", fontSize: "13px" }}>
            Highest revenue-generating customers.
          </p>

          <div style={{ width: "100%", height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={customers.slice(0, 10)}
                layout="vertical"
                margin={{ left: 15, right: 20 }}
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
                  dataKey="customerID"
                  width={85}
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

        {/* Customer Segments */}
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>
            Customer Segments
          </h3>

          <p style={{ color: "#94a3b8", fontSize: "13px" }}>
            Repeat versus one-time customers.
          </p>

          {customers.length > 0 ? (
            <>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={customerSegments}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={100}
                      paddingAngle={5}
                    >
                      {customerSegments.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      contentStyle={tooltipStyle}
                    />

                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-around",
                  flexWrap: "wrap",
                  gap: "15px",
                  color: "#cbd5e1",
                  fontSize: "13px",
                }}
              >
                <span>
                  Repeat: {repeatCustomers.length.toLocaleString()}
                </span>

                <span>
                  One-time: {oneTimeCustomers.length.toLocaleString()}
                </span>
              </div>
            </>
          ) : (
            <p style={{ color: "#94a3b8" }}>
              No identified customer records available.
            </p>
          )}
        </div>
      </div>

      {/* Customer Table */}
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>
          Customer Performance
        </h3>

        <p style={{ color: "#94a3b8", fontSize: "13px" }}>
          Revenue contribution and order frequency.
        </p>

        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              minWidth: "600px",
              borderCollapse: "collapse",
            }}
          >
            <thead>
              <tr>
                <th style={tableHeaderStyle}>Customer ID</th>
                <th style={tableHeaderStyle}>Orders</th>
                <th style={tableHeaderStyle}>Units Purchased</th>
                <th style={tableHeaderStyle}>Total Revenue</th>
                <th style={tableHeaderStyle}>Customer Type</th>
              </tr>
            </thead>

            <tbody>
              {customers.slice(0, 20).map((customer) => (
                <tr key={customer.customerID}>
                  <td style={tableCellStyle}>
                    {customer.customerID}
                  </td>

                  <td style={tableCellStyle}>
                    {customer.orders.toLocaleString()}
                  </td>

                  <td style={tableCellStyle}>
                    {customer.units.toLocaleString()}
                  </td>

                  <td style={tableCellStyle}>
                    {formatCurrency(customer.revenue)}
                  </td>

                  <td style={tableCellStyle}>
                    <span
                      style={{
                        padding: "5px 9px",
                        borderRadius: "20px",
                        fontSize: "11px",
                        background:
                          customer.orders > 1
                            ? "rgba(52,211,153,0.12)"
                            : "rgba(148,163,184,0.12)",
                        color:
                          customer.orders > 1
                            ? "#34d399"
                            : "#94a3b8",
                      }}
                    >
                      {customer.orders > 1 ? "Repeat" : "One-time"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {customers.length === 0 && (
          <p style={{ color: "#94a3b8" }}>
            No identified customers found in this dataset.
          </p>
        )}
      </div>

      {/* Data Note */}
      <div
        style={{
          ...cardStyle,
          marginTop: "20px",
          borderColor: "rgba(251,191,36,0.2)",
        }}
      >
        <p style={{ color: "#fbbf24", margin: 0, fontSize: "13px" }}>
          Note: Customers without a Customer ID are excluded from
          customer-level analysis. Repeat customers are identified
          using more than one distinct invoice.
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

export default Customers;
import React, { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
} from "recharts";

import {
  FileText,
  Download,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  RefreshCw,
  AlertCircle,
  FileSpreadsheet,
} from "lucide-react";

import { loadSalesData } from "../utils/salesData";
import { generateAnalytics } from "../utils/analytics";

function Reports() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports() {
    setLoading(true);
    setError("");

    try {
      const data = await loadSalesData();
      setAnalytics(generateAnalytics(data));
    } catch (err) {
      console.error("Reports Error:", err);
      setError(err.message || "Unable to load reports.");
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

  function downloadCSV(filename, rows) {
    if (!rows || rows.length === 0) {
      alert("No data available to export.");
      return;
    }

    const headers = Object.keys(rows[0]);

    const escapeCSV = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) =>
        headers.map((header) => escapeCSV(row[header])).join(",")
      ),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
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
          <h3>Preparing Reports...</h3>
          <p style={{ color: "#94a3b8" }}>
            Generating business performance reports.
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
          <h2>Reports Error</h2>
          <p style={{ color: "#fca5a5" }}>{error}</p>

          <button onClick={loadReports}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const {
    totalRevenue,
    totalOrders,
    totalCustomers,
    totalProducts,
    totalUnits,
    averageOrderValue,
    monthlyRevenue,
    productRevenue,
    countryRevenue,
  } = analytics;

  const summaryStats = [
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
  ];

  const monthlyReport = monthlyRevenue.map((item) => ({
    month: formatMonth(item.month),
    revenue: item.revenue.toFixed(2),
    orders: "",
  }));

  const productReport = productRevenue.map((item) => ({
    productCode: item.stockCode,
    description: item.description,
    unitsSold: item.quantity,
    revenue: item.revenue.toFixed(2),
  }));

  const countryReport = countryRevenue.map((item) => ({
    country: item.country,
    revenue: item.revenue.toFixed(2),
    revenueShare:
      totalRevenue > 0
        ? ((item.revenue / totalRevenue) * 100).toFixed(2) + "%"
        : "0%",
  }));

  const businessSummary = [
    { metric: "Total Revenue", value: totalRevenue.toFixed(2) },
    { metric: "Total Orders", value: totalOrders },
    { metric: "Total Customers", value: totalCustomers },
    { metric: "Total Products", value: totalProducts },
    { metric: "Total Units Sold", value: totalUnits },
    {
      metric: "Average Order Value",
      value: averageOrderValue.toFixed(2),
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
            Business Reports
          </h1>

          <p style={{ color: "#94a3b8", marginTop: "8px" }}>
            Generate, analyse and export business performance reports.
          </p>
        </div>

        <button
          onClick={loadReports}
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
          Refresh Reports
        </button>
      </div>

      {/* Summary Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
          gap: "17px",
          marginBottom: "22px",
        }}
      >
        {summaryStats.map((stat) => (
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

      {/* Export Reports */}
      <div style={{ ...cardStyle, marginBottom: "22px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "20px",
          }}
        >
          <FileSpreadsheet color="#22d3ee" size={25} />
          <h3 style={{ margin: 0 }}>Export Reports</h3>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))",
            gap: "15px",
          }}
        >
          {[
            {
              title: "Business Summary",
              description: "Export overall business KPIs.",
              filename: "salesvision-business-summary.csv",
              data: businessSummary,
            },
            {
              title: "Monthly Revenue",
              description: "Export month-wise revenue.",
              filename: "salesvision-monthly-revenue.csv",
              data: monthlyReport,
            },
            {
              title: "Product Performance",
              description: "Export all product performance.",
              filename: "salesvision-product-report.csv",
              data: productReport,
            },
            {
              title: "Country Performance",
              description: "Export country-wise revenue.",
              filename: "salesvision-country-report.csv",
              data: countryReport,
            },
          ].map((report) => (
            <div
              key={report.title}
              style={{
                padding: "18px",
                background: "#0b1220",
                border: "1px solid rgba(148,163,184,0.12)",
                borderRadius: "12px",
              }}
            >
              <FileText color="#22d3ee" size={22} />

              <h4>{report.title}</h4>

              <p
                style={{
                  color: "#94a3b8",
                  fontSize: "12px",
                  minHeight: "35px",
                }}
              >
                {report.description}
              </p>

              <button
                onClick={() =>
                  downloadCSV(report.filename, report.data)
                }
                style={buttonStyle}
              >
                <Download size={15} />
                Download CSV
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      <div style={{ ...cardStyle, marginBottom: "22px" }}>
        <h3 style={{ marginTop: 0 }}>
          Monthly Revenue Report
        </h3>

        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyRevenue}>
              <defs>
                <linearGradient
                  id="reportRevenueGradient"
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
                fill="url(#reportRevenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Products */}
      <div style={{ ...cardStyle, marginBottom: "22px" }}>
        <h3 style={{ marginTop: 0 }}>
          Top 5 Products by Revenue
        </h3>

        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={productRevenue.slice(0, 5)}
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
                dataKey="stockCode"
                width={85}
                stroke="#94a3b8"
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

      {/* Top Countries */}
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>
          Top 5 Countries by Revenue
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
                <th style={tableHeaderStyle}>Revenue Share</th>
              </tr>
            </thead>

            <tbody>
              {countryReport.slice(0, 5).map((item) => (
                <tr key={item.country}>
                  <td style={tableCellStyle}>
                    {item.country}
                  </td>

                  <td style={tableCellStyle}>
                    {formatCurrency(Number(item.revenue))}
                  </td>

                  <td style={tableCellStyle}>
                    {item.revenueShare}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p
        style={{
          color: "#64748b",
          fontSize: "12px",
          marginTop: "20px",
        }}
      >
        Reports are generated from the currently active dataset.
        Revenue values are in GBP (£).
      </p>
    </div>
  );
}

const buttonStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  width: "100%",
  padding: "11px",
  background: "rgba(34,211,238,0.12)",
  color: "#22d3ee",
  border: "1px solid rgba(34,211,238,0.2)",
  borderRadius: "8px",
  cursor: "pointer",
};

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

export default Reports;
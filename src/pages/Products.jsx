import React, { useEffect, useMemo, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import {
  Package,
  DollarSign,
  ShoppingBasket,
  TrendingUp,
  Search,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { loadSalesData } from "../utils/salesData";
import { generateAnalytics } from "../utils/analytics";

function Products() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadProductAnalytics();
  }, []);

  async function loadProductAnalytics() {
    setLoading(true);
    setError("");

    try {
      const data = await loadSalesData();
      const results = generateAnalytics(data);
      setAnalytics(results);
    } catch (err) {
      console.error("Product Analytics Error:", err);
      setError(err.message || "Unable to load product analytics.");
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

  const products = analytics?.productRevenue || [];

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return products;

    return products.filter((product) =>
      `${product.stockCode} ${product.description}`
        .toLowerCase()
        .includes(query)
    );
  }, [products, search]);

  const totalProductUnits = analytics?.totalUnits || 0;

  const topProduct = products[0] || null;

  const stats = [
    {
      title: "Total Products",
      value: products.length.toLocaleString(),
      icon: <Package />,
      color: "#22d3ee",
    },
    {
      title: "Total Units Sold",
      value: totalProductUnits.toLocaleString(),
      icon: <ShoppingBasket />,
      color: "#34d399",
    },
    {
      title: "Product Revenue",
      value: formatCurrency(analytics?.totalRevenue),
      icon: <DollarSign />,
      color: "#818cf8",
    },
    {
      title: "Top Product Revenue",
      value: formatCurrency(topProduct?.revenue || 0),
      icon: <TrendingUp />,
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
          <h3>Loading Product Analytics...</h3>
          <p style={{ color: "#94a3b8" }}>
            Analysing product performance.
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
          <h2>Product Analytics Error</h2>
          <p style={{ color: "#fca5a5" }}>{error}</p>

          <button onClick={loadProductAnalytics}>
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
            Product Analytics
          </h1>

          <p style={{ color: "#94a3b8", marginTop: "8px" }}>
            Track product revenue, sales volume and performance.
          </p>
        </div>

        <button
          onClick={loadProductAnalytics}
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
              Active dataset
            </span>
          </div>
        ))}
      </div>

      {/* Top Products Chart */}
      <div style={{ ...cardStyle, marginBottom: "22px" }}>
        <h3 style={{ marginTop: 0 }}>
          Top 10 Products by Revenue
        </h3>

        <p style={{ color: "#94a3b8", fontSize: "13px" }}>
          Products generating the highest revenue.
        </p>

        {products.length > 0 ? (
          <div style={{ width: "100%", height: 390 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={products.slice(0, 10)}
                layout="vertical"
                margin={{ left: 15, right: 25 }}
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
                  width={90}
                  stroke="#94a3b8"
                  tick={{ fontSize: 11 }}
                />

                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [
                    formatCurrency(value),
                    "Revenue",
                  ]}
                  labelFormatter={(label) => `Product: ${label}`}
                />

                <Bar
                  dataKey="revenue"
                  fill="#818cf8"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p style={{ color: "#94a3b8" }}>
            No product records found.
          </p>
        )}
      </div>

      {/* Product Table */}
      <div style={cardStyle}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
            marginBottom: "20px",
          }}
        >
          <div>
            <h3 style={{ margin: 0 }}>
              Product Performance
            </h3>

            <p style={{ color: "#94a3b8", fontSize: "13px" }}>
              Search and explore product performance.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "#0b1220",
              border: "1px solid #263449",
              borderRadius: "9px",
              padding: "10px 13px",
            }}
          >
            <Search size={17} color="#94a3b8" />

            <input
              type="text"
              placeholder="Search product..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#e2e8f0",
                width: "180px",
              }}
            />
          </div>
        </div>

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
                <th style={tableHeaderStyle}>Product Code</th>
                <th style={tableHeaderStyle}>Description</th>
                <th style={tableHeaderStyle}>Units Sold</th>
                <th style={tableHeaderStyle}>Total Revenue</th>
                <th style={tableHeaderStyle}>Revenue Share</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.slice(0, 50).map((product) => {
                const revenueShare =
                  analytics.totalRevenue > 0
                    ? (product.revenue / analytics.totalRevenue) * 100
                    : 0;

                return (
                  <tr key={product.stockCode}>
                    <td style={tableCellStyle}>
                      {product.stockCode}
                    </td>

                    <td
                      style={{
                        ...tableCellStyle,
                        maxWidth: "260px",
                      }}
                    >
                      {product.description}
                    </td>

                    <td style={tableCellStyle}>
                      {product.quantity.toLocaleString()}
                    </td>

                    <td style={tableCellStyle}>
                      {formatCurrency(product.revenue)}
                    </td>

                    <td style={tableCellStyle}>
                      {revenueShare.toFixed(2)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p
          style={{
            color: "#64748b",
            fontSize: "12px",
            marginTop: "15px",
          }}
        >
          Showing {Math.min(filteredProducts.length, 50)} of{" "}
          {filteredProducts.length.toLocaleString()} matching products.
        </p>

        {filteredProducts.length === 0 && (
          <p style={{ color: "#94a3b8" }}>
            No products match your search.
          </p>
        )}
      </div>

      {/* Top Product Insight */}
      {topProduct && (
        <div
          style={{
            ...cardStyle,
            marginTop: "20px",
            borderColor: "rgba(34,211,238,0.25)",
          }}
        >
          <h3 style={{ color: "#22d3ee", marginTop: 0 }}>
            Top Performing Product
          </h3>

          <h2>{topProduct.description}</h2>

          <p style={{ color: "#94a3b8" }}>
            Product Code: {topProduct.stockCode}
          </p>

          <p style={{ color: "#34d399" }}>
            Revenue: {formatCurrency(topProduct.revenue)}
          </p>

          <p style={{ color: "#94a3b8" }}>
            Units Sold: {topProduct.quantity.toLocaleString()}
          </p>
        </div>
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

export default Products;
import React, { useEffect, useState } from "react";
import { loadSalesData } from "../utils/salesData";

function DataTest() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const result = await loadSalesData();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return <div className="page-content">Loading Excel dataset...</div>;
  }

  if (error) {
    return <div className="page-content">Error: {error}</div>;
  }

  const totalRevenue = data.reduce(
    (sum, row) => sum + row.revenue,
    0
  );

  return (
    <div className="page-content">
      <h1>Dataset Verification</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <p className="stat-title">Clean Transactions</p>
          <h2 className="stat-value">{data.length.toLocaleString("en-IN")}</h2>
        </div>

        <div className="stat-card">
          <p className="stat-title">Total Revenue</p>
          <h2 className="stat-value">
            ₹{totalRevenue.toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            })}
          </h2>
        </div>
      </div>

      <div className="chart-card">
        <h2>First 20 Transactions</h2>

        <div className="table-container">
          <table className="sales-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Revenue</th>
                <th>Country</th>
              </tr>
            </thead>

            <tbody>
              {data.slice(0, 20).map((row, index) => (
                <tr key={index}>
                  <td>{row.invoiceNo}</td>
                  <td>{row.description}</td>
                  <td>{row.quantity}</td>
                  <td>{row.unitPrice}</td>
                  <td>{row.revenue.toFixed(2)}</td>
                  <td>{row.country}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default DataTest;
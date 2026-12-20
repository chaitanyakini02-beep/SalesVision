import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";

import {
  Database,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  ShieldCheck,
  FileWarning,
  Activity,
} from "lucide-react";

import { getDataset } from "../utils/database";

const FILE_PATH = "/data/Online%20Retail.xlsx";
const STORAGE_KEY = "salesVisionData";

function DataQuality() {
  const [quality, setQuality] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [source, setSource] = useState("");

  useEffect(() => {
    analyseDataset();
  }, []);

  function getValue(row, ...names) {
    const keys = Object.keys(row);
    const keyMap = new Map(
      keys.map((key) => [key.trim().toLowerCase(), key])
    );

    for (const name of names) {
      const key = keyMap.get(name.toLowerCase());

      if (key !== undefined) {
        return row[key];
      }
    }

    return null;
  }

  async function loadRawDataset() {
    // 1. IndexedDB
    try {
      const savedDataset = await getDataset();

      if (savedDataset?.rows?.length) {
        setSource("Uploaded Dataset (IndexedDB)");
        return savedDataset.rows;
      }
    } catch (err) {
      console.warn("IndexedDB unavailable:", err);
    }

    // 2. Legacy localStorage
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed?.rows) && parsed.rows.length) {
          setSource("Previous Uploaded Dataset");
          return parsed.rows;
        }
      }
    } catch (err) {
      console.warn("Legacy storage unavailable:", err);
    }

    // 3. Default Excel dataset
    const response = await fetch(FILE_PATH);

    if (!response.ok) {
      throw new Error(
        "Dataset not found. Please upload an Excel or CSV file."
      );
    }

    const buffer = await response.arrayBuffer();

    const workbook = XLSX.read(buffer, {
      type: "array",
      cellDates: true,
    });

    const worksheet = workbook.Sheets[workbook.SheetNames[0]];

    const rows = XLSX.utils.sheet_to_json(worksheet, {
      defval: null,
    });

    setSource("Default Online Retail Dataset");

    return rows;
  }

  async function analyseDataset() {
    setLoading(true);
    setError("");

    try {
      const rows = await loadRawDataset();

      if (!Array.isArray(rows) || rows.length === 0) {
        throw new Error("The selected dataset is empty.");
      }

      let missingCustomer = 0;
      let missingDescription = 0;
      let invalidQuantity = 0;
      let invalidPrice = 0;
      let cancelledTransactions = 0;
      let validRows = 0;
      let invalidRows = 0;
      let duplicateKeys = 0;

      const seenTransactions = new Set();

      for (const row of rows) {
        const invoice = String(
          getValue(row, "InvoiceNo", "Invoice", "OrderID") ?? ""
        ).trim();

        const stockCode = String(
          getValue(row, "StockCode", "Stock Code", "ProductCode") ?? ""
        ).trim();

        const description = getValue(
          row,
          "Description",
          "Product",
          "ProductName"
        );

        const customerID = getValue(
          row,
          "CustomerID",
          "CustomerId",
          "Customer ID"
        );

        const quantity = Number(
          getValue(row, "Quantity", "Qty", "Units")
        );

        const unitPrice = Number(
          getValue(row, "UnitPrice", "Unit Price", "Price")
        );

        const invoiceDate = getValue(
          row,
          "InvoiceDate",
          "Invoice Date",
          "Date",
          "OrderDate"
        );

        // Missing values
        if (
          customerID === null ||
          customerID === undefined ||
          String(customerID).trim() === ""
        ) {
          missingCustomer++;
        }

        if (
          description === null ||
          description === undefined ||
          String(description).trim() === ""
        ) {
          missingDescription++;
        }

        // Invalid values
        const quantityInvalid =
          !Number.isFinite(quantity) || quantity <= 0;

        const priceInvalid =
          !Number.isFinite(unitPrice) || unitPrice <= 0;

        if (quantityInvalid) invalidQuantity++;
        if (priceInvalid) invalidPrice++;

        // Cancellation records
        if (
          invoice.toUpperCase().startsWith("C") ||
          (Number.isFinite(quantity) && quantity < 0)
        ) {
          cancelledTransactions++;
        }

        // Duplicate transaction key
        if (invoice && stockCode) {
          const key = [
            invoice,
            stockCode,
            quantity,
            unitPrice,
          ].join("|");

          if (seenTransactions.has(key)) {
            duplicateKeys++;
          } else {
            seenTransactions.add(key);
          }
        }

        // Validity check
        const date = new Date(invoiceDate);

        const dateInvalid =
          !invoiceDate || Number.isNaN(date.getTime());

        const rowInvalid =
          !invoice ||
          !stockCode ||
          quantityInvalid ||
          priceInvalid ||
          dateInvalid ||
          invoice.toUpperCase().startsWith("C");

        if (rowInvalid) {
          invalidRows++;
        } else {
          validRows++;
        }
      }

      const totalRows = rows.length;

      const qualityScore =
        totalRows > 0
          ? (validRows / totalRows) * 100
          : 0;

      setQuality({
        totalRows,
        validRows,
        invalidRows,
        missingCustomer,
        missingDescription,
        invalidQuantity,
        invalidPrice,
        cancelledTransactions,
        duplicateKeys,
        qualityScore,
      });
    } catch (err) {
      console.error("Data Quality Error:", err);
      setError(err.message || "Unable to analyse dataset.");
    } finally {
      setLoading(false);
    }
  }

  const cardStyle = {
    background: "rgba(16,26,44,0.88)",
    border: "1px solid rgba(148,163,184,0.13)",
    borderRadius: "16px",
    padding: "22px",
  };

  if (loading) {
    return (
      <div className="page-content">
        <div style={{ ...cardStyle, textAlign: "center" }}>
          <RefreshCw size={30} color="#22d3ee" />
          <h3>Analysing Dataset Quality...</h3>
          <p style={{ color: "#94a3b8" }}>
            Checking records, missing values and duplicates.
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-content">
        <div style={cardStyle}>
          <AlertTriangle color="#f87171" size={30} />
          <h2>Data Quality Error</h2>
          <p style={{ color: "#fca5a5" }}>{error}</p>

          <button onClick={analyseDataset}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const metrics = [
    {
      title: "Missing Customer IDs",
      value: quality.missingCustomer,
      icon: <Database />,
      color: "#fbbf24",
    },
    {
      title: "Missing Descriptions",
      value: quality.missingDescription,
      icon: <FileWarning />,
      color: "#818cf8",
    },
    {
      title: "Invalid Quantities",
      value: quality.invalidQuantity,
      icon: <XCircle />,
      color: "#f87171",
    },
    {
      title: "Invalid Prices",
      value: quality.invalidPrice,
      icon: <AlertTriangle />,
      color: "#fb923c",
    },
    {
      title: "Cancelled Transactions",
      value: quality.cancelledTransactions,
      icon: <Activity />,
      color: "#c084fc",
    },
    {
      title: "Duplicate Transaction Keys",
      value: quality.duplicateKeys,
      icon: <FileWarning />,
      color: "#60a5fa",
    },
  ];

  const qualityColor =
    quality.qualityScore >= 90
      ? "#34d399"
      : quality.qualityScore >= 70
        ? "#fbbf24"
        : "#f87171";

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
            Data Quality
          </h1>

          <p style={{ color: "#94a3b8", marginTop: "8px" }}>
            Monitor data accuracy, completeness and consistency.
          </p>
        </div>

        <button
          onClick={analyseDataset}
          style={buttonStyle}
        >
          <RefreshCw size={16} />
          Refresh Analysis
        </button>
      </div>

      {/* Dataset Information */}
      <div style={{ ...cardStyle, marginBottom: "22px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <Database color="#22d3ee" size={25} />

          <div>
            <h3 style={{ margin: 0 }}>Active Dataset</h3>

            <p
              style={{
                color: "#94a3b8",
                margin: "6px 0 0",
                fontSize: "13px",
              }}
            >
              {source}
            </p>
          </div>
        </div>
      </div>

      {/* Quality Score */}
      <div style={{ ...cardStyle, marginBottom: "22px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
          }}
        >
          <div>
            <h3 style={{ marginTop: 0 }}>
              Overall Data Quality Score
            </h3>

            <p style={{ color: "#94a3b8", fontSize: "13px" }}>
              Based on records passing the current validity checks.
            </p>

            <h1
              style={{
                fontSize: "42px",
                color: qualityColor,
                margin: "15px 0",
              }}
            >
              {quality.qualityScore.toFixed(2)}%
            </h1>

            <p style={{ color: "#94a3b8", fontSize: "13px" }}>
              {quality.validRows.toLocaleString()} valid records out
              of {quality.totalRows.toLocaleString()} total records.
            </p>
          </div>

          <ShieldCheck
            size={65}
            color={qualityColor}
          />
        </div>

        <div
          style={{
            width: "100%",
            height: "12px",
            background: "#263449",
            borderRadius: "20px",
            overflow: "hidden",
            marginTop: "15px",
          }}
        >
          <div
            style={{
              width: `${quality.qualityScore}%`,
              height: "100%",
              background: qualityColor,
              borderRadius: "20px",
              transition: "width 0.5s ease",
            }}
          />
        </div>
      </div>

      {/* Dataset Summary */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
          gap: "17px",
          marginBottom: "22px",
        }}
      >
        <div style={cardStyle}>
          <Database color="#22d3ee" size={24} />

          <p style={labelStyle}>Total Records</p>

          <h2>{quality.totalRows.toLocaleString()}</h2>
        </div>

        <div style={cardStyle}>
          <CheckCircle color="#34d399" size={24} />

          <p style={labelStyle}>Valid Records</p>

          <h2 style={{ color: "#34d399" }}>
            {quality.validRows.toLocaleString()}
          </h2>
        </div>

        <div style={cardStyle}>
          <XCircle color="#f87171" size={24} />

          <p style={labelStyle}>Invalid Records</p>

          <h2 style={{ color: "#f87171" }}>
            {quality.invalidRows.toLocaleString()}
          </h2>
        </div>
      </div>

      {/* Quality Metrics */}
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>
          Data Quality Checks
        </h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))",
            gap: "16px",
            marginTop: "20px",
          }}
        >
          {metrics.map((metric) => (
            <div
              key={metric.title}
              style={{
                padding: "18px",
                background: "#0b1220",
                border: "1px solid rgba(148,163,184,0.12)",
                borderRadius: "12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    color: "#94a3b8",
                    fontSize: "13px",
                  }}
                >
                  {metric.title}
                </span>

                <span style={{ color: metric.color }}>
                  {metric.icon}
                </span>
              </div>

              <h2
                style={{
                  fontSize: "25px",
                  margin: "17px 0 0",
                }}
              >
                {metric.value.toLocaleString()}
              </h2>
            </div>
          ))}
        </div>
      </div>

      {/* Information */}
      <div
        style={{
          ...cardStyle,
          marginTop: "22px",
          borderColor: "rgba(251,191,36,0.2)",
        }}
      >
        <h3 style={{ color: "#fbbf24", marginTop: 0 }}>
          Data Quality Notes
        </h3>

        <ul
          style={{
            color: "#94a3b8",
            fontSize: "13px",
            lineHeight: 2,
            paddingLeft: "20px",
          }}
        >
          <li>
            Missing Customer IDs are counted separately and do not
            automatically make a sales row invalid.
          </li>

          <li>
            Missing product descriptions are counted as completeness
            issues.
          </li>

          <li>
            Cancelled invoices and non-positive quantities are
            excluded from valid records.
          </li>

          <li>
            Duplicate transaction keys are based on invoice number,
            stock code, quantity and unit price. They are potential
            duplicates, not proof of duplicate records.
          </li>

          <li>
            The quality score measures row validity, not every
            possible data-quality dimension.
          </li>
        </ul>
      </div>
    </div>
  );
}

const labelStyle = {
  color: "#94a3b8",
  fontSize: "13px",
  marginTop: "15px",
};

const buttonStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "11px 16px",
  background: "rgba(34,211,238,0.12)",
  color: "#22d3ee",
  border: "1px solid rgba(34,211,238,0.2)",
  borderRadius: "9px",
  cursor: "pointer",
};

export default DataQuality; 
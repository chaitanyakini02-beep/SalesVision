import React, { useEffect, useRef, useState } from "react";
import * as XLSX from "xlsx";
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  Trash2,
  Download,
  RefreshCw,
  Database,
  FileText,
  X,
} from "lucide-react";

import {
  saveDataset,
  getDataset,
  deleteDataset,
} from "../utils/database";

import { clearSalesDataCache } from "../utils/salesData";

function Upload() {
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState([]);
  const [allRows, setAllRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [savedInfo, setSavedInfo] = useState(null);

  useEffect(() => {
    loadSavedDataset();
  }, []);

  async function loadSavedDataset() {
    try {
      const saved = await getDataset();

      if (saved) {
        setSavedInfo(saved);
      }
    } catch (error) {
      console.error("Dataset loading error:", error);
      showMessage("Unable to load saved dataset.", "error");
    }
  }

  function showMessage(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  async function processFile(selectedFile) {
    if (!selectedFile) return;

    const extension = selectedFile.name
      .split(".")
      .pop()
      .toLowerCase();

    if (!["xlsx", "xls", "csv"].includes(extension)) {
      showMessage(
        "Please upload an Excel or CSV file.",
        "error"
      );
      return;
    }

    setLoading(true);
    setMessage("");
    setFile(selectedFile);

    try {
      const buffer = await selectedFile.arrayBuffer();

      const workbook = XLSX.read(buffer, {
        type: "array",
        cellDates: true,
      });

      const worksheet =
        workbook.Sheets[workbook.SheetNames[0]];

      const rows = XLSX.utils.sheet_to_json(worksheet, {
        defval: null,
        raw: false,
      });

      if (!rows.length) {
        throw new Error("The selected file contains no records.");
      }

      const fileColumns = Object.keys(rows[0]);

      setAllRows(rows);
      setColumns(fileColumns);
      setPreview(rows.slice(0, 20));

      showMessage(
        `${rows.length.toLocaleString()} records loaded successfully.`,
        "success"
      );

    } catch (error) {
      console.error("File processing error:", error);

      showMessage(
        error.message || "Unable to read this file.",
        "error"
      );

      setFile(null);
      setAllRows([]);
      setPreview([]);
      setColumns([]);

    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      processFile(selectedFile);
    }

    event.target.value = "";
  }

  function handleDrop(event) {
    event.preventDefault();

    const selectedFile = event.dataTransfer.files?.[0];

    if (selectedFile) {
      processFile(selectedFile);
    }
  }

  async function saveData() {
    if (!allRows.length || !file) {
      showMessage("Please select a dataset first.", "error");
      return;
    }

    setLoading(true);

    try {
      const dataset = {
        fileName: file.name,
        uploadedAt: new Date().toISOString(),
        rows: allRows,
      };

      await saveDataset(dataset);

      // Remove the previous localStorage dataset
      // after IndexedDB successfully saves the new one.
      localStorage.removeItem("salesVisionData");

      // Clear old analytics cache
      clearSalesDataCache();

      setSavedInfo({
        id: "activeDataset",
        ...dataset,
      });

      showMessage(
        "Dataset saved and activated successfully!",
        "success"
      );

    } catch (error) {
      console.error("Dataset save error:", error);

      showMessage(
        error.message ||
          "Unable to save dataset. Check available browser storage.",
        "error"
      );

    } finally {
      setLoading(false);
    }
  }

  async function removeDataset() {
    const confirmed = window.confirm(
      "Delete the uploaded dataset? SalesVision will use the default Excel dataset."
    );

    if (!confirmed) return;

    setLoading(true);

    try {
      await deleteDataset();

      localStorage.removeItem("salesVisionData");

      clearSalesDataCache();

      setSavedInfo(null);
      setFile(null);
      setAllRows([]);
      setPreview([]);
      setColumns([]);

      showMessage(
        "Dataset deleted. Default dataset is now active.",
        "success"
      );

    } catch (error) {
      console.error("Dataset deletion error:", error);

      showMessage(
        "Unable to delete the dataset.",
        "error"
      );

    } finally {
      setLoading(false);
    }
  }

  function downloadTemplate() {
    const template = [
      {
        InvoiceNo: "INV-1001",
        StockCode: "PROD-001",
        Description: "Sample Product",
        Quantity: 5,
        InvoiceDate: "2026-01-15",
        UnitPrice: 20,
        CustomerID: "CUST-001",
        Country: "United Kingdom",
      },
      {
        InvoiceNo: "INV-1002",
        StockCode: "PROD-002",
        Description: "Another Product",
        Quantity: 3,
        InvoiceDate: "2026-01-16",
        UnitPrice: 35,
        CustomerID: "CUST-002",
        Country: "France",
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(template);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Sales Data"
    );

    XLSX.writeFile(
      workbook,
      "SalesVision_Template.xlsx"
    );
  }

  function clearPreview() {
    setFile(null);
    setAllRows([]);
    setPreview([]);
    setColumns([]);
    setMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const missingValues = allRows.reduce((total, row) => {
    return (
      total +
      columns.filter(
        (column) =>
          row[column] === null ||
          row[column] === undefined ||
          String(row[column]).trim() === ""
      ).length
    );
  }, 0);

  const duplicateCount =
    allRows.length -
    new Set(allRows.map((row) => JSON.stringify(row))).size;

  const cardStyle = {
    background: "rgba(16, 26, 44, 0.88)",
    border: "1px solid rgba(148, 163, 184, 0.13)",
    borderRadius: "16px",
    padding: "24px",
  };

  const buttonStyle = {
    border: "none",
    borderRadius: "9px",
    padding: "11px 17px",
    fontWeight: 600,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
  };

  return (
    <div className="page-content">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "26px",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "28px" }}>
            Upload Data
          </h1>

          <p style={{ color: "#94a3b8", marginTop: "8px" }}>
            Import your business sales dataset into SalesVision.
          </p>
        </div>

        <button
          onClick={downloadTemplate}
          style={{
            ...buttonStyle,
            background: "rgba(34, 211, 238, 0.12)",
            color: "#22d3ee",
          }}
        >
          <Download size={17} />
          Download Template
        </button>
      </div>

      {message && (
        <div
          style={{
            ...cardStyle,
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "22px",
            padding: "15px 18px",
            borderColor:
              messageType === "error"
                ? "rgba(248,113,113,0.4)"
                : "rgba(34,211,238,0.3)",
          }}
        >
          {messageType === "error" ? (
            <AlertCircle color="#f87171" size={21} />
          ) : (
            <CheckCircle color="#22d3ee" size={21} />
          )}

          <span
            style={{
              color:
                messageType === "error"
                  ? "#fca5a5"
                  : "#a5f3fc",
            }}
          >
            {message}
          </span>
        </div>
      )}

      {/* Active Dataset */}
      {savedInfo && (
        <div
          style={{
            ...cardStyle,
            marginBottom: "22px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
          }}
        >
          <div style={{ display: "flex", gap: "14px" }}>
            <Database color="#22d3ee" size={35} />

            <div>
              <h3 style={{ margin: "0 0 6px" }}>
                Active Dataset
              </h3>

              <p
                style={{
                  margin: 0,
                  color: "#94a3b8",
                  fontSize: "13px",
                }}
              >
                {savedInfo.fileName} ·{" "}
                {savedInfo.rows?.length?.toLocaleString()} records
              </p>
            </div>
          </div>

          <button
            onClick={removeDataset}
            disabled={loading}
            style={{
              ...buttonStyle,
              background: "rgba(248,113,113,0.12)",
              color: "#f87171",
            }}
          >
            <Trash2 size={16} />
            Delete Dataset
          </button>
        </div>
      )}

      {/* Upload Area */}
      <div
        style={{
          ...cardStyle,
          textAlign: "center",
          padding: "48px 20px",
          border: "1px dashed rgba(34,211,238,0.4)",
          background: "rgba(15,30,50,0.55)",
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        <UploadCloud
          size={48}
          color="#22d3ee"
          style={{ marginBottom: "18px" }}
        />

        <h2>Upload Your Sales Dataset</h2>

        <p style={{ color: "#94a3b8" }}>
          Drag and drop your Excel or CSV file here.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileChange}
          style={{ display: "none" }}
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          style={{
            ...buttonStyle,
            background: "#0891b2",
            color: "#fff",
            padding: "13px 23px",
            marginTop: "12px",
          }}
        >
          <FileSpreadsheet size={18} />
          Choose File
        </button>

        <p
          style={{
            color: "#64748b",
            fontSize: "12px",
            marginTop: "18px",
          }}
        >
          Supported formats: XLSX, XLS and CSV
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div
          style={{
            ...cardStyle,
            marginTop: "22px",
            textAlign: "center",
            color: "#22d3ee",
          }}
        >
          <RefreshCw size={22} />
          <p>Processing dataset...</p>
        </div>
      )}

      {/* Preview */}
      {file && !loading && (
        <>
          <div style={{ ...cardStyle, marginTop: "22px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "15px",
              }}
            >
              <div style={{ display: "flex", gap: "12px" }}>
                <FileText color="#22d3ee" size={30} />

                <div>
                  <h3 style={{ margin: 0 }}>{file.name}</h3>

                  <p style={{ color: "#94a3b8" }}>
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                    {" · "}
                    {allRows.length.toLocaleString()} records
                  </p>
                </div>
              </div>

              <button
                onClick={clearPreview}
                style={{
                  ...buttonStyle,
                  background: "rgba(148,163,184,0.1)",
                  color: "#cbd5e1",
                }}
              >
                <X size={16} />
                Clear Preview
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit,minmax(150px,1fr))",
                gap: "14px",
                marginTop: "20px",
              }}
            >
              <Stat label="Total Records" value={allRows.length} />
              <Stat label="Total Columns" value={columns.length} />
              <Stat label="Missing Values" value={missingValues} />
              <Stat label="Duplicate Rows" value={duplicateCount} />
            </div>
          </div>

          <div
            style={{
              ...cardStyle,
              marginTop: "22px",
              overflow: "hidden",
            }}
          >
            <h3>Dataset Preview</h3>

            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: "700px",
                }}
              >
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <th key={column} style={tableHeaderStyle}>
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {preview.map((row, index) => (
                    <tr key={index}>
                      {columns.map((column) => (
                        <td key={column} style={tableCellStyle}>
                          {String(row[column] ?? "—")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              onClick={saveData}
              disabled={loading}
              style={{
                ...buttonStyle,
                background: "#0891b2",
                color: "#fff",
                marginTop: "24px",
                padding: "13px 22px",
              }}
            >
              <CheckCircle size={17} />
              Save Dataset & Activate
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div
      style={{
        background: "rgba(148,163,184,0.06)",
        borderRadius: "12px",
        padding: "17px",
      }}
    >
      <span style={{ color: "#94a3b8", fontSize: "13px" }}>
        {label}
      </span>

      <h2 style={{ marginBottom: 0 }}>
        {Number(value).toLocaleString()}
      </h2>
    </div>
  );
}

const tableHeaderStyle = {
  textAlign: "left",
  padding: "13px",
  color: "#22d3ee",
  fontSize: "12px",
  borderBottom: "1px solid rgba(148,163,184,0.2)",
  whiteSpace: "nowrap",
};

const tableCellStyle = {
  padding: "13px",
  color: "#cbd5e1",
  fontSize: "13px",
  borderBottom: "1px solid rgba(148,163,184,0.08)",
  whiteSpace: "nowrap",
};

export default Upload;
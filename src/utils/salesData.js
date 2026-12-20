import * as XLSX from "xlsx";
import { getDataset } from "./database";

const FILE_PATH = "/data/Online%20Retail.xlsx";
const STORAGE_KEY = "salesVisionData";
const BATCH_SIZE = 10000;

let salesDataCache = null;
let loadingPromise = null;

// Find column names without repeatedly searching every row.
function createRowReader(row) {
  const keys = Object.keys(row);
  const keyMap = new Map(
    keys.map((key) => [key.trim().toLowerCase(), key])
  );

  return (...names) => {
    for (const name of names) {
      const matchedKey = keyMap.get(name.toLowerCase());

      if (matchedKey !== undefined) {
        return row[matchedKey];
      }
    }

    return null;
  };
}

// Process records in batches to keep the browser responsive.
async function normalizeSalesData(rawData) {
  if (!Array.isArray(rawData) || rawData.length === 0) {
    throw new Error("The dataset is empty.");
  }

  const cleanedData = [];

  for (
    let start = 0;
    start < rawData.length;
    start += BATCH_SIZE
  ) {
    const end = Math.min(
      start + BATCH_SIZE,
      rawData.length
    );

    for (let index = start; index < end; index++) {
      const row = rawData[index];
      const get = createRowReader(row);

      const invoiceNo = String(
        get(
          "InvoiceNo",
          "Invoice",
          "Invoice Number",
          "OrderID",
          "Order ID"
        ) ?? ""
      ).trim();

      const stockCode = String(
        get(
          "StockCode",
          "Stock Code",
          "ProductCode",
          "Product ID"
        ) ?? ""
      ).trim();

      const description = String(
        get(
          "Description",
          "Product",
          "ProductName",
          "Product Name"
        ) ?? "Unknown Product"
      ).trim();

      const quantity = Number(
        get("Quantity", "Qty", "Units")
      );

      const unitPrice = Number(
        get(
          "UnitPrice",
          "Unit Price",
          "Price",
          "Selling Price"
        )
      );

      const invoiceDate = get(
        "InvoiceDate",
        "Invoice Date",
        "Date",
        "OrderDate",
        "Order Date"
      );

      const customerID = get(
        "CustomerID",
        "CustomerId",
        "Customer ID",
        "Customer"
      );

      const country = String(
        get("Country", "Region", "Location") ?? "Unknown"
      ).trim();

      if (
        !invoiceNo ||
        !stockCode ||
        !Number.isFinite(quantity) ||
        !Number.isFinite(unitPrice) ||
        quantity <= 0 ||
        unitPrice <= 0 ||
        invoiceNo.toUpperCase().startsWith("C")
      ) {
        continue;
      }

      const parsedDate = new Date(invoiceDate);

      if (
        !invoiceDate ||
        Number.isNaN(parsedDate.getTime())
      ) {
        continue;
      }

      cleanedData.push({
        invoiceNo,
        stockCode,
        description: description || "Unknown Product",
        quantity,
        invoiceDate: parsedDate,
        unitPrice,
        customerID,
        country: country || "Unknown",
        revenue: quantity * unitPrice,
      });
    }

    // Give the browser time to render and respond.
    if (end < rawData.length) {
      await new Promise((resolve) =>
        setTimeout(resolve, 0)
      );
    }
  }

  if (cleanedData.length === 0) {
    throw new Error("No valid sales records found.");
  }

  return cleanedData;
}

function getLegacyUploadedData() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) return null;

    const parsedData = JSON.parse(savedData);

    return Array.isArray(parsedData?.rows)
      ? parsedData.rows
      : null;

  } catch (error) {
    console.error("Legacy dataset error:", error);
    return null;
  }
}

async function loadDefaultExcelData() {
  const response = await fetch(FILE_PATH);

  if (!response.ok) {
    throw new Error(
      "Default Excel file not found in public/data."
    );
  }

  const buffer = await response.arrayBuffer();

  const workbook = XLSX.read(buffer, {
    type: "array",
    cellDates: true,
  });

  const worksheet = workbook.Sheets[workbook.SheetNames[0]];

  const rawData = XLSX.utils.sheet_to_json(worksheet, {
    defval: null,
  });

  return normalizeSalesData(rawData);
}

export async function loadSalesData() {
  if (salesDataCache) {
    return salesDataCache;
  }

  if (loadingPromise) {
    return loadingPromise;
  }

  loadingPromise = (async () => {
    try {
      // Priority 1: IndexedDB
      const savedDataset = await getDataset();

      if (savedDataset?.rows?.length) {
        console.log("Loading from IndexedDB...");

        salesDataCache = await normalizeSalesData(
          savedDataset.rows
        );

        return salesDataCache;
      }

      // Priority 2: Previous localStorage upload
      const legacyData = getLegacyUploadedData();

      if (legacyData?.length) {
        console.log("Loading previous uploaded dataset...");

        salesDataCache = await normalizeSalesData(
          legacyData
        );

        return salesDataCache;
      }

      // Priority 3: Default Excel
      console.log("Loading default Online Retail dataset...");

      salesDataCache = await loadDefaultExcelData();

      return salesDataCache;

    } catch (error) {
      console.error("SalesVision Data Error:", error);
      throw error;

    } finally {
      loadingPromise = null;
    }
  })();

  return loadingPromise;
}

export function clearSalesDataCache() {
  salesDataCache = null;
  loadingPromise = null;
}
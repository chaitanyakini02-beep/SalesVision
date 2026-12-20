import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import Analytics from "./pages/Analytics";
import Sales from "./pages/Sales";
import Customers from "./pages/Customers";
import Products from "./pages/Products";
import Forecast from "./pages/Forecast";
import Insights from "./pages/Insights";
import Reports from "./pages/Reports";
import DataQuality from "./pages/DataQuality";
import Settings from "./pages/Settings";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Sidebar />

        <main className="main-content">
          <Navbar />

          <Routes>
            <Route path="/" element={<Dashboard />} />

            <Route path="/upload" element={<Upload />} />

            <Route path="/analytics" element={<Analytics />} />

            <Route path="/sales" element={<Sales />} />

            <Route path="/customers" element={<Customers />} />

            <Route path="/products" element={<Products />} />

            <Route path="/forecast" element={<Forecast />} />

            <Route path="/insights" element={<Insights />} />

            <Route path="/reports" element={<Reports />} />

            <Route
              path="/data-quality"
              element={<DataQuality />}
            />

            <Route path="/settings" element={<Settings />} />

            {/* Unknown URLs redirect to Dashboard */}
            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
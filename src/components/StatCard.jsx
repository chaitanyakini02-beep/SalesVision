import React from "react";

function StatCard({ title, value, change, icon, color }) {

  return (

    <div className="stat-card">

      <div className="stat-card-top">

        <div>
          <p className="stat-title">{title}</p>
          <h2 className="stat-value">{value}</h2>
        </div>

        <div className={`stat-icon ${color}`}>
          {icon}
        </div>

      </div>

      <div className="stat-bottom">

        <span className="stat-growth">
          ↑ {change}
        </span>

        <span className="stat-period">
          vs last month
        </span>

      </div>

    </div>

  );

}

export default StatCard;
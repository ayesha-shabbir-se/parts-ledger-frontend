import { useState, useEffect } from "react";
import request from "../api";
import PageHeader from "./PageHeader";
import { rs } from "../utils";

// SCREEN 3: Dashboard Overview
function Dashboard({ user }) {

    const [data, setData] = useState(null);

    // Load dashboard numbers when the screen opens
    useEffect(() => {
        request("/dashboard/get")
            .then((result) => setData(result))
            .catch((error) => alert("Error loading dashboard: " + error.message));
    }, []);

    if (!data) {
        return <p className="muted">Loading dashboard...</p>;
    }

    const maxSales = Math.max(...data.weekly.map((d) => d.sales), 1);

    return (
        <div>
            <PageHeader title="Dashboard Overview" subtitle="Monitor your shop sales, stock levels, and work orders." user={user} />

            <div className="stat-grid">
                <div className="card stat">
                    <span className="muted">Total Products</span>
                    <h2>{data.totalProducts}</h2>
                    <small className="muted">Different parts listed</small>
                </div>
                <div className="card stat">
                    <span className="muted">Available Stock</span>
                    <h2>{data.availableStock}</h2>
                    <small className="muted">Units on shelves</small>
                </div>
                <div className="card stat">
                    <span className="muted">Low Stock Alert</span>
                    <h2>{data.lowStock}</h2>
                    <small className={data.lowStock > 0 ? "bad" : "muted"}>
                        {data.lowStock > 0 ? "Action required" : "All good"}
                    </small>
                </div>
                <div className="card stat">
                    <span className="muted">Today's Sales</span>
                    <h2>{rs(data.todaySales)}</h2>
                    <small className="muted">From POS billing</small>
                </div>
            </div>

            <div className="two-col">
                <div className="card">
                    <h3>Sales Overview</h3>
                    <p className="muted small">Last 7 days</p>
                    <div className="bar-chart">
                        {data.weekly.map((d, index) => (
                            <div className="bar-col" key={index} title={rs(d.sales)}>
                                <div className="bar" style={{ height: (d.sales / maxSales) * 100 + "%" }}></div>
                                <span>{d.day}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card">
                    <h3>Top Selling Parts</h3>
                    {data.topSelling.length === 0 && (
                        <p className="muted small">No sales yet. Create an invoice in POS Billing.</p>
                    )}
                    {data.topSelling.map((part, index) => (
                        <div className="top-row" key={part._id}>
                            <span className="rank">{index + 1}</span>
                            <div>
                                <strong>{part._id}</strong>
                                <small className="muted">{part.qty} sold</small>
                            </div>
                            <strong>{rs(part.revenue)}</strong>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;

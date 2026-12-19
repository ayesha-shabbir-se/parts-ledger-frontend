import { useState, useEffect } from "react";
import request from "../api";
import PageHeader from "./PageHeader";
import { rs, downloadCSV } from "../utils";

// SCREEN 8: Reports & Analytics
function Reports({ user }) {

    const [data, setData] = useState(null);
    const [period, setPeriod] = useState("monthly");

    // Load report numbers
    const getReports = () => {
        request("/reports/get?period=" + period)
            .then((result) => setData(result))
            .catch((error) => alert("Error loading reports: " + error.message));
    };

    useEffect(() => {
        getReports();
    }, [period]);

    // DOWNLOAD REPORTS (CSV opens in Excel)
    const downloadSales = async () => {
        const invoices = await request("/invoices/getAll");
        downloadCSV("sales-report.csv", [
            ["Invoice", "Date", "Customer", "Payment", "Subtotal", "Discount", "Tax", "Total"],
            ...invoices.map((i) => [i.invoiceNo, new Date(i.createdAt).toLocaleDateString(), i.customerName, i.paymentMethod, i.subtotal, i.discount, i.tax, i.total])
        ]);
    };

    const downloadInventory = async () => {
        const parts = await request("/parts/getAll");
        downloadCSV("inventory-valuation.csv", [
            ["SKU", "Part", "Category", "Stock Qty", "Purchase Price", "Stock Value"],
            ...parts.map((p) => [p.sku, p.name, p.category, p.stockQty, p.purchasePrice, p.stockQty * p.purchasePrice])
        ]);
    };

    const downloadWorkshop = async () => {
        const jobs = await request("/jobs/getAll");
        downloadCSV("workshop-summary.csv", [
            ["Job", "Customer", "Vehicle", "Problem", "Mechanic", "Cost", "Status"],
            ...jobs.map((j) => [j.jobNo, j.customerName, j.vehicle, j.problem, j.mechanic, j.estCost, j.status])
        ]);
    };

    const downloadTax = async () => {
        const invoices = await request("/invoices/getAll");
        downloadCSV("expense-tax-report.csv", [
            ["Invoice", "Date", "Tax Collected", "Cost of Parts"],
            ...invoices.map((i) => [i.invoiceNo, new Date(i.createdAt).toLocaleDateString(), i.tax, i.items.reduce((s, x) => s + x.cost * x.qty, 0)])
        ]);
    };

    const run = (fn) => () => fn().catch((error) => alert(error.message));

    if (!data) {
        return <p className="muted">Loading reports...</p>;
    }

    const maxValue = Math.max(...data.chart.map((c) => Math.max(c.revenue, c.expense)), 1);

    const reportList = [
        { title: "Sales Report", note: "All invoices", action: downloadSales },
        { title: "Inventory Valuation Report", note: "Stock value by part", action: downloadInventory },
        { title: "Workshop Service Summary", note: "All job cards", action: downloadWorkshop },
        { title: "Expense & Tax Report", note: "Tax and part costs", action: downloadTax },
    ];

    return (
        <div>
            <PageHeader title="Reports & Analytics" subtitle="Analyze your business performance, sales, inventory, and workshop reports." user={user}>
                <button className="btn blue" onClick={getReports}>+ Generate Report</button>
            </PageHeader>

            <div className="stat-grid">
                <div className="card stat"><span className="muted">Total Sales</span><h2>{rs(data.totalSales)}</h2></div>
                <div className="card stat"><span className="muted">Total Orders</span><h2>{data.totalOrders}</h2></div>
                <div className="card stat"><span className="muted">Stock Consumed</span><h2>{rs(data.stockConsumed)}</h2></div>
                <div className="card stat"><span className="muted">Workshop Revenue</span><h2>{rs(data.workshopRevenue)}</h2></div>
            </div>

            <div className="two-col">
                <div className="card">
                    <div className="row-between">
                        <h3>Revenue & Expense</h3>
                        <div className="chips">
                            {["monthly", "weekly", "daily"].map((p) => (
                                <button key={p} className={period === p ? "chip active" : "chip"} onClick={() => setPeriod(p)}>
                                    {p[0].toUpperCase() + p.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="legend"><span className="dot blue"></span>Revenue <span className="dot gray"></span>Expense</div>
                    <div className="bar-chart tall">
                        {data.chart.map((c, index) => (
                            <div className="bar-col" key={index} title={rs(c.revenue) + " / " + rs(c.expense)}>
                                <div className="pair">
                                    <div className="bar" style={{ height: (c.revenue / maxValue) * 100 + "%" }}></div>
                                    <div className="bar gray" style={{ height: (c.expense / maxValue) * 100 + "%" }}></div>
                                </div>
                                <span>{c.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card">
                    <h3>Recent Activity & Reports History</h3>
                    {reportList.map((r) => (
                        <div className="top-row" key={r.title}>
                            <div>
                                <strong>{r.title}</strong>
                                <small className="muted">{r.note}</small>
                            </div>
                            <span></span>
                            <button className="icon-btn" title="Download" onClick={run(r.action)}>⭳</button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Reports;

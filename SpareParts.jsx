import { useState, useEffect } from "react";
import request from "../api";
import PageHeader from "./PageHeader";
import Modal from "./Modal";
import { rs } from "../utils";

const categories = ["Engine", "Brake", "Filters", "Electrical", "Fluids", "Suspension", "Body"];

const emptyForm = {
    sku: "", name: "", category: "Engine", compatibleModel: "",
    purchasePrice: "", sellingPrice: "", stockQty: "", lowStockLimit: 5
};

// SCREEN 4: Spare Parts & Stock Control
function SpareParts({ user }) {

    const [parts, setParts] = useState([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    // Modal + form
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);

    // READ ALL PARTS
    const getParts = () => {
        request("/parts/getAll")
            .then((data) => setParts(data))
            .catch((error) => alert("Error fetching parts: " + error.message));
    };

    useEffect(() => {
        getParts();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const openAdd = () => {
        setForm(emptyForm);
        setEditId(null);
        setShowForm(true);
    };

    // EDIT PART
    const editPart = (part) => {
        setForm({
            sku: part.sku, name: part.name, category: part.category,
            compatibleModel: part.compatibleModel, purchasePrice: part.purchasePrice,
            sellingPrice: part.sellingPrice, stockQty: part.stockQty, lowStockLimit: part.lowStockLimit
        });
        setEditId(part._id);
        setShowForm(true);
    };

    // CREATE AND UPDATE PART
    const handleSubmit = async (e) => {

        e.preventDefault();

        const partData = {
            ...form,
            purchasePrice: Number(form.purchasePrice),
            sellingPrice: Number(form.sellingPrice),
            stockQty: Number(form.stockQty),
            lowStockLimit: Number(form.lowStockLimit)
        };

        try {
            if (editId !== null) {
                await request("/parts/update/" + editId, "PUT", partData);
                alert("Part Updated Successfully!");
            } else {
                await request("/parts/add", "POST", partData);
                alert("Part Added Successfully!");
            }

            setShowForm(false);
            getParts();

        } catch (error) {
            alert(error.message);
        }
    };

    // DELETE PART
    const deletePart = async (id) => {

        const confirmDelete = window.confirm("Are you sure you want to delete this part?");

        if (!confirmDelete) {
            return;
        }

        try {
            await request("/parts/delete/" + id, "DELETE");
            alert("Part Deleted Successfully!");
            getParts();
        } catch (error) {
            alert(error.message);
        }
    };

    // Search + category filter
    const shown = parts.filter((part) => {
        const text = (part.name + part.sku + part.compatibleModel).toLowerCase();
        const matchSearch = text.includes(search.toLowerCase());
        const matchFilter = filter === "All" || part.category === filter;
        return matchSearch && matchFilter;
    });

    return (
        <div>
            <PageHeader title="Spare Parts & Stock Control" subtitle="Manage all spare parts, inventory, prices, and stock levels." user={user}>
                <button className="btn blue" onClick={openAdd}>+ Add New Part</button>
            </PageHeader>

            <div className="toolbar">
                <input className="search" placeholder="Search by part name, SKU, or model..."
                    value={search} onChange={(e) => setSearch(e.target.value)} />
                <div className="chips">
                    {["All", ...categories].map((c) => (
                        <button key={c} className={filter === c ? "chip active" : "chip"} onClick={() => setFilter(c)}>
                            {c}
                        </button>
                    ))}
                </div>
            </div>

            <div className="card table-card">
                <table>
                    <thead>
                        <tr>
                            <th>SKU / Code</th><th>Part Name</th><th>Category</th><th>Compatible Model</th>
                            <th>Purchase Price</th><th>Selling Price</th><th>Stock Qty</th><th>Status</th><th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((part, index) => (
                            <tr key={part._id}>
                                <td>{index + 1}. {part.sku}</td>
                                <td>{part.name}</td>
                                <td>{part.category}</td>
                                <td>{part.compatibleModel}</td>
                                <td>{rs(part.purchasePrice)}</td>
                                <td>{rs(part.sellingPrice)}</td>
                                <td>{part.stockQty}</td>
                                <td>
                                    {part.stockQty <= part.lowStockLimit
                                        ? <span className="badge red">Low Stock</span>
                                        : <span className="badge green">In Stock</span>}
                                </td>
                                <td>
                                    <button className="icon-btn" onClick={() => editPart(part)}>✎</button>
                                    <button className="icon-btn danger" onClick={() => deletePart(part._id)}>🗑</button>
                                </td>
                            </tr>
                        ))}
                        {shown.length === 0 && (
                            <tr><td colSpan="9" className="empty">No parts found. Click "Add New Part" to add one.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showForm && (
                <Modal title={editId ? "Edit Part" : "Add New Part"} onClose={() => setShowForm(false)}>
                    <form className="form-grid" onSubmit={handleSubmit}>
                        <label>SKU / Code
                            <input name="sku" value={form.sku} onChange={handleChange} placeholder="SP-106" required />
                        </label>
                        <label>Part Name
                            <input name="name" value={form.name} onChange={handleChange} required />
                        </label>
                        <label>Category
                            <select name="category" value={form.category} onChange={handleChange}>
                                {categories.map((c) => <option key={c}>{c}</option>)}
                            </select>
                        </label>
                        <label>Compatible Model
                            <input name="compatibleModel" value={form.compatibleModel} onChange={handleChange} placeholder="Toyota Corolla" />
                        </label>
                        <label>Purchase Price (Rs.)
                            <input type="number" min="0" name="purchasePrice" value={form.purchasePrice} onChange={handleChange} required />
                        </label>
                        <label>Selling Price (Rs.)
                            <input type="number" min="0" name="sellingPrice" value={form.sellingPrice} onChange={handleChange} required />
                        </label>
                        <label>Stock Qty
                            <input type="number" min="0" name="stockQty" value={form.stockQty} onChange={handleChange} required />
                        </label>
                        <label>Low Stock Limit
                            <input type="number" min="0" name="lowStockLimit" value={form.lowStockLimit} onChange={handleChange} />
                        </label>
                        <button type="submit" className="btn primary full span2">
                            {editId ? "Update Part" : "Add Part"}
                        </button>
                    </form>
                </Modal>
            )}
        </div>
    );
}

export default SpareParts;

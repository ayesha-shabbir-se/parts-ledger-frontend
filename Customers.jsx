import { useState, useEffect } from "react";
import request from "./api";
import PageHeader from "./PageHeader";
import Modal from "./Modal";
import { rs } from "./utils";

const emptyForm = { name: "", phone: "", vehicle: "", city: "", type: "customer" };

// SCREEN 7: Customers & Suppliers
function Customers({ user }) {

    const [contacts, setContacts] = useState([]);
    const [tab, setTab] = useState("all");

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);

    // History popup
    const [history, setHistory] = useState(null);

    // READ ALL CONTACTS
    const getContacts = () => {
        request("/customers/getAll")
            .then((data) => setContacts(data))
            .catch((error) => alert("Error fetching contacts: " + error.message));
    };

    useEffect(() => {
        getContacts();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        let nextValue = value;

        if (name === "name") {
            // Sirf letters aur space (numbers block)
            nextValue = value.replace(/[^A-Za-z\s]/g, "");
        } else if (name === "phone") {
            // Sirf 11 digits (e.g. 03001234567)
            nextValue = value.replace(/\D/g, "").slice(0, 11);
        } else if (name === "vehicle") {
            // Pehle letters, phir dash, phir numbers (e.g. LEB-1859)
            const cleaned = value.toUpperCase().replace(/[^A-Z0-9-]/g, "");
            const letters = cleaned.replace(/[^A-Z]/g, "").slice(0, 4);
            const digits = cleaned.replace(/[^0-9]/g, "").slice(0, 4);
            nextValue = digits ? `${letters}-${digits}` : letters;
        } else if (name === "city") {
            // City / Location: sirf letters aur space
            nextValue = value.replace(/[^A-Za-z\s]/g, "");
        }

        setForm({ ...form, [name]: nextValue });
    };

    const openAdd = () => {
        setForm(emptyForm);
        setEditId(null);
        setShowForm(true);
    };

    // EDIT CONTACT
    const editContact = (contact) => {
        setForm({
            name: contact.name, phone: contact.phone, vehicle: contact.vehicle,
            city: contact.city, type: contact.type
        });
        setEditId(contact._id);
        setShowForm(true);
    };

    // CREATE AND UPDATE CONTACT
    const handleSubmit = async (e) => {

        e.preventDefault();

        try {
            if (editId !== null) {
                await request("/customers/update/" + editId, "PUT", form);
                alert("Contact Updated Successfully!");
            } else {
                await request("/customers/add", "POST", form);
                alert("Contact Added Successfully!");
            }

            setShowForm(false);
            getContacts();

        } catch (error) {
            alert(error.message);
        }
    };

    // DELETE CONTACT
    const deleteContact = async (id) => {

        const confirmDelete = window.confirm("Are you sure you want to delete this contact?");

        if (!confirmDelete) {
            return;
        }

        try {
            await request("/customers/delete/" + id, "DELETE");
            alert("Contact Deleted Successfully!");
            getContacts();
        } catch (error) {
            alert(error.message);
        }
    };

    // VIEW HISTORY (job cards + invoices of this customer)
    const showHistory = async (contact) => {
        try {
            const jobs = await request("/jobs/getAll");
            const invoices = await request("/invoices/getAll");
            setHistory({
                contact: contact,
                jobs: jobs.filter((j) => j.customerName === contact.name),
                invoices: invoices.filter((i) => i.phone === contact.phone || i.customerName === contact.name)
            });
        } catch (error) {
            alert(error.message);
        }
    };

    const shown = contacts.filter((c) => tab === "all" || c.type === tab);

    return (
        <div>
            <PageHeader title="Customers & Suppliers" subtitle="Keep track of your regular clients and spare parts sellers." user={user}>
                <button className="btn blue" onClick={openAdd}>+ Add New Contact</button>
            </PageHeader>

            <div className="toolbar">
                <div className="chips">
                    <button className={tab === "all" ? "chip active" : "chip"} onClick={() => setTab("all")}>All Roles</button>
                    <button className={tab === "customer" ? "chip active" : "chip"} onClick={() => setTab("customer")}>Customers</button>
                    <button className={tab === "supplier" ? "chip active" : "chip"} onClick={() => setTab("supplier")}>Suppliers/Vendors</button>
                </div>
            </div>

            <div className="card table-card">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th><th>Phone Number</th><th>Vehicle Info</th><th>City / Location</th>
                            <th>Total Visits</th><th>Total Spent</th><th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((c, index) => (
                            <tr key={c._id}>
                                <td>{index + 1}. {c.name} {c.type === "supplier" && <span className="badge gray">Supplier</span>}</td>
                                <td>{c.phone}</td>
                                <td>{c.vehicle || "-"}</td>
                                <td>{c.city}</td>
                                <td>{c.totalVisits}</td>
                                <td>{rs(c.totalSpent)}</td>
                                <td>
                                    <button className="link-btn" onClick={() => showHistory(c)}>History</button>
                                    <button className="icon-btn" onClick={() => editContact(c)}>✎</button>
                                    <button className="icon-btn danger" onClick={() => deleteContact(c._id)}>🗑</button>
                                </td>
                            </tr>
                        ))}
                        {shown.length === 0 && (
                            <tr><td colSpan="7" className="empty">No contacts found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showForm && (
                <Modal title={editId ? "Edit Contact" : "Add New Contact"} onClose={() => setShowForm(false)}>
                    <form className="form-grid" onSubmit={handleSubmit}>
                        <label>Name
                            <input name="name" value={form.name} onChange={handleChange} required />
                        </label>
                        <label>Phone Number
                            <input name="phone" value={form.phone} onChange={handleChange} required />
                        </label>
                        <label>Vehicle Info
                            <input name="vehicle" value={form.vehicle} onChange={handleChange} placeholder="Toyota Corolla (LEB-18-5920)" />
                        </label>
                        <label>City / Location
                            <input name="city" value={form.city} onChange={handleChange} />
                        </label>
                        <label className="span2">Type
                            <select name="type" value={form.type} onChange={handleChange}>
                                <option value="customer">Customer</option>
                                <option value="supplier">Supplier / Vendor</option>
                            </select>
                        </label>
                        <button type="submit" className="btn primary full span2">
                            {editId ? "Update Contact" : "Add Contact"}
                        </button>
                    </form>
                </Modal>
            )}

            {history && (
                <Modal title={"History: " + history.contact.name} onClose={() => setHistory(null)}>
                    <h3>Job Cards</h3>
                    {history.jobs.length === 0 && <p className="muted small">No job cards yet.</p>}
                    {history.jobs.map((j) => (
                        <div className="sum-row" key={j._id}>
                            <span>{j.jobNo} - {j.problem}</span><span>{j.status}</span>
                        </div>
                    ))}
                    <h3 style={{ marginTop: 16 }}>Invoices</h3>
                    {history.invoices.length === 0 && <p className="muted small">No invoices yet.</p>}
                    {history.invoices.map((i) => (
                        <div className="sum-row" key={i._id}>
                            <span>{i.invoiceNo} ({new Date(i.createdAt).toLocaleDateString()})</span><span>{rs(i.total)}</span>
                        </div>
                    ))}
                </Modal>
            )}
        </div>
    );
}

export default Customers;

import { useState, useEffect } from "react";
import request from "./api";
import PageHeader from "./PageHeader";
import Modal from "./Modal";
import { rs } from "./utils";

const statuses = ["Pending", "In Progress", "Testing", "Complete", "Delivered"];

const emptyForm = {
    customerName: "", vehicle: "", problem: "", mechanic: "",
    partsUsed: "", estCost: "", status: "Pending"
};

const badgeColor = {
    "Pending": "blue", "In Progress": "amber", "Testing": "purple",
    "Complete": "green", "Delivered": "gray"
};

// SCREEN 6: Workshop Service & Repairs
function Workshop({ user }) {

    const [jobs, setJobs] = useState([]);
    const [search, setSearch] = useState("");
    const [showSearch, setShowSearch] = useState(false);
    const [filter, setFilter] = useState("All Jobs");

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);
    const [partName, setPartName] = useState("");
    const [partQty, setPartQty] = useState(1);

    // READ ALL JOBS
    const getJobs = () => {
        request("/jobs/getAll")
            .then((data) => setJobs(data))
            .catch((error) => alert("Error fetching jobs: " + error.message));
    };

    useEffect(() => {
        getJobs();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        let nextValue = value;

        if (name === "customerName" || name === "mechanic") {
            nextValue = value.replace(/[^A-Za-z\s]/g, "");
        } else if (name === "problem") {
            nextValue = value.replace(/[^A-Za-z\s.,/-]/g, "");
        } else if (name === "vehicle") {
            nextValue = value.replace(/[^A-Za-z0-9\s-]/g, "");
        } else if (name === "partsUsed") {
            nextValue = value.replace(/[^A-Za-z0-9\s(),-]/g, "");
        }

        setForm({ ...form, [name]: nextValue });
    };

    const openAdd = () => {
        setForm(emptyForm);
        setEditId(null);
        setShowForm(true);
        setPartName("");
        setPartQty(1);
    };

    // EDIT JOB
    const editJob = (job) => {
        setForm({
            customerName: job.customerName, vehicle: job.vehicle, problem: job.problem,
            mechanic: job.mechanic, partsUsed: job.partsUsed, estCost: job.estCost, status: job.status
        });
        setEditId(job._id);
        setShowForm(true);
    };

    // CREATE AND UPDATE JOB
    const handleSubmit = async (e) => {

        e.preventDefault();

        const formattedParts = partName.trim()
            ? `${partName.trim()} (${partQty || 1})`
            : form.partsUsed;

        const jobData = {
            ...form,
            partsUsed: formattedParts,
            estCost: Number(form.estCost)
        };
        try {
            if (editId !== null) {
                await request("/jobs/update/" + editId, "PUT", jobData);
                alert("Job Card Updated Successfully!");
            } else {
                await request("/jobs/add", "POST", jobData);
                alert("Job Card Created Successfully!");
            }

            setShowForm(false);
            getJobs();

        } catch (error) {
            alert(error.message);
        }
    };

    // DELETE JOB
    const deleteJob = async (id) => {

        const confirmDelete = window.confirm("Are you sure you want to delete this job card?");

        if (!confirmDelete) {
            return;
        }

        try {
            await request("/jobs/delete/" + id, "DELETE");
            alert("Job Card Deleted Successfully!");
            getJobs();
        } catch (error) {
            alert(error.message);
        }
    };

    const filters = ["All Jobs", "In Progress", "Pending", "Complete", "Delivered"];

    const shown = jobs.filter((job) => {
        const text = (job.customerName + job.vehicle + job.jobNo).toLowerCase();
        const matchSearch = text.includes(search.toLowerCase());
        const matchFilter = filter === "All Jobs" || job.status === filter;
        return matchSearch && matchFilter;
    });

    return (
        <div>
            <PageHeader title="Workshop Service & Repairs" subtitle="Manage vehicle job cards, assigned mechanics, and repair status." user={user}>
                <button className="btn blue" onClick={openAdd}>+ Create Job Card</button>
            </PageHeader>

            <div className="toolbar">
                <div className="search-toggle-wrap">
                    <button
                        type="button"
                        className="icon-btn"
                        aria-label="Toggle search"
                        onClick={() => {
                            setShowSearch((prev) => {
                                if (prev) setSearch("");
                                return !prev;
                            });
                        }}
                    >
                        🔍
                    </button>
                    {showSearch && (
                        <input
                            type="text"
                            autoFocus
                            className="search"
                            placeholder="Search by Vehicle, Customer or Job ID..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    )}
                </div>
                <div className="chips">
                    {filters.map((f) => (
                        <button key={f} className={filter === f ? "chip active" : "chip"} onClick={() => setFilter(f)}>
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            <div className="card table-card">
                <table>
                    <thead>
                        <tr>
                            <th>Job Card</th><th>Customer & Vehicle</th><th>Problem / Service</th>
                            <th>Assigned Mechanic</th><th>Parts Used</th><th>Est. Cost</th><th>Status</th><th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((job) => (
                            <tr key={job._id}>
                                <td>{job.jobNo}</td>
                                <td><strong>{job.customerName}</strong><br /><small className="muted">{job.vehicle}</small></td>
                                <td>{job.problem}</td>
                                <td>{job.mechanic}</td>
                                <td>{job.partsUsed}</td>
                                <td>{rs(job.estCost)}</td>
                                <td><span className={"badge " + badgeColor[job.status]}>{job.status}</span></td>
                                <td>
                                    <button className="icon-btn" onClick={() => editJob(job)}>✎</button>
                                    <button className="icon-btn danger" onClick={() => deleteJob(job._id)}>🗑</button>
                                </td>
                            </tr>
                        ))}
                        {shown.length === 0 && (
                            <tr><td colSpan="8" className="empty">No job cards found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showForm && (
                <Modal title={editId ? "Edit Job Card" : "Create Job Card"} onClose={() => setShowForm(false)}>
                    <form className="form-grid" onSubmit={handleSubmit}>
                        <label>Customer Name
                            <input name="customerName" value={form.customerName} onChange={handleChange} required />
                        </label>
                        <label>Vehicle (with reg. no)
                            <input name="vehicle" value={form.vehicle} onChange={handleChange} placeholder="e.g. Honda Civic - LEB-18-5920" required />
                        </label>
                        <label>Problem / Service
                            <input name="problem" value={form.problem} onChange={handleChange} required />
                        </label>
                        <label>
                            Assigned Mechanic
                            <input name="mechanic" value={form.mechanic} onChange={handleChange} placeholder="Mechanic Asif" />
                        </label>

                        <label>
                            Parts Used
                            <div style={{ display: "flex", gap: "8px" }}>
                                <input
                                    type="text"
                                    placeholder="Part name (e.g. Oil Filter)"
                                    value={partName}
                                    onChange={(e) => setPartName(e.target.value.replace(/[^A-Za-z0-9\s-]/g, ""))}
                                    style={{ flex: 2 }}
                                />
                                <input
                                    type="number"
                                    min="1"
                                    value={partQty}
                                    onChange={(e) => setPartQty(e.target.value)}
                                    placeholder="Qty"
                                    style={{ flex: 1 }}
                                />
                            </div>
                        </label>
                        <label>Estimated Cost (Rs.)
                            <input type="number" min="0" name="estCost" value={form.estCost} onChange={handleChange} />
                        </label>
                        <label className="span2">Status
                            <select name="status" value={form.status} onChange={handleChange}>
                                {statuses.map((s) => <option key={s}>{s}</option>)}
                            </select>
                        </label>
                        <button type="submit" className="btn primary full span2">
                            {editId ? "Update Job Card" : "Create Job Card"}
                        </button>
                    </form>
                </Modal>
            )}
        </div>
    );
}

export default Workshop;

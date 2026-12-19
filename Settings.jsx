import { useState, useEffect } from "react";
import request from "../api";
import PageHeader from "./PageHeader";
import { initials } from "../utils";

const tabs = [
    { key: "profile", label: "Personal Profile" },
    { key: "shop", label: "Shop Details" },
    { key: "team", label: "Team & Permissions" },
    { key: "invoice", label: "Invoices & Tax" },
    { key: "backup", label: "Database Backup" },
];

// SCREEN 9: Settings & Configuration
function Settings({ user, onUserUpdate }) {

    const [tab, setTab] = useState("profile");

    // Personal profile
    const [profile, setProfile] = useState({ name: user.name, email: user.email, phone: user.phone || "" });

    // Shop settings
    const [settings, setSettings] = useState(null);

    // Team
    const [team, setTeam] = useState([]);
    const [member, setMember] = useState({ name: "", email: "", password: "", role: "Staff" });

    useEffect(() => {
        request("/settings/get")
            .then((data) => setSettings(data))
            .catch((error) => alert("Error loading settings: " + error.message));
        getTeam();
    }, []);

    const getTeam = () => {
        request("/auth/users/getAll")
            .then((data) => setTeam(data))
            .catch(() => { });
    };

    const changeSetting = (name, value) => {
    let nextValue = value;

   if (name === "shopName") {
        nextValue = value.replace(/[^A-Za-z\s&-]/g, "");
    } else if (name === "address") {
        nextValue = value.replace(/[^A-Za-z\s,.-]/g, "");
    } else if (name === "taxRate") {
        const num = value.replace(/\D/g, "");
        nextValue = num === "" ? "" : String(Math.min(100, Number(num)));
    }

    setSettings({ ...settings, [name]: nextValue });
};

    // SAVE CHANGES (profile + shop settings)
    const saveChanges = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!profile.name.trim() || profile.name.trim().length < 2) {
        alert("Full Name kam az kam 2 letters ka hona chahiye.");
        return;
    }
    if (!emailRegex.test(profile.email.trim())) {
        alert("Valid Email Address likhein.");
        return;
    }
    if (profile.phone && profile.phone.length !== 11) {
        alert("Phone Number 11 digits ka hona chahiye.");
        return;
    }
    if (settings && !settings.shopName.trim()) {
        alert("Shop Name zaroori hai.");
        return;
    }
 
try {
            const updatedUser = await request("/auth/profile", "PUT", profile);
            onUserUpdate(updatedUser);

            await request("/settings/update", "PUT", {
                ...settings,
                taxRate: Number(settings.taxRate)
            });

            alert("Settings Saved Successfully!");
        } catch (error) {
            alert(error.message);
        }
    };

    // ADD TEAM MEMBER
    const addMember = async (e) => {
        e.preventDefault();
        try {
            await request("/auth/users/add", "POST", member);
            alert("Team Member Added Successfully!");
            setMember({ name: "", email: "", password: "", role: "Staff" });
            getTeam();
        } catch (error) {
            alert(error.message);
        }
    };

    const deleteMember = async (id) => {
        if (!window.confirm("Remove this team member?")) {
            return;
        }
        try {
            await request("/auth/users/delete/" + id, "DELETE");
            getTeam();
        } catch (error) {
            alert(error.message);
        }
    };

    // DATABASE BACKUP (downloads all data as one JSON file)
    const downloadBackup = async () => {
        try {
            const backup = {
                date: new Date().toISOString(),
                parts: await request("/parts/getAll"),
                customers: await request("/customers/getAll"),
                jobs: await request("/jobs/getAll"),
                invoices: await request("/invoices/getAll"),
                settings: settings
            };
            const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "parts-ledger-backup.json";
            link.click();
            URL.revokeObjectURL(link.href);
        } catch (error) {
            alert(error.message);
        }
    };

    if (!settings) {
        return <p className="muted">Loading settings...</p>;
    }

    const showPersonal = tab === "profile";
    const showShop = tab === "profile" || tab === "shop";

    return (
        <div>
            <PageHeader title="Settings & Configuration" subtitle="Manage your profile, shop info, user access, and invoice settings." user={user}>
                <button className="btn blue" onClick={saveChanges}>Save Changes</button>
            </PageHeader>

            <div className="tabs">
                {tabs.map((t) => (
                    <button key={t.key} className={tab === t.key ? "tab active" : "tab"} onClick={() => setTab(t.key)}>
                        {t.label}
                    </button>
                ))}
            </div>

            <div className="two-col even">

                {showPersonal && (
                    <div className="card">
                        <h3>Personal Information</h3>
                        <label>Full Name
                          <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value.replace(/[^A-Za-z\s]/g, "") })} />
                        </label>
                        <label>Email Address
                            <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                        </label>
                        <label>Phone Number
          <input type="tel" inputMode="numeric" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value.replace(/\D/g, "").slice(0, 11) })} />
        </label>
                        <div className="photo-row">
                            <span className="avatar big">{initials(profile.name)}</span>
                            <small className="muted">Your initials are used as the profile photo.</small>
                        </div>
                    </div>
                )}

                {showShop && (
                    <div className="card">
                        <h3>Shop & System Configuration</h3>
                        <label>Shop Name
                            <input value={settings.shopName} onChange={(e) => changeSetting("shopName", e.target.value)} />
                        </label>
                        <label>Business Address
                            <input value={settings.address} onChange={(e) => changeSetting("address", e.target.value)} />
                        </label>
                        <div className="form-grid">
                            <label>Tax Rate (%)
                                <input type="number" min="0" value={settings.taxRate} onChange={(e) => changeSetting("taxRate", e.target.value)} />
                            </label>
                            <label>Currency
                                <select value={settings.currency} onChange={(e) => changeSetting("currency", e.target.value)}>
                                    <option>PKR (Rs.)</option>
                                </select>
                            </label>
                        </div>
                        <div className="switch-row">
                            <span>System Notifications</span>
                            <input type="checkbox" checked={settings.notifications} onChange={(e) => changeSetting("notifications", e.target.checked)} />
                        </div>
                        <div className="switch-row">
                            <span>Automatic Inventory Alert</span>
                            <input type="checkbox" checked={settings.inventoryAlert} onChange={(e) => changeSetting("inventoryAlert", e.target.checked)} />
                        </div>
                    </div>
                )}

                {tab === "invoice" && (
                    <div className="card">
                        <h3>Invoices & Tax</h3>
                        <label>Invoice Prefix
                            <input value={settings.invoicePrefix} onChange={(e) => changeSetting("invoicePrefix", e.target.value)} />
                        </label>
                        <label>Sales Tax Rate (%)
                            <input type="number" min="0" value={settings.taxRate} onChange={(e) => changeSetting("taxRate", e.target.value)} />
                        </label>
                        <p className="muted small">Click "Save Changes" at the top to apply.</p>
                    </div>
                )}

                {tab === "team" && (
                    <>
                        <div className="card">
                            <h3>Team Members</h3>
                            {team.map((t) => (
                                <div className="top-row" key={t._id}>
                                    <div><strong>{t.name}</strong><small className="muted">{t.email}</small></div>
                                    <span className="badge blue">{t.role}</span>
                                    <button className="icon-btn danger" onClick={() => deleteMember(t._id)}>🗑</button>
                                </div>
                            ))}
                        </div>
                        <form className="card" onSubmit={addMember}>
                            <h3>Add Team Member</h3>
                           <label>Name<input value={member.name} onChange={(e) => setMember({ ...member, name: e.target.value.replace(/[^A-Za-z\s]/g, "") })} required /></label>
                            <label>Email<input type="email" value={member.email} onChange={(e) => setMember({ ...member, email: e.target.value })} required /></label>
                            <label>Password<input type="password" minLength="6" value={member.password} onChange={(e) => setMember({ ...member, password: e.target.value })} required /></label>
                            <label>Role
                                <select value={member.role} onChange={(e) => setMember({ ...member, role: e.target.value })}>
                                    <option>Admin</option><option>Staff</option><option>Mechanic</option>
                                </select>
                            </label>
                            <button type="submit" className="btn primary full">Add Member</button>
                        </form>
                    </>
                )}

                {tab === "backup" && (
                    <div className="card">
                        <h3>Database Backup</h3>
                        <p className="muted small">Download parts, customers, job cards, invoices and settings as one file.</p>
                        <button className="btn primary" onClick={downloadBackup}>Download Backup</button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Settings;

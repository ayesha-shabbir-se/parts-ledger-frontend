const items = [
    { key: 'dashboard', label: 'Dashboard', icon: '▦' },
    { key: 'parts', label: 'Spare Parts', icon: '⚙' },
    { key: 'billing', label: 'POS Billing', icon: '🧾' },
    { key: 'workshop', label: 'Workshop', icon: '🔧' },
    { key: 'customers', label: 'Customers', icon: '👥' },
    { key: 'reports', label: 'Reports', icon: '📈' },
    { key: 'settings', label: 'Settings', icon: '⚑' },
];

function Sidebar({ page, setPage, user, onLogout }) {
    return (
        <aside className="sidebar">
          <div className="brand" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "16px 14px" }}>
                <img src="/logo.svg" alt="Parts-Ledger" style={{ width: "36px", height: "36px", borderRadius: "8px", objectFit: "contain", flexShrink: 0 }} />
                <div>
                    <strong style={{ display: "block", fontSize: "15px", color: "#fff", lineHeight: 1.2 }}>Parts-Ledger</strong>
                    <small style={{ display: "block", fontSize: "10px", color: "rgba(255,255,255,0.72)" }}>Auto Parts Management</small>
                </div>
            </div>

            <nav>
                {items.map((item) => (
                    <button
                        key={item.key}
                        className={page === item.key ? 'nav-item active' : 'nav-item'}
                        onClick={() => setPage(item.key)}
                    >
                        <span className="nav-icon">{item.icon}</span>
                        {item.label}
                    </button>
                ))}
            </nav>

            <div className="sidebar-bottom">
                <button className="nav-item logout" onClick={onLogout}>
                    <span className="nav-icon">⎋</span> Logout
                </button>
                <small>{user.name} • {user.role}</small>
            </div>
        </aside>
    );
}

export default Sidebar;

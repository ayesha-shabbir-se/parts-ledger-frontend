import { initials } from '../utils';

function PageHeader({ title, subtitle, user, children }) {
    return (
        <header className="page-header">
            <div>
                <h1>{title}</h1>
                <p>{subtitle}</p>
            </div>
            <div className="header-actions">
                {children}
                <div className="user-chip">
                    <span className="avatar">{initials(user.name)}</span>
                    {user.name}
                </div>
            </div>
        </header>
    );
}

export default PageHeader;

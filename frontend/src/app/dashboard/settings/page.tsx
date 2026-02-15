'use client';

export default function SettingsPage() {
    return (
        <>
            <div className="content-header">
                <h1>⚙️ Settings</h1>
            </div>

            <div className="content-body">
                {/* Profile */}
                <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: 20 }}>
                        Profile Information
                    </h3>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: 16,
                        }}
                    >
                        <div className="form-group">
                            <label>Full Name</label>
                            <input className="input" defaultValue="Demo Account" />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input className="input" defaultValue="demo@contractai.com" />
                        </div>
                        <div className="form-group">
                            <label>Organization</label>
                            <input className="input" defaultValue="Global Construction Corp." />
                        </div>
                        <div className="form-group">
                            <label>Role</label>
                            <input className="input" defaultValue="Contract Engineer" />
                        </div>
                    </div>
                    <button className="btn btn-primary btn-sm" style={{ marginTop: 16 }}>
                        Save Changes
                    </button>
                </div>

                {/* AI Configuration */}
                <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: 20 }}>
                        AI Configuration
                    </h3>
                    <div className="form-group" style={{ marginBottom: 16 }}>
                        <label>Google Gemini API Key</label>
                        <input
                            className="input"
                            type="password"
                            placeholder="Enter your API key..."
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: 16 }}>
                        <label>AI Model</label>
                        <select className="input" defaultValue="gemini-2.0-flash">
                            <option value="gemini-2.0-flash">Gemini 2.0 Flash (Recommended)</option>
                            <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                            <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                        </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 16 }}>
                        <label>Default Standard</label>
                        <select className="input" defaultValue="fidic">
                            <option value="fidic">FIDIC (International)</option>
                            <option value="nec">NEC4 (UK)</option>
                            <option value="jct">JCT (UK)</option>
                            <option value="aia">AIA (USA)</option>
                        </select>
                    </div>
                    <button className="btn btn-primary btn-sm">Save Configuration</button>
                </div>

                {/* Danger Zone */}
                <div
                    className="glass-card"
                    style={{
                        padding: 24,
                        borderColor: 'rgba(239, 68, 68, 0.2)',
                    }}
                >
                    <h3
                        style={{
                            fontSize: '1.1rem',
                            marginBottom: 12,
                            color: 'var(--severity-critical)',
                        }}
                    >
                        Danger Zone
                    </h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 16, fontSize: '0.9rem' }}>
                        These actions are irreversible. Please proceed with caution.
                    </p>
                    <div style={{ display: 'flex', gap: 12 }}>
                        <button className="btn btn-danger btn-sm">Delete All Data</button>
                        <button className="btn btn-danger btn-sm">Delete Account</button>
                    </div>
                </div>
            </div>
        </>
    );
}

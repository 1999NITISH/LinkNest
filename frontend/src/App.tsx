import React, { useState, useEffect } from "react";
import api from "./api";
import "./App.css";

interface User {
  id: string;
  email: string;
  createdAt: string;
}

interface Link {
  id: string;
  originalUrl: string;
  shortCode: string;
  createdAt: string;
  clickCount: number;
}

interface DailyStat {
  date: string;
  count: number;
}

interface AnalyticsData {
  totalClicks: number;
  clicksPerDay: DailyStat[];
}

function App() {
  // Authentication State
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  // Links List State
  const [links, setLinks] = useState<Link[]>([]);
  const [selectedLink, setSelectedLink] = useState<Link | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  // Shortener Form State
  const [originalUrl, setOriginalUrl] = useState<string>("");
  const [customAlias, setCustomAlias] = useState<string>("");
  const [createdLink, setCreatedLink] = useState<Link | null>(null);

  // Sorting State
  const [sortBy, setSortBy] = useState<"createdAt" | "clicks">("createdAt");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  // Loading & Notification States
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(false);
  const [isLinksLoading, setIsLinksLoading] = useState<boolean>(false);
  const [isShorteningLoading, setIsShorteningLoading] = useState<boolean>(false);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Check for saved session on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("linknest_token");
    const savedUserStr = localStorage.getItem("linknest_user");

    if (savedToken && savedUserStr) {
      setToken(savedToken);
      setUser(JSON.parse(savedUserStr));
    }
  }, []);

  // Fetch Links when auth state or sorting options change
  useEffect(() => {
    if (token) {
      fetchLinks();
    }
  }, [token, sortBy, order]);

  // Fetch Analytics when selectedLink changes
  useEffect(() => {
    if (selectedLink) {
      fetchAnalytics(selectedLink.id);
    } else {
      setAnalytics(null);
    }
  }, [selectedLink]);

  // Auto-dismiss alerts after 4 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccess(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  // API Call: Fetch all links
  const fetchLinks = async () => {
    setIsLinksLoading(true);
    try {
      const response = await api.get(`/links`, {
        params: { sortBy, order },
      });
      setLinks(response.data.data);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to load links");
    } finally {
      setIsLinksLoading(false);
    }
  };

  // API Call: Fetch analytics for selected link
  const fetchAnalytics = async (linkId: string) => {
    setIsAnalyticsLoading(true);
    try {
      const response = await api.get(`/analytics/${linkId}`);
      setAnalytics(response.data.data);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to load link analytics");
    } finally {
      setIsAnalyticsLoading(false);
    }
  };

  // Auth: Handle Register/Login Form Submit
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setIsAuthLoading(true);
    setError(null);

    const endpoint = isRegistering ? "/auth/register" : "/auth/login";
    try {
      const response = await api.post(endpoint, { email, password });
      const { user: userData, token: tokenData } = response.data.data;

      localStorage.setItem("linknest_token", tokenData);
      localStorage.setItem("linknest_user", JSON.stringify(userData));

      setToken(tokenData);
      setUser(userData);
      setSuccess(isRegistering ? "Registration successful!" : "Logged in successfully!");

      // Clear auth fields
      setEmail("");
      setPassword("");
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || "Authentication failed");
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Auth: Handle Logout
  const handleLogout = () => {
    localStorage.removeItem("linknest_token");
    localStorage.removeItem("linknest_user");
    setToken(null);
    setUser(null);
    setLinks([]);
    setSelectedLink(null);
    setAnalytics(null);
    setCreatedLink(null);
    setSuccess("Logged out successfully");
  };

  // Link Action: Create short link
  const handleShortenLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!originalUrl) {
      setError("Please enter an original URL");
      return;
    }

    setIsShorteningLoading(true);
    setError(null);
    setCreatedLink(null);

    try {
      const response = await api.post("/links", {
        originalUrl,
        customAlias: customAlias || undefined,
      });

      const newLink = response.data.data;
      setCreatedLink(newLink);
      setOriginalUrl("");
      setCustomAlias("");
      setSuccess("Link shortened successfully!");
      fetchLinks(); // Refresh user links list
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to shorten URL");
    } finally {
      setIsShorteningLoading(false);
    }
  };

  // Utility: Copy link to clipboard
  const handleCopyLink = (shortCode: string) => {
    const shortUrl = `http://localhost:5000/${shortCode}`;
    navigator.clipboard.writeText(shortUrl);
    setSuccess("Short URL copied to clipboard!");
  };

  // Helper: Format date string
  const formatDateStr = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Helper: Format daily stat date (convert YYYY-MM-DD to MM-DD)
  const formatStatDate = (dateStr: string) => {
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      return `${parts[1]}/${parts[2]}`;
    }
    return dateStr;
  };

  // Helper: Find max click value in 7 days to scale chart height
  const getMaxClicks = (stats: DailyStat[]) => {
    const counts = stats.map((s) => s.count);
    const max = Math.max(...counts);
    return max > 0 ? max : 5; // Default height scaling limit
  };

  return (
    <div className="app-container">
      {/* Header Bar */}
      <header className="header">
        <div className="logo-container">
          <span className="logo-icon">🔗</span>
          <span className="logo-text">LinkNest</span>
        </div>
        {user && (
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>
              {user.email}
            </span>
            <button className="btn btn-outline btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="main-content">
        {/* Universal Alert HUD */}
        {error && <div className="alert alert-error">⚠️ {error}</div>}
        {success && <div className="alert alert-success">✅ {success}</div>}

        {!user ? (
          /* Auth Forms Screen */
          <div className="auth-wrapper">
            <div className="card">
              <div className="auth-tabs">
                <button
                  className={`auth-tab ${!isRegistering ? "active" : ""}`}
                  onClick={() => {
                    setIsRegistering(false);
                    setError(null);
                  }}
                >
                  Login
                </button>
                <button
                  className={`auth-tab ${isRegistering ? "active" : ""}`}
                  onClick={() => {
                    setIsRegistering(true);
                    setError(null);
                  }}
                >
                  Register
                </button>
              </div>

              <h2 style={{ marginBottom: "1.5rem", textAlign: "center" }}>
                {isRegistering ? "Create your Account" : "Sign In to LinkNest"}
              </h2>

              <form onSubmit={handleAuthSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="email">
                    Email Address
                  </label>
                  <input
                    className="form-input"
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="password">
                    Password
                  </label>
                  <input
                    className="form-input"
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  className="btn btn-primary w-full"
                  type="submit"
                  disabled={isAuthLoading}
                  style={{ marginTop: "1rem" }}
                >
                  {isAuthLoading ? "Processing..." : isRegistering ? "Register" : "Login"}
                </button>
              </form>
            </div>
          </div>
        ) : (
          /* Dashboard Screen */
          <div>
            {/* Top Shortener Section */}
            <section className="shortener-section">
              <h2>Shorten a Long URL</h2>
              <p>Generate a unique, trackable short link in seconds</p>

              <form onSubmit={handleShortenLink} className="shortener-grid">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Original URL</label>
                  <input
                    className="form-input"
                    type="url"
                    placeholder="https://example.com/very-long-path-name"
                    value={originalUrl}
                    onChange={(e) => setOriginalUrl(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Custom Alias (Optional)</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="e.g. promo2026"
                    value={customAlias}
                    onChange={(e) => setCustomAlias(e.target.value)}
                  />
                </div>

                <button
                  className="btn btn-accent"
                  type="submit"
                  disabled={isShorteningLoading}
                >
                  {isShorteningLoading ? "Shortening..." : "Generate Link"}
                </button>
              </form>

              {/* Display Resulting Link Info */}
              {createdLink && (
                <div className="result-box">
                  <div className="result-text">
                    <span>Short Link Ready: </span>
                    <a
                      href={`http://localhost:5000/${createdLink.shortCode}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      http://localhost:5000/{createdLink.shortCode}
                    </a>
                  </div>
                  <button
                    className="btn btn-primary"
                    style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}
                    onClick={() => handleCopyLink(createdLink.shortCode)}
                  >
                    Copy URL
                  </button>
                </div>
              )}
            </section>

            {/* Split Dashboard (List + Analytics detail) */}
            <div className="dashboard-grid">
              {/* Left Column: Link Listings */}
              <div className="card" style={{ padding: "1.5rem" }}>
                <div className="links-header">
                  <h3>Your Saved Links</h3>
                  <div className="sort-controls">
                    <select
                      className="sort-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as "createdAt" | "clicks")}
                    >
                      <option value="createdAt">Sort by Date</option>
                      <option value="clicks">Sort by Clicks</option>
                    </select>
                    <select
                      className="sort-select"
                      value={order}
                      onChange={(e) => setOrder(e.target.value as "asc" | "desc")}
                    >
                      <option value="desc">Descending</option>
                      <option value="asc">Ascending</option>
                    </select>
                  </div>
                </div>

                {isLinksLoading ? (
                  <div style={{ textAlign: "center", padding: "2rem" }}>
                    Loading your links...
                  </div>
                ) : links.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">🔗</div>
                    <p>No links shortened yet. Paste a link above to get started!</p>
                  </div>
                ) : (
                  <div className="links-list">
                    {links.map((link) => (
                      <div
                        key={link.id}
                        className={`link-card ${
                          selectedLink?.id === link.id ? "active" : ""
                        }`}
                        onClick={() => setSelectedLink(link)}
                      >
                        <div className="link-card-meta">
                          <span className="link-short-url">
                            /{link.shortCode}
                          </span>
                          <span className="link-clicks-badge">
                            {link.clickCount} clicks
                          </span>
                        </div>
                        <div className="link-original-url">
                          {link.originalUrl}
                        </div>
                        <div className="link-date">
                          Created {formatDateStr(link.createdAt)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Traffic Analytics details */}
              <div className="card" style={{ padding: "1.5rem" }}>
                {selectedLink ? (
                  <div className="analytics-panel">
                    <div className="analytics-title-group">
                      <h3 className="analytics-title">
                        /{selectedLink.shortCode}
                      </h3>
                      <div className="analytics-subtitle">
                        Destination:{" "}
                        <a
                          href={selectedLink.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "var(--color-dark-cyan)" }}
                        >
                          {selectedLink.originalUrl}
                        </a>
                      </div>
                    </div>

                    <div className="stat-grid">
                      <div className="stat-box">
                        <div className="stat-num">{selectedLink.clickCount}</div>
                        <div className="stat-label">Total Link Clicks</div>
                      </div>
                    </div>

                    {/* Chart Container */}
                    <div className="chart-container">
                      <h4 className="chart-header">Clicks (Last 7 Days)</h4>
                      {isAnalyticsLoading ? (
                        <div style={{ textAlign: "center", padding: "3rem" }}>
                          Loading history graph...
                        </div>
                      ) : analytics ? (
                        <>
                          <div className="chart-canvas">
                            {analytics.clicksPerDay.map((stat, idx) => {
                              const maxClicks = getMaxClicks(analytics.clicksPerDay);
                              const heightPct = (stat.count / maxClicks) * 90 + 5; // offset for visual scale
                              return (
                                <div key={idx} className="chart-bar-col">
                                  <div
                                    className="chart-bar"
                                    style={{ height: `${heightPct}%` }}
                                  >
                                    <div className="chart-tooltip">
                                      {stat.count} clicks
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="chart-labels">
                            {analytics.clicksPerDay.map((stat, idx) => (
                              <div key={idx} className="chart-label">
                                {formatStatDate(stat.date)}
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div style={{ color: "var(--color-text-muted)" }}>
                          No stats gathered.
                        </div>
                      )}
                    </div>

                    <button
                      className="btn btn-outline w-full"
                      style={{ marginTop: "2rem" }}
                      onClick={() => handleCopyLink(selectedLink.shortCode)}
                    >
                      Copy Link Address
                    </button>
                  </div>
                ) : (
                  <div
                    style={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      padding: "4rem 2rem",
                      color: "var(--color-text-muted)",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📊</div>
                    <h4>Analytics Insights</h4>
                    <p style={{ fontSize: "0.875rem", marginTop: "0.5rem" }}>
                      Select a saved link from the list on the left to review its click traffic history.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer Branding */}
      <footer className="footer">
        <p>&copy; 2026 LinkNest URL Inc. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;

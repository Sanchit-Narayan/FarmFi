// FarmerForm.jsx
import { useState } from "react";
import "./farmerform.css";

const FARM_TYPES = [
  "Crop farming",
  "Dairy farming",
  "Poultry farming",
  "Horticulture",
  "Aquaculture",
  "Mixed farming",
  "Other",
];

const KYC_OPTIONS = ["pending", "verified", "rejected"];

const kycConfig = {
  "":         { label: "Not set",  className: "kyc-default",  dot: "⬤" },
  pending:    { label: "Pending",  className: "kyc-pending",  dot: "●" },
  verified:   { label: "Verified", className: "kyc-verified", dot: "✔" },
  rejected:   { label: "Rejected", className: "kyc-rejected", dot: "✖" },
};

const initialForm = {
  fullName:       "",
  email:          "",
  phone:          "",
  profilePicture: "",
  farmName:       "",
  farmType:       "",
  farmSizeAcres:  "",
  address:        "",
  city:           "",
  state:          "",
  pincode:        "",
  country:        "",
  kycStatus:      "",
  kycVerifiedAt:  "",
  verifiedBy:     "",
  totalBorrowed:  0,
  activeLoanCount: 0,
  creditScore:    0,
};

function FarmerForm() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: false }));
    setSaved(false);
  };

  const validate = () => {
    const newErrors = {};
    if (!form.fullName.trim()) newErrors.fullName = true;
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    // Replace with your actual API call
    console.log("Submitting farmer:", form);
    setSaved(true);
  };

  const handleReset = () => {
    setForm(initialForm);
    setErrors({});
    setSaved(false);
  };

  const kyc = kycConfig[form.kycStatus] || kycConfig[""];

  const avatarFallback = form.fullName
    ? form.fullName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : "👤";

  return (
    <div className="farmer-dashboard">

      {/* ── Header ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>Farmer profile</h1>
          <p>Manage and update farmer information</p>
        </div>
        <span className="collection-badge">⚡ Farmers collection</span>
      </div>

      {/* ── Stat Cards ── */}
      <div className="stats-row">
        <div className="stat-card green">
          <div className="stat-label">Total borrowed</div>
          <div className="stat-value">
            ₹{Number(form.totalBorrowed || 0).toLocaleString("en-IN")}
          </div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Active loans</div>
          <div className="stat-value">{form.activeLoanCount || 0}</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">Credit score</div>
          <div className="stat-value">{form.creditScore || 0}</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>

        {/* ── Personal Details ── */}
        <div className="form-section">
          <div className="section-header">
            <div className="section-icon icon-purple">👤</div>
            <span className="section-title">Personal details</span>
          </div>

          <div className="avatar-row">
            <div className="avatar-circle">
              {form.profilePicture ? (
                <img
                  src={form.profilePicture}
                  alt="Profile"
                  onError={(e) => { e.target.style.display = "none"; }}
                />
              ) : (
                avatarFallback
              )}
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor="profilePicture">Profile picture URL</label>
              <input
                type="url"
                id="profilePicture"
                name="profilePicture"
                placeholder="https://example.com/photo.jpg"
                value={form.profilePicture}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="fullName">
                Full name <span className="required-star">*</span>
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                placeholder="Ramesh Kumar"
                value={form.fullName}
                onChange={handleChange}
                className={errors.fullName ? "error" : ""}
                required
              />
              {errors.fullName && (
                <span className="hint" style={{ color: "#e11d48" }}>
                  Full name is required
                </span>
              )}
            </div>
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="ramesh@example.com"
                value={form.email}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="phone">Phone number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                placeholder="+91 99999 99999"
                value={form.phone}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* ── Farm Details ── */}
        <div className="form-section">
          <div className="section-header">
            <div className="section-icon icon-green">🌾</div>
            <span className="section-title">Farm details</span>
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="farmName">Farm name</label>
              <input
                type="text"
                id="farmName"
                name="farmName"
                placeholder="Green Valley Farm"
                value={form.farmName}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="farmType">Farm type</label>
              <select
                id="farmType"
                name="farmType"
                value={form.farmType}
                onChange={handleChange}
              >
                <option value="">Select type</option>
                {FARM_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="farmSizeAcres">Farm size (acres)</label>
              <input
                type="number"
                id="farmSizeAcres"
                name="farmSizeAcres"
                placeholder="0"
                min="0"
                step="0.1"
                value={form.farmSizeAcres}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* ── Address ── */}
        <div className="form-section">
          <div className="section-header">
            <div className="section-icon icon-blue">📍</div>
            <span className="section-title">Address</span>
          </div>
          <div className="grid-2">
            <div className="field col-span-2">
              <label htmlFor="address">Street address</label>
              <textarea
                id="address"
                name="address"
                placeholder="House no., street, village..."
                value={form.address}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="city">City</label>
              <input
                type="text"
                id="city"
                name="city"
                placeholder="Pune"
                value={form.city}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="state">State</label>
              <input
                type="text"
                id="state"
                name="state"
                placeholder="Maharashtra"
                value={form.state}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="pincode">Pincode</label>
              <input
                type="text"
                id="pincode"
                name="pincode"
                placeholder="411001"
                maxLength={10}
                value={form.pincode}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="country">Country</label>
              <input
                type="text"
                id="country"
                name="country"
                placeholder="India"
                value={form.country}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* ── KYC & Verification ── */}
        <div className="form-section">
          <div className="section-header">
            <div className="section-icon icon-rose">🛡️</div>
            <span className="section-title">KYC &amp; verification</span>
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="kycStatus">KYC status</label>
              <select
                id="kycStatus"
                name="kycStatus"
                value={form.kycStatus}
                onChange={handleChange}
              >
                <option value="">Not set</option>
                {KYC_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Status indicator</label>
              <div style={{ paddingTop: "4px" }}>
                <span className={`kyc-badge ${kyc.className}`}>
                  {kyc.dot} {kyc.label}
                </span>
              </div>
            </div>
            <div className="field">
              <label htmlFor="kycVerifiedAt">KYC verified at</label>
              <input
                type="datetime-local"
                id="kycVerifiedAt"
                name="kycVerifiedAt"
                value={form.kycVerifiedAt}
                onChange={handleChange}
              />
              <span className="hint">Leave blank if not yet verified</span>
            </div>
            <div className="field">
              <label htmlFor="verifiedBy">Verified by (User ID)</label>
              <input
                type="text"
                id="verifiedBy"
                name="verifiedBy"
                placeholder="ObjectId reference"
                value={form.verifiedBy}
                onChange={handleChange}
              />
              <span className="hint">References the User collection</span>
            </div>
          </div>
        </div>

        {/* ── Financial Info ── */}
        <div className="form-section">
          <div className="section-header">
            <div className="section-icon icon-amber">📊</div>
            <span className="section-title">Financial info</span>
          </div>
          <div className="grid-3">
            <div className="field">
              <label htmlFor="totalBorrowed">Total borrowed (₹)</label>
              <input
                type="number"
                id="totalBorrowed"
                name="totalBorrowed"
                placeholder="0"
                min="0"
                value={form.totalBorrowed}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="activeLoanCount">Active loans</label>
              <input
                type="number"
                id="activeLoanCount"
                name="activeLoanCount"
                placeholder="0"
                min="0"
                value={form.activeLoanCount}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="creditScore">Credit score</label>
              <input
                type="number"
                id="creditScore"
                name="creditScore"
                placeholder="0"
                min="0"
                max="900"
                value={form.creditScore}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* ── System Fields ── */}
        <div className="form-section system-section">
          <div className="section-header">
            <div className="section-icon icon-slate">🔒</div>
            <span className="section-title">System fields (read-only)</span>
          </div>
          <div className="grid-2">
            <div className="field">
              <label>User ID</label>
              <input readOnly value="Auto-assigned on creation" />
              <span className="hint">ObjectId — references User collection</span>
            </div>
            <div className="field">
              <label>Created at</label>
              <input readOnly value={new Date().toLocaleString("en-IN")} />
            </div>
            <div className="field">
              <label>Updated at</label>
              <input readOnly value={new Date().toLocaleString("en-IN")} />
            </div>
          </div>
        </div>

        {/* ── Actions ── */}
        <div className="form-actions">
          {saved && (
            <span style={{ fontSize: "0.85rem", color: "#16a34a", alignSelf: "center" }}>
              ✔ Farmer saved successfully
            </span>
          )}
          <button type="button" className="btn-reset" onClick={handleReset}>
            Reset
          </button>
          <button type="submit" className="btn-save">
            💾 Save farmer
          </button>
        </div>

      </form>
    </div>
  );
}
export default FarmerForm;
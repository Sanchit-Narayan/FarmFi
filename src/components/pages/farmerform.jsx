// Farmer profile page: view and edit your own profile (/profile)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header_KYC from "../global/Header_KYC";
import api, { errorMessage } from "../../api/client";
import { useAuth } from "../../auth/authContext";
import "./farmerform.css";

// Same values as the loan application form
const FARM_TYPES = [
  "Wheat",
  "Rice",
  "Coffee",
  "Cotton",
  "Maize",
  "Vegetable",
  "Dairy",
  "Poultry",
  "Mixed",
  "Other",
];

const kycConfig = {
  "Not Submitted": { label: "Not submitted", className: "kyc-default", dot: "⬤" },
  Pending:         { label: "Under review",  className: "kyc-pending", dot: "●" },
  Verified:        { label: "Verified",      className: "kyc-verified", dot: "✔" },
  Rejected:        { label: "Rejected",      className: "kyc-rejected", dot: "✖" },
};

const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  profilePicture: "",
  farmName: "",
  farmType: "",
  farmSizeAcres: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  country: "",
};

// Profile document from the API -> flat form fields
const toForm = (p = {}) => ({
  fullName: p.fullName || "",
  email: p.email || "",
  phone: p.phone || "",
  profilePicture: p.profilePicture || "",
  farmName: p.farmDetails?.farmName || "",
  farmType: p.farmDetails?.farmType || "",
  farmSizeAcres: p.farmDetails?.farmSize ?? "",
  address: p.farmDetails?.location?.address || "",
  city: p.farmDetails?.location?.city || "",
  state: p.farmDetails?.location?.state || "",
  pincode: p.farmDetails?.location?.pincode || "",
  country: p.farmDetails?.location?.country || "",
});

function FarmerForm() {
  const { refresh } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ loading: true, saving: false, saved: false, error: "" });

  useEffect(() => {
    api
      .get("/farmers/me")
      .then(({ data }) => {
        setProfile(data.data);
        setForm(toForm(data.data));
        setStatus((s) => ({ ...s, loading: false }));
      })
      .catch((err) =>
        setStatus((s) => ({ ...s, loading: false, error: errorMessage(err, "Could not load your profile.") }))
      );
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: false }));
    setStatus((s) => ({ ...s, saved: false }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.fullName.trim()) newErrors.fullName = true;
    if (!form.phone.trim()) newErrors.phone = true;
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setStatus((s) => ({ ...s, saving: true, error: "" }));
    try {
      const { email: _email, ...editable } = form; // email belongs to the account
      const { data } = await api.put("/farmers/me", editable);
      setProfile(data.data);
      setForm(toForm(data.data));
      setStatus((s) => ({ ...s, saving: false, saved: true }));
      refresh(); // header shows the new name
    } catch (err) {
      setStatus((s) => ({ ...s, saving: false, error: errorMessage(err, "Could not save your profile.") }));
    }
  };

  const handleReset = () => {
    setForm(toForm(profile || {}));
    setErrors({});
    setStatus((s) => ({ ...s, saved: false, error: "" }));
  };

  const kyc = kycConfig[profile?.kycStatus] || kycConfig["Not Submitted"];

  const avatarFallback = form.fullName
    ? form.fullName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : "👤";

  if (status.loading) {
    return (
      <>
        <Header_KYC />
        <div className="farmer-dashboard"><p>Loading your profile…</p></div>
      </>
    );
  }

  return (
    <>
    <Header_KYC />
    <div className="farmer-dashboard">

      {/* ── Header ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>My profile</h1>
          <p>Keep your contact and farm details up to date. Lenders see your farm details.</p>
        </div>
        <span className={`kyc-badge ${kyc.className}`}>
          KYC: {kyc.dot} {kyc.label}
        </span>
      </div>

      {/* ── Stat Cards ── */}
      <div className="stats-row">
        <div className="stat-card green">
          <div className="stat-label">Total borrowed</div>
          <div className="stat-value">
            ₹{Number(profile?.totalBorrowed || 0).toLocaleString("en-IN")}
          </div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Active loans</div>
          <div className="stat-value">{profile?.activeLoanCount || 0}</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">Documents on file</div>
          <div className="stat-value">{profile?.kycDocuments?.length || 0}</div>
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
              <input type="email" id="email" name="email" value={form.email} readOnly />
              <span className="hint">Linked to your account</span>
            </div>
            <div className="field">
              <label htmlFor="phone">
                Phone number <span className="required-star">*</span>
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                placeholder="+91 99999 99999"
                value={form.phone}
                onChange={handleChange}
                className={errors.phone ? "error" : ""}
              />
              {errors.phone && (
                <span className="hint" style={{ color: "#e11d48" }}>
                  Phone number is required
                </span>
              )}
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

        {/* ── KYC ── */}
        <div className="form-section">
          <div className="section-header">
            <div className="section-icon icon-rose">🛡️</div>
            <span className="section-title">KYC verification</span>
          </div>
          <p style={{ margin: 0 }}>
            Status: <span className={`kyc-badge ${kyc.className}`}>{kyc.dot} {kyc.label}</span>
            {profile?.kycStatus === "Rejected" && profile?.kycRejectionReason && (
              <> · Reason: {profile.kycRejectionReason}</>
            )}
          </p>
          {profile?.kycStatus !== "Verified" && (
            <p style={{ marginTop: "0.75rem" }}>
              <Link to="/kyc-verification">Upload your KYC documents →</Link>
            </p>
          )}
        </div>

        {/* ── Actions ── */}
        <div className="form-actions">
          {status.saved && (
            <span style={{ fontSize: "0.85rem", color: "#16a34a", alignSelf: "center" }}>
              ✔ Profile saved
            </span>
          )}
          {status.error && (
            <span role="alert" style={{ fontSize: "0.85rem", color: "#e11d48", alignSelf: "center" }}>
              {status.error}
            </span>
          )}
          <button type="button" className="btn-reset" onClick={handleReset}>
            Reset
          </button>
          <button type="submit" className="btn-save" disabled={status.saving}>
            {status.saving ? "Saving…" : "💾 Save profile"}
          </button>
        </div>

      </form>
    </div>
    </>
  );
}
export default FarmerForm;
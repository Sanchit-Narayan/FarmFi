// Farmer profile page: view and edit your own profile (/profile)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import AppShell from "../ui/AppShell";
import { Alert, Empty, PageHead, Skeleton, Stat, StatusBadge } from "../ui";
import api, { errorMessage } from "../../api/client";
import { useAuth } from "../../auth/authContext";
import { formatINR } from "../../utils/format";
import "../farmer/farmer.css";

// Same values as the loan application form
const FARM_TYPES = ["Wheat", "Rice", "Coffee", "Cotton", "Maize", "Vegetable", "Dairy", "Poultry", "Mixed", "Other"];

const KYC_LABEL = {
  "Not Submitted": "Not submitted",
  Pending: "Under review",
  Verified: "Verified",
  Rejected: "Rejected",
};

const emptyForm = {
  fullName: "", email: "", phone: "", profilePicture: "",
  farmName: "", farmType: "", farmSizeAcres: "",
  address: "", city: "", state: "", pincode: "", country: "",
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

const initials = (name) =>
  (name || "?").split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

function Field({ id, label, required, hint, error, span, children }) {
  return (
    <label className={`field ${span ? "span-all" : ""}`} htmlFor={id}>
      <span className="field-label">
        {label}
        {required && <span className="negative"> *</span>}
      </span>
      {children}
      {error ? <span className="field-hint negative">{error}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

function FarmerForm() {
  const { refresh } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ loading: true, saving: false, saved: false, error: "" });
  const [imgBroken, setImgBroken] = useState(false);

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
    if (name === "profilePicture") setImgBroken(false);
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    setStatus((s) => ({ ...s, saved: false }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!form.phone.trim()) newErrors.phone = "Phone number is required";
    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }
    setStatus((s) => ({ ...s, saving: true, saved: false, error: "" }));
    try {
      const { email: _email, ...editable } = form; // email belongs to the account
      const { data } = await api.put("/farmers/me", editable);
      setProfile(data.data);
      setForm(toForm(data.data));
      setStatus((s) => ({ ...s, saving: false, saved: true }));
      refresh(); // sidebar shows the new name
    } catch (err) {
      setStatus((s) => ({ ...s, saving: false, error: errorMessage(err, "Could not save your profile.") }));
    }
  };

  const handleReset = () => {
    setForm(toForm(profile || {}));
    setErrors({});
    setStatus((s) => ({ ...s, saved: false, error: "" }));
  };

  const input = (name, props = {}) => (
    <input id={`profile-${name}`} name={name} className="input" value={form[name]} onChange={handleChange} {...props} />
  );

  const kycStatus = profile?.kycStatus || "Not Submitted";

  return (
    <AppShell>
      <div className="page">
        <PageHead
          eyebrow="Account"
          title="Your profile"
          sub="Keep your contact and farm details current. Lenders see your farm details when they review a loan."
        />

        {status.loading ? (
          <div className="card"><Skeleton height={20} width="40%" /><div style={{ height: 12 }} /><Skeleton height={120} /></div>
        ) : !profile ? (
          <Empty title="We couldn’t load your profile">{status.error}</Empty>
        ) : (
          <>
            <div className="stat-row">
              <Stat label="Borrowed with FarmFi" value={formatINR(profile.totalBorrowed || 0)} />
              <Stat label="Active loans" value={profile.activeLoanCount || 0} />
              <Stat label="Documents on file" value={profile.kycDocuments?.length || 0} />
            </div>

            <div className="split">
              <form className="profile-form" onSubmit={handleSubmit} noValidate>
                <fieldset className="card">
                  <legend className="card-title">Personal details</legend>
                  <div className="profile-avatar-row">
                    <div className="profile-avatar" aria-hidden="true">
                      {form.profilePicture && !imgBroken ? (
                        <img src={form.profilePicture} alt="" onError={() => setImgBroken(true)} />
                      ) : (
                        initials(form.fullName)
                      )}
                    </div>
                    <Field id="profile-profilePicture" label="Photo link" hint="Optional. A link to a photo of you.">
                      {input("profilePicture", { type: "url", placeholder: "https://example.com/photo.jpg" })}
                    </Field>
                  </div>
                  <div className="form-grid">
                    <Field id="profile-fullName" label="Full name" required error={errors.fullName}>
                      {input("fullName", { placeholder: "Ramesh Kumar", "aria-invalid": !!errors.fullName })}
                    </Field>
                    <Field id="profile-phone" label="Phone" required error={errors.phone}>
                      {input("phone", { type: "tel", placeholder: "+91 99999 99999", "aria-invalid": !!errors.phone })}
                    </Field>
                    <Field id="profile-email" label="Email" hint="Linked to your account" span>
                      {input("email", { type: "email", readOnly: true })}
                    </Field>
                  </div>
                </fieldset>

                <fieldset className="card">
                  <legend className="card-title">Farm</legend>
                  <div className="form-grid">
                    <Field id="profile-farmName" label="Farm name" span>
                      {input("farmName", { placeholder: "Green Valley Farm" })}
                    </Field>
                    <Field id="profile-farmType" label="Main crop or activity">
                      <select id="profile-farmType" name="farmType" className="input" value={form.farmType} onChange={handleChange}>
                        <option value="">Select type</option>
                        {FARM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </Field>
                    <Field id="profile-farmSizeAcres" label="Size (acres)">
                      {input("farmSizeAcres", { type: "number", min: 0, step: 0.1, placeholder: "0" })}
                    </Field>
                  </div>
                </fieldset>

                <fieldset className="card">
                  <legend className="card-title">Address</legend>
                  <div className="form-grid">
                    <Field id="profile-address" label="Street and village" span>
                      <textarea id="profile-address" name="address" className="input" rows={2}
                        placeholder="House no., street, village" value={form.address} onChange={handleChange} />
                    </Field>
                    <Field id="profile-city" label="District / city">{input("city", { placeholder: "Pune" })}</Field>
                    <Field id="profile-state" label="State">{input("state", { placeholder: "Maharashtra" })}</Field>
                    <Field id="profile-pincode" label="PIN code">
                      {input("pincode", { inputMode: "numeric", maxLength: 10, placeholder: "411001" })}
                    </Field>
                    <Field id="profile-country" label="Country">{input("country", { placeholder: "India" })}</Field>
                  </div>
                </fieldset>

                {status.error && <Alert tone="error">{status.error}</Alert>}
                {status.saved && <Alert tone="success">Profile saved.</Alert>}

                <div className="profile-actions">
                  <button type="button" className="btn btn-ghost" onClick={handleReset}>Undo changes</button>
                  <button type="submit" className="btn btn-primary" disabled={status.saving}>
                    {status.saving ? "Saving…" : "Save profile"}
                  </button>
                </div>
              </form>

              <aside className="card profile-kyc">
                <div className="card-head">
                  <h2 className="card-title"><ShieldCheck size={18} aria-hidden="true" /> Verification</h2>
                  <StatusBadge status={kycStatus}>{KYC_LABEL[kycStatus] || kycStatus}</StatusBadge>
                </div>
                {kycStatus === "Verified" ? (
                  <p className="muted">Your documents are verified. You can apply for loans.</p>
                ) : kycStatus === "Pending" ? (
                  <p className="muted">A reviewer is checking your documents. This usually takes a day.</p>
                ) : (
                  <>
                    <p className="muted">
                      {kycStatus === "Rejected" && profile.kycRejectionReason
                        ? `Reason: ${profile.kycRejectionReason}`
                        : "Upload your ID and land papers to start borrowing."}
                    </p>
                    <Link to="/kyc-verification" className="btn btn-secondary btn-block">Upload documents</Link>
                  </>
                )}
              </aside>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

export default FarmerForm;

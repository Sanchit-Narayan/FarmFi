import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, FileText, ShieldCheck, Upload } from 'lucide-react';
import AppShell from '../ui/AppShell';
import { Alert, PageHead, Skeleton, StatusBadge } from '../ui';
import api, { errorMessage } from '../../api/client';
import '../farmer/farmer.css';

const MAX_SIZE = 5 * 1024 * 1024; // must match the backend limit
const ACCEPTED = ['application/pdf', 'image/jpeg', 'image/png'];

const DOCUMENTS = [
  { type: 'ID Proof', required: true, help: 'Aadhaar, PAN or voter ID' },
  { type: 'Farm Ownership', required: true, help: '7/12 extract, patta, land deed or lease agreement' },
  { type: 'Address Proof', required: false, help: 'Optional. Utility bill or bank statement' },
];

const STAGES = ['Upload documents', 'Reviewer checks them', 'Verified'];
const stageIndex = (status) => ({ 'Not Submitted': 0, Rejected: 0, Pending: 1, Verified: 2 })[status] ?? 0;

const KYCVerificationPage = () => {
  const [kyc, setKyc] = useState(null);
  const [files, setFiles] = useState({});
  const [agreed, setAgreed] = useState(false);
  const [message, setMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRefs = useRef({});

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/kyc/me');
      setKyc(data.kyc);
    } catch (err) {
      setMessage({ tone: 'error', text: errorMessage(err, 'Could not load your KYC status.') });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onFile = (type) => kyc?.documents.find((d) => d.documentType === type);
  const locked = kyc?.kycStatus === 'Verified' || kyc?.kycStatus === 'Pending';

  const choose = (type, file) => {
    if (file && !ACCEPTED.includes(file.type)) {
      setMessage({ tone: 'error', text: 'Upload a PDF, JPG or PNG file.' });
      return;
    }
    if (file && file.size > MAX_SIZE) {
      setMessage({ tone: 'error', text: 'That file is over the 5 MB limit.' });
      return;
    }
    setMessage(null);
    setFiles((prev) => ({ ...prev, [type]: file }));
  };

  const submit = async () => {
    const missing = DOCUMENTS.filter((d) => d.required && !files[d.type] && !onFile(d.type));
    if (missing.length) {
      setMessage({ tone: 'error', text: `Add your ${missing.map((d) => d.type).join(' and ')}.` });
      return;
    }
    const toUpload = Object.entries(files).filter(([, f]) => f);
    if (!toUpload.length) {
      setMessage({ tone: 'error', text: 'Choose at least one new file to upload.' });
      return;
    }
    if (!agreed) {
      setMessage({ tone: 'error', text: 'Confirm that the documents are yours and accurate.' });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      let last;
      for (const [documentType, file] of toUpload) {
        const body = new FormData();
        body.append('documentType', documentType);
        body.append('document', file);
        last = await api.post('/kyc/upload', body);
      }
      setKyc(last.data.kyc);
      setFiles({});
      setMessage({ tone: 'success', text: last.data.message });
    } catch (err) {
      setMessage({ tone: 'error', text: errorMessage(err, 'Upload failed. Try again.') });
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const status = kyc?.kycStatus || 'Not Submitted';
  const current = stageIndex(status);

  return (
    <AppShell>
      <div className="page">
        <PageHead
          title="Identity verification"
          sub="FarmFi checks every borrower before lenders can fund them. It protects you and the people backing your farm."
          actions={kyc && <StatusBadge status={status} />}
        />

        <ol className="tracker" aria-label="Verification progress">
          {STAGES.map((s, i) => (
            <li
              key={s}
              className={i < current || status === 'Verified' ? 'is-done' : i === current ? 'is-current' : ''}
              aria-current={i === current ? 'step' : undefined}
            >
              <span className="tracker-dot">{i < current || status === 'Verified' ? <CircleCheck size={16} /> : i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>

        {status === 'Verified' && (
          <Alert tone="success" action={<Link to="/apply-loan" className="btn btn-primary btn-sm">Apply for a loan</Link>}>
            <strong>You’re verified.</strong> You can now apply for loans.
          </Alert>
        )}
        {status === 'Pending' && (
          <Alert tone="info">
            <strong>Your documents are with a reviewer.</strong> This usually takes a day. You can apply as soon as they’re verified.
          </Alert>
        )}
        {status === 'Rejected' && (
          <Alert tone="error">
            <strong>Your documents were sent back.</strong> Reason: {kyc?.rejectionReason || 'not given'}. Upload corrected copies below.
          </Alert>
        )}

        <div className="split">
          <section className="card section">
            <div>
              <h2 className="card-title">Your documents</h2>
              <p className="caption">
                Names and addresses come from your <Link to="/profile">profile</Link>. Make sure they match your documents.
              </p>
            </div>

            {!kyc ? (
              <div style={{ display: 'grid', gap: 12 }}>
                <Skeleton height={64} />
                <Skeleton height={64} />
              </div>
            ) : (
              <div className="doc-list">
                {DOCUMENTS.map((doc) => {
                  const existing = onFile(doc.type);
                  const chosen = files[doc.type];
                  return (
                    <div key={doc.type} className="doc">
                      <div className="doc-head">
                        <FileText size={20} aria-hidden="true" />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="doc-title">
                            {doc.type} {doc.required ? '' : <span className="caption">(optional)</span>}
                          </div>
                          <div className="caption">{doc.help}</div>
                        </div>
                        {existing && <StatusBadge status={existing.verificationStatus} />}
                      </div>

                      {existing && (
                        <div className="doc-file">
                          <span className="doc-file-name">{existing.originalName || doc.type}</span>
                          <a href={existing.fileUrl} target="_blank" rel="noreferrer">View</a>
                        </div>
                      )}

                      {!locked && (
                        <>
                          <input
                            ref={(el) => {
                              inputRefs.current[doc.type] = el;
                            }}
                            type="file"
                            accept=".jpg,.jpeg,.png,.pdf"
                            aria-label={`${doc.type} file`}
                            hidden
                            onChange={(e) => {
                              choose(doc.type, e.target.files[0] || null);
                              e.target.value = '';
                            }}
                          />
                          {chosen ? (
                            <div className="doc-file is-new">
                              <span className="doc-file-name">{chosen.name}</span>
                              <button type="button" className="btn btn-ghost btn-sm" onClick={() => choose(doc.type, null)}>
                                Remove
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="dropzone"
                              onClick={() => inputRefs.current[doc.type]?.click()}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault();
                                choose(doc.type, e.dataTransfer.files[0] || null);
                              }}
                            >
                              <Upload size={18} aria-hidden="true" />
                              <span>{existing ? 'Replace file' : 'Choose a file or drop it here'}</span>
                              <span className="caption">PDF, JPG or PNG · up to 5 MB</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {message && <Alert tone={message.tone}>{message.text}</Alert>}

            {kyc && !locked && (
              <>
                <label className="check" htmlFor="kyc-agree">
                  <input id="kyc-agree" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                  <span>These documents are mine and the details in them are accurate.</span>
                </label>
                <button className="btn btn-primary btn-lg" onClick={submit} disabled={submitting}>
                  {submitting ? 'Uploading…' : 'Submit for review'}
                </button>
              </>
            )}
          </section>

          <aside className="card section">
            <ShieldCheck size={26} className="positive" aria-hidden="true" />
            <h2 className="card-title">Why we ask</h2>
            <ul className="ticks">
              <li>Lenders only fund farmers a reviewer has checked</li>
              <li>Your documents are seen only by you and FarmFi reviewers</li>
              <li>You verify once, then apply for as many loans as you need</li>
            </ul>
            <p className="caption">Clear, readable scans are verified fastest. Blurry or cropped documents are usually sent back.</p>
          </aside>
        </div>
      </div>
    </AppShell>
  );
};

export default KYCVerificationPage;

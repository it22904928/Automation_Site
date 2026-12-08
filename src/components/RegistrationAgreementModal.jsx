import React, { useState, useEffect } from 'react';

export default function RegistrationAgreementModal({
  open,
  includeProfessionalTerms,
  onCancel,
  onConfirm
}) {
  const [seekerAccepted, setSeekerAccepted] = useState(false);
  const [professionalAccepted, setProfessionalAccepted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setSeekerAccepted(false);
      setProfessionalAccepted(false);
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!seekerAccepted || (includeProfessionalTerms && !professionalAccepted)) {
      setError('Please accept all required agreements to continue.');
      return;
    }
    onConfirm();
  };

  return (
    <div className="modal-backdrop">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Registration agreement"
      >
        <div className="cluster-between">
          <h3 className="h3">Registration Agreement</h3>
          {onCancel && (
            <button type="button" className="btn sm" onClick={onCancel} aria-label="Close agreement">
              ×
            </button>
          )}
        </div>

        <p className="muted" style={{ margin: 0 }}>
          Before continuing, please review and accept our community and platform terms.
        </p>

        <form className="form" onSubmit={handleSubmit}>
          <label className="cluster" style={{ alignItems: 'flex-start', cursor: 'pointer' }}>
            <input
              type="checkbox"
              name="seeker_terms"
              checked={seekerAccepted}
              onChange={(e) => {
                setSeekerAccepted(e.target.checked);
                setError('');
              }}
              style={{ marginTop: '0.25rem' }}
            />
            <span>
              I agree to the <strong>Seeker Terms &amp; Community Guidelines</strong>, including respectful
              communication and accurate contact requests.
            </span>
          </label>

          {includeProfessionalTerms && (
            <label className="cluster" style={{ alignItems: 'flex-start', cursor: 'pointer' }}>
              <input
                type="checkbox"
                name="professional_terms"
                checked={professionalAccepted}
                onChange={(e) => {
                  setProfessionalAccepted(e.target.checked);
                  setError('');
                }}
                style={{ marginTop: '0.25rem' }}
              />
              <span>
                I agree to the <strong>Professional Service Provider Terms</strong>, including honest
                representation of skills, rates, and service coverage.
              </span>
            </label>
          )}

          {error && <div className="error-text">{error}</div>}

          <div className="cluster" style={{ justifyContent: 'flex-end' }}>
            {onCancel && (
              <button type="button" className="btn" onClick={onCancel}>
                Cancel
              </button>
            )}
            <button type="submit" className="btn primary">
              I agree and continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

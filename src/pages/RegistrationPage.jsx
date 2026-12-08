import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, CURRENCIES, findCategoryByName } from '../data/categories';
import { useApp } from '../context/AppContext';
import LeafletMapPicker from '../components/LeafletMapPicker';
import ImageCropModal from '../components/ImageCropModal';
import RegistrationAgreementModal from '../components/RegistrationAgreementModal';

const PASSWORD_RULE_MESSAGE =
  'Password must be at least 8 characters and include 1 uppercase letter, 1 number, and 1 special character.';

function isValidPassword(value) {
  if (!value || value.length < 8) return false;
  if (!/[A-Z]/.test(value)) return false;
  if (!/[0-9]/.test(value)) return false;
  if (!/[^A-Za-z0-9]/.test(value)) return false;
  return true;
}

export default function RegistrationPage() {
  const { isEmailRegistered, registerAccount } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState('form'); // 'form' | 'verify'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState('seeker'); // 'seeker' | 'both'

  // Both / Professional fields
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [rateCurrency, setRateCurrency] = useState('LKR');
  const [primaryWorkArea, setPrimaryWorkArea] = useState('');
  const [preferredAreas, setPreferredAreas] = useState('');
  const [serviceRadius, setServiceRadius] = useState('10');
  const [servicePin, setServicePin] = useState(null);

  // Shared location/profile fields
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Sri Lanka');
  const [bio, setBio] = useState('');

  // Optional profile photo + cropper
  const [pendingCropFile, setPendingCropFile] = useState(null);
  const [croppedPreviewUrl, setCroppedPreviewUrl] = useState('');
  const [croppedDataUrl, setCroppedDataUrl] = useState('');

  // Modals & verification
  const [showAgreement, setShowAgreement] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [error, setError] = useState('');

  const availableSubCategories = useMemo(() => {
    const found = findCategoryByName(category);
    return found ? found.subCategories : [];
  }, [category]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setServicePin({ lat: 6.9271, lng: 79.8612 });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setServicePin({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6))
        });
      },
      () => {
        setServicePin({ lat: 6.9271, lng: 79.8612 });
      },
      { timeout: 6000 }
    );
  };

  const handleClearPin = () => {
    setServicePin(null);
  };

  const handleProfileFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setPendingCropFile(file);
    e.target.value = '';
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Email is required.');
      return;
    }

    if (!isValidPassword(password)) {
      setError(PASSWORD_RULE_MESSAGE);
      return;
    }

    if (role === 'both' && (!category || !subCategory)) {
      setError('Please select a specialty category and sub-category.');
      return;
    }

    if (isEmailRegistered(email)) {
      setError('This email is already registered.');
      return;
    }

    setShowAgreement(true);
  };

  const handleAgreementConfirm = () => {
    setShowAgreement(false);
    if (isEmailRegistered(email)) {
      setError('This email is already registered.');
      return;
    }
    setVerifyEmail(email.trim());
    setVerifyCode('');
    setError('');
    setStep('verify');
  };

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    setError('');
    const code = verifyCode.trim();
    if (!/^\d{6}$/.test(code)) {
      setError('Please enter a valid 6-digit verification code.');
      return;
    }

    const res = registerAccount({
      email: verifyEmail || email,
      password,
      displayName: displayName.trim() || (verifyEmail || email).split('@')[0],
      role,
      category,
      subCategory,
      experienceYears,
      hourlyRate,
      rateCurrency,
      primaryWorkArea,
      preferredSurroundingAreas: preferredAreas,
      serviceRadiusKm: serviceRadius,
      serviceLocation: servicePin,
      city,
      country,
      bio,
      avatarUrl: croppedDataUrl
    });

    if (!res.ok) {
      setError(res.error);
      setStep('form');
      return;
    }

    navigate('/');
  };

  if (step === 'verify') {
    return (
      <div className="card auth-card stack">
        <div>
          <h1 className="h2">Verify your email</h1>
          <p className="muted" style={{ margin: '0.3rem 0 0' }}>
            Enter the 6-digit verification code sent to your email address. (Demo code:{' '}
            <strong>123456</strong>)
          </p>
        </div>

        <form className="form" onSubmit={handleVerifySubmit}>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              required
              value={verifyEmail}
              onChange={(e) => setVerifyEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label>6-digit code</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              placeholder="123456"
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
            />
          </div>

          {error && (
            <div className="error-text" style={{ color: 'crimson' }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn primary">
            Verify and continue
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="card auth-card stack">
      <div>
        <h1 className="h2">Create account</h1>
        <p className="muted" style={{ margin: '0.25rem 0 0' }}>
          Join as a Seeker or offer your services with a Both account.
        </p>
      </div>

      {/* Google Identity Services-compatible iframe wrapper */}
      <div className="google-auth-wrap">
        <iframe title="Continue with Google" src="/google-auth-button" />
      </div>

      <div className="divider">or register with email</div>

      <form className="form" onSubmit={handleFormSubmit}>
        <div className="field">
          <label>Email</label>
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Password</label>
          <input
            type="password"
            required
            placeholder="Min 8 chars, 1 uppercase, 1 number, 1 symbol"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Display name</label>
          <input
            type="text"
            placeholder="Your public display name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Registering as</label>
          <div className="radio-group">
            <label className={`radio-option${role === 'seeker' ? ' selected' : ''}`}>
              <input
                type="radio"
                name="role"
                value="seeker"
                checked={role === 'seeker'}
                onChange={() => {
                  setRole('seeker');
                  setError('');
                }}
              />
              <span>Seeker</span>
            </label>
            <label className={`radio-option${role === 'both' ? ' selected' : ''}`}>
              <input
                type="radio"
                name="role"
                value="both"
                checked={role === 'both'}
                onChange={() => {
                  setRole('both');
                  setError('');
                }}
              />
              <span>Both (Seeker &amp; Professional)</span>
            </label>
          </div>
        </div>

        {role === 'both' && (
          <div className="stack" style={{ padding: '1rem', borderRadius: '10px', background: '#f8fafc', border: '1px solid var(--border)' }}>
            <div className="h3">Professional Details</div>

            <div className="form-grid-2">
              <div className="field">
                <label>Category</label>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setSubCategory('');
                  }}
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Sub-category</label>
                <select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  disabled={!category}
                >
                  <option value="">Select sub-category</option>
                  {availableSubCategories.map((sub) => (
                    <option key={sub.id} value={sub.name}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Experience (years)</label>
                <input
                  type="number"
                  min="0"
                  max="80"
                  placeholder="e.g., 2"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                />
              </div>

              <div className="field">
                <label>Hourly rate</label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g., 1500"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Rate currency</label>
                <select value={rateCurrency} onChange={(e) => setRateCurrency(e.target.value)}>
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Service radius (km)</label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  placeholder="e.g., 10"
                  value={serviceRadius}
                  onChange={(e) => setServiceRadius(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>Primary work area</label>
              <input
                type="text"
                placeholder="e.g., Colombo 05"
                value={primaryWorkArea}
                onChange={(e) => setPrimaryWorkArea(e.target.value)}
              />
            </div>

            <div className="field">
              <label>Preferred surrounding areas</label>
              <input
                type="text"
                placeholder="e.g., Nugegoda, Rajagiriya, Battaramulla"
                value={preferredAreas}
                onChange={(e) => setPreferredAreas(e.target.value)}
              />
            </div>

            <div className="field">
              <label>Service location pin</label>
              <LeafletMapPicker value={servicePin} onChange={setServicePin} height={220} />
              {servicePin && (
                <div className="muted">
                  Selected: {servicePin.lat.toFixed(5)}, {servicePin.lng.toFixed(5)}
                </div>
              )}
              <div className="cluster" style={{ marginTop: '0.35rem' }}>
                <button type="button" className="btn sm" onClick={handleUseMyLocation}>
                  Use my location
                </button>
                <button type="button" className="btn sm danger" onClick={handleClearPin}>
                  Clear pin
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="form-grid-2">
          <div className="field">
            <label>City</label>
            <input
              type="text"
              placeholder="e.g., Kurunegala"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Country</label>
            <input
              type="text"
              placeholder="Sri Lanka"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label>Bio</label>
          <textarea
            placeholder="Tell others a little about yourself..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Profile picture (optional)</label>
          <div className="cluster">
            {croppedPreviewUrl && (
              <img src={croppedPreviewUrl} alt="Profile preview" className="avatar-md" />
            )}
            <input type="file" accept="image/*" onChange={handleProfileFileChange} />
          </div>
        </div>

        {error && (
          <div className="error-text" style={{ color: 'crimson' }}>
            {error}
          </div>
        )}

        <button type="submit" className="btn primary">
          Create account
        </button>
      </form>

      <div className="cluster-between">
        <span className="muted">Already have an account?</span>
        <Link to="/signin" className="btn sm">
          Sign in
        </Link>
      </div>

      <ImageCropModal
        file={pendingCropFile}
        onCancel={() => setPendingCropFile(null)}
        onConfirm={({ blobUrl, dataUrl }) => {
          setCroppedPreviewUrl(blobUrl);
          setCroppedDataUrl(dataUrl);
          setPendingCropFile(null);
        }}
      />

      <RegistrationAgreementModal
        open={showAgreement}
        includeProfessionalTerms={role === 'both'}
        onCancel={() => setShowAgreement(false)}
        onConfirm={handleAgreementConfirm}
      />
    </div>
  );
}

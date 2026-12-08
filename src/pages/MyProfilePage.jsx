import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, CURRENCIES, findCategoryByName } from '../data/categories';
import { useApp } from '../context/AppContext';
import LeafletMapPicker from '../components/LeafletMapPicker';
import ImageCropModal from '../components/ImageCropModal';
import RegistrationAgreementModal from '../components/RegistrationAgreementModal';

const MAX_PROFILE_IMAGE_BYTES = 3 * 1024 * 1024;
const BIO_MAX_LENGTH = 2000;
const SUGGESTED_TAGS = ['react', 'plumbing', 'mathematics', 'ui/ux', 'qa', 'wordpress', 'emergency'];

function compressImageToDataUrl(file, maxDimension = 560) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not load image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not load image'));
      img.onload = () => {
        if (img.naturalWidth === 0) {
          reject(new Error('Could not load image'));
          return;
        }
        const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function WorkSectionEditor({
  label,
  works,
  setWorks,
  onError
}) {
  const [uploadingIndex, setUploadingIndex] = useState(-1);

  const handleAddWork = () => {
    if (works.length >= 2) return;
    setWorks((prev) => [...prev, { title: '', description: '', images: [] }]);
  };

  const handleRemoveWork = (index) => {
    setWorks((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleChangeField = (index, field, value) => {
    setWorks((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleImageUpload = async (index, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const currentImages = works[index]?.images || [];
    if (currentImages.length >= 3) {
      onError('Maximum limit of 3 images per work item reached.');
      return;
    }

    setUploadingIndex(index);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setWorks((prev) =>
        prev.map((item, idx) => {
          if (idx !== index) return item;
          if (item.images.length >= 3) return item;
          return { ...item, images: [...item.images, dataUrl] };
        })
      );
    } catch {
      onError('Could not load image');
    } finally {
      setUploadingIndex(-1);
    }
  };

  const handleRemoveImage = (workIndex, imageIndex) => {
    setWorks((prev) =>
      prev.map((item, idx) =>
        idx === workIndex
          ? { ...item, images: item.images.filter((_, i) => i !== imageIndex) }
          : item
      )
    );
  };

  return (
    <div className="field">
      <label>{label}</label>
      <div className="stack">
        {works.length === 0 ? (
          <div className="muted">No work items added yet.</div>
        ) : (
          works.map((work, idx) => (
            <div key={idx} className="work-item-card">
              <div className="cluster" style={{ justifyContent: 'space-between' }}>
                <div className="specialty-main">Work {idx + 1}</div>
                <button
                  type="button"
                  className="btn sm danger"
                  onClick={() => handleRemoveWork(idx)}
                >
                  Remove
                </button>
              </div>

              <div className="field">
                <label>Title</label>
                <input
                  type="text"
                  required
                  placeholder="Enter project or work title"
                  value={work.title}
                  onChange={(e) => handleChangeField(idx, 'title', e.target.value)}
                />
              </div>

              <div className="field">
                <label>Description</label>
                <textarea
                  placeholder="Describe what you did..."
                  value={work.description}
                  onChange={(e) => handleChangeField(idx, 'description', e.target.value)}
                />
              </div>

              <div className="field">
                <label>Images ({work.images.length}/3)</label>
                <input
                  type="file"
                  accept="image/*"
                  disabled={work.images.length >= 3 || uploadingIndex === idx}
                  onChange={(e) => handleImageUpload(idx, e)}
                />
                {uploadingIndex === idx && <div>Uploading image...</div>}
                {work.images.length > 0 && (
                  <div className="work-images-grid">
                    {work.images.map((src, imgIdx) => (
                      <div key={imgIdx} className="work-image-wrap">
                        <img src={src} alt={`Work ${idx + 1} preview ${imgIdx + 1}`} className="work-image-preview" />
                        <button
                          type="button"
                          className="work-image-remove"
                          aria-label="Remove work image"
                          onClick={() => handleRemoveImage(idx, imgIdx)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        <div>
          <button
            type="button"
            className="btn sm"
            disabled={works.length >= 2}
            onClick={handleAddWork}
          >
            Add work
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MyProfilePage() {
  const { currentUser, updateCurrentUserProfile } = useApp();

  const [role, setRole] = useState('seeker');
  const [displayName, setDisplayName] = useState('');
  const [gender, setGender] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');

  // Profile picture state
  const [savedAvatarUrl, setSavedAvatarUrl] = useState('');
  const [previewBlobUrl, setPreviewBlobUrl] = useState('');
  const [pendingAvatarDataUrl, setPendingAvatarDataUrl] = useState('');
  const [pendingCropFile, setPendingCropFile] = useState(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // Professional/Both state
  const [specialties, setSpecialties] = useState([]);
  const [specialtyCategory, setSpecialtyCategory] = useState('');
  const [specialtySubCategory, setSpecialtySubCategory] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [rateCurrency, setRateCurrency] = useState('LKR');
  const [serviceRadiusKm, setServiceRadiusKm] = useState('15');
  const [primaryWorkArea, setPrimaryWorkArea] = useState('');
  const [preferredSurroundingAreas, setPreferredSurroundingAreas] = useState('');
  const [serviceLocation, setServiceLocation] = useState(null);
  const [lastWorks, setLastWorks] = useState([]);
  const [preferredWorks, setPreferredWorks] = useState([]);

  // Feedback & modal
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showAgreementModal, setShowAgreementModal] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);

  useEffect(() => {
    if (!currentUser) return;
    setRole(currentUser.role || 'seeker');
    setDisplayName(currentUser.displayName || '');
    setGender(currentUser.gender || '');
    setCountryCode(currentUser.countryCode || '');
    setCity(currentUser.city || '');
    setBio(currentUser.bio || '');
    setSavedAvatarUrl(currentUser.avatarUrl || '');
    setPreviewBlobUrl('');
    setPendingAvatarDataUrl('');
    setSpecialties(currentUser.specialties || []);
    setTags(currentUser.tags || []);
    setExperienceYears(currentUser.experienceYears ?? '');
    setHourlyRate(currentUser.hourlyRate ?? '');
    setRateCurrency(currentUser.rateCurrency || 'LKR');
    setServiceRadiusKm(currentUser.serviceRadiusKm ?? '15');
    setPrimaryWorkArea(currentUser.primaryWorkArea || '');
    setPreferredSurroundingAreas(currentUser.preferredSurroundingAreas || '');
    setServiceLocation(currentUser.serviceLocation || null);
    setLastWorks(currentUser.lastWorks || []);
    setPreferredWorks(currentUser.preferredWorks || []);
  }, [currentUser]);

  const availableSubCategories = useMemo(() => {
    const found = findCategoryByName(specialtyCategory);
    return found ? found.subCategories : [];
  }, [specialtyCategory]);

  if (!currentUser) {
    return (
      <div className="card auth-card stack">
        <h2 className="h2">Sign in required</h2>
        <p className="muted">Please sign in to view and edit your profile.</p>
        <div>
          <Link to="/signin" className="btn primary">
            Go to Sign in
          </Link>
        </div>
      </div>
    );
  }

  const isProfessionalRole = role === 'professional' || role === 'both';

  const handleProfilePictureSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStatusMessage('');
    setErrorMessage('');

    if (file.size > MAX_PROFILE_IMAGE_BYTES) {
      setErrorMessage('File exceeds maximum size limit of 3 MB.');
      return;
    }
    setPendingCropFile(file);
  };

  const handleUploadPhoto = () => {
    setErrorMessage('');
    setStatusMessage('');
    if (!pendingAvatarDataUrl) {
      setErrorMessage('Please select and crop a photo first.');
      return;
    }
    setIsUploadingPhoto(true);
    setTimeout(() => {
      updateCurrentUserProfile({ avatarUrl: pendingAvatarDataUrl });
      setSavedAvatarUrl(pendingAvatarDataUrl);
      setPreviewBlobUrl('');
      setPendingAvatarDataUrl('');
      setIsUploadingPhoto(false);
      setStatusMessage('Profile picture updated.');
    }, 80);
  };

  const handleSpecialtyCategoryChange = (e) => {
    setSpecialtyCategory(e.target.value);
    setSpecialtySubCategory('');
  };

  const handleSpecialtySubCategoryChange = (e) => {
    const subName = e.target.value;
    setSpecialtySubCategory(subName);
    if (!specialtyCategory || !subName) return;

    const catObj = findCategoryByName(specialtyCategory);
    const subObj = catObj?.subCategories.find((s) => s.name === subName);
    setSpecialties((prev) => {
      const exists = prev.some(
        (s) => s.category === specialtyCategory && s.subCategory === subName
      );
      if (exists) return prev;
      return [
        ...prev,
        {
          category: specialtyCategory,
          subCategory: subName,
          subCategoryId: subObj?.id || ''
        }
      ];
    });
    setSpecialtySubCategory('');
  };

  const handleClearSpecialties = () => {
    setSpecialties([]);
    setSpecialtyCategory('');
    setSpecialtySubCategory('');
  };

  const addTagValue = (raw) => {
    const normalized = (raw || '').trim().toLowerCase();
    if (!normalized) return;
    setTags((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    setTagInput('');
  };

  const handleTagInputChange = (e) => {
    const val = e.target.value;
    if (val.includes(',')) {
      const parts = val.split(',');
      parts.slice(0, -1).forEach((part) => addTagValue(part));
      setTagInput(parts[parts.length - 1]);
    } else {
      setTagInput(val);
    }
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTagValue(tagInput);
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setServiceLocation({ lat: 6.9271, lng: 79.8612 });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setServiceLocation({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6))
        });
      },
      () => {
        setErrorMessage('Could not obtain current browser location.');
      },
      { enableHighAccuracy: false, maximumAge: 0, timeout: 30000 }
    );
  };

  const handleClearServicePin = () => {
    setServiceLocation(null);
  };

  const commitProfileSave = (payload) => {
    updateCurrentUserProfile(payload);
    if (payload.avatarUrl) {
      setSavedAvatarUrl(payload.avatarUrl);
      setPreviewBlobUrl('');
      setPendingAvatarDataUrl('');
    }
    setErrorMessage('');
    setStatusMessage('Profile updated.');
  };

  const handleSaveChanges = (e) => {
    e.preventDefault();
    setStatusMessage('');
    setErrorMessage('');

    if (!displayName.trim()) {
      setErrorMessage('Display name is required.');
      return;
    }

    if (countryCode.trim() && !/^[A-Za-z]{2}$/.test(countryCode.trim())) {
      setErrorMessage('Country code is invalid. Please enter a 2-letter ISO code.');
      return;
    }

    if (city.trim() && /\d/.test(city.trim())) {
      setErrorMessage('City format is invalid. Please use alphabetic characters only.');
      return;
    }

    if (bio.length > BIO_MAX_LENGTH) {
      setErrorMessage(`Bio exceeds the maximum length limit of ${BIO_MAX_LENGTH} characters.`);
      return;
    }

    if (isProfessionalRole) {
      if (specialties.length === 0) {
        setErrorMessage('Please add at least one specialty for professional role');
        return;
      }

      if (experienceYears !== '' && (Number.isNaN(Number(experienceYears)) || Number(experienceYears) < 0)) {
        setErrorMessage('Experience years must be a valid non-negative number.');
        return;
      }

      if (serviceRadiusKm !== '') {
        const radius = Number(serviceRadiusKm);
        if (Number.isNaN(radius) || radius < 1 || radius > 200) {
          setErrorMessage('Service radius distance must be between 1 and 200 km.');
          return;
        }
      }

      for (const work of [...lastWorks, ...preferredWorks]) {
        if (!work.title || !work.title.trim()) {
          setErrorMessage('Work title is required and cannot be blank.');
          return;
        }
      }
    }

    const payload = {
      role,
      displayName: displayName.trim(),
      gender,
      countryCode: countryCode.trim().toUpperCase(),
      city: city.trim(),
      bio,
      avatarUrl: pendingAvatarDataUrl || savedAvatarUrl,
      specialties,
      tags,
      experienceYears: String(experienceYears ?? ''),
      hourlyRate: String(hourlyRate ?? ''),
      rateCurrency,
      serviceRadiusKm: String(serviceRadiusKm ?? ''),
      primaryWorkArea: primaryWorkArea.trim(),
      preferredSurroundingAreas: preferredSurroundingAreas.trim(),
      serviceLocation,
      lastWorks,
      preferredWorks
    };

    if (isProfessionalRole && !currentUser.acceptedProfessionalTerms) {
      setPendingPayload({ ...payload, acceptedSeekerTerms: true, acceptedProfessionalTerms: true });
      setShowAgreementModal(true);
      return;
    }

    commitProfileSave(payload);
  };

  const activeAvatarSrc = previewBlobUrl || savedAvatarUrl;

  return (
    <div className="card stack" style={{ maxWidth: '860px', margin: '0 auto' }}>
      <div>
        <h1 className="h2">My Profile</h1>
        <p className="muted" style={{ margin: '0.25rem 0 0' }}>
          Manage your account details, specialties, service map, and portfolio works.
        </p>
      </div>

      <form className="form" onSubmit={handleSaveChanges}>
        <div className="form-grid-2">
          <div className="field">
            <label>Email</label>
            <input type="email" value={currentUser.email} readOnly disabled />
          </div>

          <div className="field">
            <label>Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="seeker">Seeker</option>
              <option value="professional">Professional</option>
              <option value="both">Both</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label>Display name</label>
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Profile picture</label>
          <div className="cluster">
            {activeAvatarSrc && (
              <img src={activeAvatarSrc} alt="Profile" className="avatar-lg" />
            )}
            <input type="file" accept="image/*" onChange={handleProfilePictureSelect} />
            <button
              type="button"
              className="btn sm"
              onClick={handleUploadPhoto}
              disabled={isUploadingPhoto}
            >
              {isUploadingPhoto ? 'Uploading...' : 'Upload photo'}
            </button>
          </div>
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label>Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="field">
            <label>Country code</label>
            <input
              type="text"
              placeholder="e.g., LK"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label>City</label>
          <input
            type="text"
            placeholder="e.g., Colombo"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Bio</label>
          <textarea
            maxLength={BIO_MAX_LENGTH}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell others about yourself..."
          />
          <span className="muted" style={{ fontSize: '0.8rem' }}>
            {bio.length}/{BIO_MAX_LENGTH} characters
          </span>
        </div>

        {isProfessionalRole && (
          <div className="stack" style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
            <h2 className="h3">Professional Information</h2>

            <div className="form-grid-2">
              <div className="field">
                <label>Category</label>
                <select value={specialtyCategory} onChange={handleSpecialtyCategoryChange}>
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
                  value={specialtySubCategory}
                  onChange={handleSpecialtySubCategoryChange}
                  disabled={!specialtyCategory}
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

            <div className="field">
              <label>Specialties ({specialties.length})</label>
              <div className="stack-sm">
                {specialties.length === 0 ? (
                  <div className="muted">No specialties selected yet.</div>
                ) : (
                  <>
                    {specialties.map((s) => (
                      <div key={`${s.category}-${s.subCategory}`} className="specialty-item">
                        <div>
                          <div className="specialty-main">{s.category}</div>
                          <div className="specialty-sub">{s.subCategory}</div>
                        </div>
                        <button
                          type="button"
                          className="btn sm danger"
                          onClick={() =>
                            setSpecialties((prev) =>
                              prev.filter(
                                (item) =>
                                  !(item.category === s.category && item.subCategory === s.subCategory)
                              )
                            )
                          }
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    <div>
                      <button type="button" className="btn sm" onClick={handleClearSpecialties}>
                        Clear all
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="field">
              <label>Tags ({tags.length})</label>
              <div className="stack-sm">
                <div className="cluster">
                  <input
                    type="text"
                    placeholder="Type a tag and press Enter or comma"
                    value={tagInput}
                    onChange={handleTagInputChange}
                    onKeyDown={handleTagKeyDown}
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() => addTagValue(tagInput)}
                  >
                    Add tag
                  </button>
                </div>

                <div className="cluster">
                  {tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="tag-chip-button"
                      onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                    >
                      {tag} ×
                    </button>
                  ))}
                </div>

                <div className="suggested-tags-panel">
                  <span className="muted" style={{ fontSize: '0.8rem', marginRight: '0.5rem' }}>
                    Suggested:
                  </span>
                  <div className="cluster" style={{ display: 'inline-flex', gap: '0.35rem' }}>
                    {SUGGESTED_TAGS.filter((t) => !tags.includes(t)).map((sTag) => (
                      <button
                        key={sTag}
                        type="button"
                        className="chip"
                        style={{ cursor: 'pointer' }}
                        onClick={() => addTagValue(sTag)}
                      >
                        + {sTag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Experience (years)</label>
                <input
                  type="number"
                  min="0"
                  max="80"
                  step="1"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                />
              </div>

              <div className="field">
                <label>Hourly rate</label>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Rate currency</label>
                <select value={rateCurrency} onChange={(e) => setRateCurrency(e.target.value)}>
                  {CURRENCIES.map((code) => (
                    <option key={code} value={code}>
                      {code}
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
                  step="1"
                  value={serviceRadiusKm}
                  onChange={(e) => setServiceRadiusKm(e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid-2">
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
                  placeholder="e.g., Nugegoda, Rajagiriya"
                  value={preferredSurroundingAreas}
                  onChange={(e) => setPreferredSurroundingAreas(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>Service location pin</label>
              <LeafletMapPicker
                value={serviceLocation}
                onChange={setServiceLocation}
                height={270}
              />
              {serviceLocation && (
                <div className="muted">
                  Selected: {serviceLocation.lat.toFixed(5)}, {serviceLocation.lng.toFixed(5)}
                </div>
              )}
              <div className="cluster" style={{ marginTop: '0.35rem' }}>
                <button type="button" className="btn sm" onClick={handleUseMyLocation}>
                  Use my location
                </button>
                <button type="button" className="btn sm danger" onClick={handleClearServicePin}>
                  Clear pin
                </button>
              </div>
            </div>

            <WorkSectionEditor
              label="My last two works"
              works={lastWorks}
              setWorks={setLastWorks}
              onError={setErrorMessage}
            />

            <WorkSectionEditor
              label="My preferred two works"
              works={preferredWorks}
              setWorks={setPreferredWorks}
              onError={setErrorMessage}
            />
          </div>
        )}

        <button type="submit" className="btn primary" style={{ alignSelf: 'flex-start' }}>
          Save Changes
        </button>

        {errorMessage && (
          <div className="muted" style={{ color: 'crimson', fontWeight: 600 }}>
            {errorMessage}
          </div>
        )}

        {!errorMessage && statusMessage && (
          <div className="muted" style={{ color: '#15803d', fontWeight: 600 }}>
            {statusMessage}
          </div>
        )}
      </form>

      <ImageCropModal
        file={pendingCropFile}
        onCancel={() => setPendingCropFile(null)}
        onConfirm={({ blobUrl, dataUrl }) => {
          setPreviewBlobUrl(blobUrl);
          setPendingAvatarDataUrl(dataUrl);
          setPendingCropFile(null);
        }}
      />

      <RegistrationAgreementModal
        open={showAgreementModal}
        includeProfessionalTerms={true}
        onCancel={() => {
          setShowAgreementModal(false);
          setPendingPayload(null);
        }}
        onConfirm={() => {
          setShowAgreementModal(false);
          if (pendingPayload) {
            commitProfileSave(pendingPayload);
            setPendingPayload(null);
          }
        }}
      />
    </div>
  );
}

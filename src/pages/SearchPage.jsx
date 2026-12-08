import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CATEGORIES,
  CURRENCIES,
  findCategoryByName,
  findSubCategoryById,
  formatConvertedRate
} from '../data/categories';
import { useApp } from '../context/AppContext';
import LeafletMapPicker from '../components/LeafletMapPicker';
import MessageRequestModal from '../components/MessageRequestModal';

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function matchesKeyword(pro, rawQuery) {
  const q = (rawQuery || '').trim().toLowerCase();
  if (!q) return true;

  // Check aliases on matching categories/subcategories
  const aliasMatches = CATEGORIES.some((cat) =>
    cat.subCategories.some((sub) => {
      const subHit =
        sub.name.toLowerCase().includes(q) ||
        q.includes(sub.name.toLowerCase()) ||
        (sub.aliases || []).some((a) => a.includes(q) || q.includes(a));
      if (!subHit) return false;
      return (
        pro.subCategoryId === sub.id ||
        pro.subCategory.toLowerCase() === sub.name.toLowerCase() ||
        (pro.specialties || []).some(
          (s) => s.subCategoryId === sub.id || s.subCategory.toLowerCase() === sub.name.toLowerCase()
        )
      );
    })
  );
  if (aliasMatches) return true;

  const haystack = [
    pro.displayName,
    pro.category,
    pro.subCategory,
    pro.city,
    pro.primaryWorkArea,
    pro.preferredSurroundingAreas,
    pro.bio,
    ...(pro.tags || []),
    ...(pro.specialties || []).flatMap((s) => [s.category, s.subCategory])
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return haystack.includes(q);
}

export default function SearchPage() {
  const { professionals } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') || '';
  const urlLocation = searchParams.get('location') || '';
  const urlCategoryId = searchParams.get('category_id') || '';
  const urlMinRating = searchParams.get('min_rating') || '';
  const urlRadius = searchParams.get('radius_km') || '';
  const urlCurrency = searchParams.get('currency') || 'LKR';

  const resolvedFromId = useMemo(() => findSubCategoryById(urlCategoryId), [urlCategoryId]);

  const [queryInput, setQueryInput] = useState(urlQuery);
  const [locationInput, setLocationInput] = useState(urlLocation);
  const [selectedMainCategory, setSelectedMainCategory] = useState(
    resolvedFromId ? resolvedFromId.category.name : ''
  );
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState(urlCategoryId);
  const [minRating, setMinRating] = useState(urlMinRating);
  const [searchRadius, setSearchRadius] = useState(urlRadius);
  const [preferredCurrency, setPreferredCurrency] = useState(
    CURRENCIES.includes(urlCurrency) ? urlCurrency : 'LKR'
  );
  const [mapPin, setMapPin] = useState(null);
  const [activeIntent, setActiveIntent] = useState(() => {
    const qLower = urlQuery.toLowerCase();
    if (qLower.includes('study buddy')) return 'Study Buddy';
    if (qLower.includes('find a friend')) return 'Find a Friend';
    return '';
  });
  const [messagingPro, setMessagingPro] = useState(null);

  // Sync local state when URL changes externally (e.g. from Home navigation or back/forward)
  useEffect(() => {
    setQueryInput(urlQuery);
    setLocationInput(urlLocation);
    setSelectedSubCategoryId(urlCategoryId);
    if (resolvedFromId) {
      setSelectedMainCategory(resolvedFromId.category.name);
    } else if (!urlCategoryId && !selectedMainCategory) {
      setSelectedMainCategory('');
    }
    const qLower = urlQuery.toLowerCase();
    if (qLower.includes('study buddy')) setActiveIntent('Study Buddy');
    else if (qLower.includes('find a friend')) setActiveIntent('Find a Friend');
    else setActiveIntent('');
  }, [urlQuery, urlLocation, urlCategoryId, resolvedFromId]);

  const updateUrlParams = (patch) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, val]) => {
      if (val === null || val === undefined || val === '') {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    setSearchParams(next, { replace: true });
  };

  const handleQuerySubmit = (e) => {
    e.preventDefault();
    updateUrlParams({ q: queryInput.trim() });
  };

  const handleLocationChange = (e) => {
    const val = e.target.value;
    setLocationInput(val);
    updateUrlParams({ location: val });
  };

  const handleMainCategoryChange = (e) => {
    const nextMain = e.target.value;
    setSelectedMainCategory(nextMain);
    // Changing Main Category resets dependent Sub-category to Any and clears category_id from URL.
    setSelectedSubCategoryId('');
    updateUrlParams({ category_id: '' });
  };

  const handleSubCategoryChange = (e) => {
    const nextSubId = e.target.value;
    setSelectedSubCategoryId(nextSubId);
    if (nextSubId) {
      const found = findSubCategoryById(nextSubId);
      if (found) setSelectedMainCategory(found.category.name);
    }
    updateUrlParams({ category_id: nextSubId, q: nextSubId ? '' : queryInput });
  };

  const handleIntentClick = (intentLabel) => {
    setActiveIntent(intentLabel);
    setQueryInput(intentLabel);
    setSelectedMainCategory('Friend');
    const subId = intentLabel === 'Study Buddy' ? '501' : '502';
    setSelectedSubCategoryId(subId);
    updateUrlParams({ q: intentLabel, category_id: '' });
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setMapPin({ lat: 6.9271, lng: 79.8612 });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMapPin({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6))
        });
      },
      () => {
        // Fallback to Colombo center when geolocation is unavailable or blocked
        setMapPin({ lat: 6.9271, lng: 79.8612 });
      },
      { timeout: 8000 }
    );
  };

  const handleClearPin = () => {
    setMapPin(null);
  };

  const availableSubCategories = useMemo(() => {
    if (!selectedMainCategory) {
      return CATEGORIES.flatMap((c) => c.subCategories);
    }
    const cat = findCategoryByName(selectedMainCategory);
    return cat ? cat.subCategories : [];
  }, [selectedMainCategory]);

  const filteredProfessionals = useMemo(() => {
    return professionals.filter((pro) => {
      // 1. Sub-category filter (by category_id)
      if (selectedSubCategoryId) {
        const matchesSub =
          String(pro.subCategoryId) === String(selectedSubCategoryId) ||
          (pro.specialties || []).some(
            (s) => String(s.subCategoryId) === String(selectedSubCategoryId)
          );
        if (!matchesSub) return false;
      } else if (selectedMainCategory) {
        // Main category selected without sub-category
        const matchesMain =
          pro.category.toLowerCase() === selectedMainCategory.toLowerCase() ||
          (pro.specialties || []).some(
            (s) => s.category.toLowerCase() === selectedMainCategory.toLowerCase()
          );
        if (!matchesMain) return false;
      }

      // 2. Keyword query filter (only when no explicit sub-category override replaces it)
      if (urlQuery && !selectedSubCategoryId) {
        if (!matchesKeyword(pro, urlQuery)) return false;
      }

      // 3. Location filter
      if (locationInput.trim()) {
        const loc = locationInput.trim().toLowerCase();
        const locFields = [pro.city, pro.primaryWorkArea, pro.preferredSurroundingAreas]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!locFields.includes(loc)) return false;
      }

      // 4. Min rating filter (only when valid 0..5)
      if (minRating !== '') {
        const ratingNum = Number(minRating);
        if (Number.isFinite(ratingNum) && ratingNum >= 0 && ratingNum <= 5) {
          if (pro.rating < ratingNum) return false;
        }
      }

      // 5. Map pin + radius filter
      if (mapPin && searchRadius !== '') {
        const radNum = Number(searchRadius);
        if (Number.isFinite(radNum) && radNum >= 1 && pro.serviceLocation) {
          const dist = haversineKm(
            mapPin.lat,
            mapPin.lng,
            pro.serviceLocation.lat,
            pro.serviceLocation.lng
          );
          if (dist > radNum) return false;
        }
      }

      return true;
    });
  }, [
    professionals,
    selectedSubCategoryId,
    selectedMainCategory,
    urlQuery,
    locationInput,
    minRating,
    mapPin,
    searchRadius
  ]);

  const handleResetFilters = () => {
    setQueryInput('');
    setLocationInput('');
    setSelectedMainCategory('');
    setSelectedSubCategoryId('');
    setMinRating('');
    setSearchRadius('');
    setMapPin(null);
    setActiveIntent('');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="stack" style={{ gap: '1.25rem' }}>
      <div className="cluster-between">
        <div>
          <h1 className="h2">Find Someone</h1>
          <p className="muted" style={{ margin: '0.2rem 0 0' }}>
            Filter by profession, area, rating, or map radius.
          </p>
        </div>

        <form className="cluster" onSubmit={handleQuerySubmit} style={{ flex: '0 1 420px' }}>
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Keyword (e.g., Plumbing, Math Tutor, Colombo)"
            style={{
              flex: 1,
              padding: '0.56rem 0.8rem',
              borderRadius: '8px',
              border: '1px solid var(--border-strong)',
              fontFamily: 'inherit'
            }}
          />
          <button type="submit" className="btn primary">
            Search
          </button>
        </form>
      </div>

      <div className="search-layout">
        {/* Filter Panel */}
        <aside className="card stack">
          <div className="cluster-between">
            <h2 className="h3">Filters</h2>
            <button type="button" className="btn sm" onClick={handleResetFilters}>
              Reset
            </button>
          </div>

          <div className="intent-chips" aria-label="Quick friend intents">
            <button
              type="button"
              className={activeIntent === 'Study Buddy' ? 'active' : ''}
              onClick={() => handleIntentClick('Study Buddy')}
            >
              Study Buddy
            </button>
            <button
              type="button"
              className={activeIntent === 'Find a Friend' ? 'active' : ''}
              onClick={() => handleIntentClick('Find a Friend')}
            >
              Find a Friend
            </button>
          </div>

          <div className="field">
            <label htmlFor="location">Location</label>
            <input
              id="location"
              name="location"
              type="text"
              placeholder="Colombo, Kandy..."
              value={locationInput}
              onChange={handleLocationChange}
            />
          </div>

          <div className="field">
            <label htmlFor="category">Main category</label>
            <select
              id="category"
              name="category"
              value={selectedMainCategory}
              onChange={handleMainCategoryChange}
            >
              <option value="">Any</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="subCategory">Sub-category</label>
            <select
              id="subCategory"
              name="subCategory"
              value={selectedSubCategoryId}
              onChange={handleSubCategoryChange}
            >
              <option value="">Any</option>
              {availableSubCategories.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Min rating</label>
            <input
              type="number"
              min="0"
              max="5"
              step="0.5"
              placeholder="0 - 5"
              value={minRating}
              onChange={(e) => {
                setMinRating(e.target.value);
                updateUrlParams({ min_rating: e.target.value });
              }}
            />
          </div>

          <div className="field">
            <label>Search radius (km)</label>
            <input
              type="number"
              min="1"
              max="200"
              step="1"
              placeholder="e.g., 10"
              value={searchRadius}
              onChange={(e) => {
                setSearchRadius(e.target.value);
                updateUrlParams({ radius_km: e.target.value });
              }}
            />
          </div>

          <div className="field">
            <label>Preferred currency</label>
            <select
              value={preferredCurrency}
              onChange={(e) => {
                setPreferredCurrency(e.target.value);
                updateUrlParams({ currency: e.target.value });
              }}
            >
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Location pin</label>
            <LeafletMapPicker value={mapPin} onChange={setMapPin} height={210} />
            {mapPin && (
              <div className="muted">
                Selected: {mapPin.lat.toFixed(5)}, {mapPin.lng.toFixed(5)}
              </div>
            )}
            <div className="cluster" style={{ marginTop: '0.35rem' }}>
              <button type="button" className="btn sm" onClick={handleUseMyLocation}>
                Use my location
              </button>
              {mapPin && (
                <button type="button" className="btn sm danger" onClick={handleClearPin}>
                  Clear pin
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Results Column */}
        <section className="stack">
          <div className="cluster-between">
            <span className="muted">
              Showing <strong>{filteredProfessionals.length}</strong>{' '}
              {filteredProfessionals.length === 1 ? 'result' : 'results'}
            </span>
          </div>

          {filteredProfessionals.length === 0 ? (
            <div className="card muted">No results. Try widening your filters.</div>
          ) : (
            filteredProfessionals.map((pro) => (
              <div key={pro.id} className="card stack">
                <div className="cluster">
                  <img src={pro.avatarUrl} alt={pro.displayName} className="avatar-md" />
                  <div className="stack-sm">
                    <div className="h3">{pro.displayName}</div>
                    <div className="muted">
                      {pro.subCategory} - {pro.city} - {pro.rating.toFixed(1)} ★
                    </div>
                  </div>
                </div>

                <p className="muted" style={{ margin: 0 }}>
                  {pro.bio}
                </p>

                <div className="cluster">
                  <span className="chip">
                    {pro.category} &gt; {pro.subCategory}
                  </span>
                  {pro.hourlyRate > 0 ? (
                    <span className="chip">
                      {formatConvertedRate(pro.hourlyRate, pro.rateCurrency, preferredCurrency)}
                    </span>
                  ) : (
                    <span className="chip">Free / Community</span>
                  )}
                  <span className="chip">{pro.experienceYears} yrs exp</span>
                  {(pro.tags || []).slice(0, 3).map((tag) => (
                    <span key={tag} className="chip">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="cluster">
                  <Link to={`/profile/${pro.id}`} className="btn">
                    View Profile
                  </Link>
                  <button
                    type="button"
                    className="btn primary"
                    onClick={() => setMessagingPro(pro)}
                  >
                    Message
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </div>

      <MessageRequestModal
        professional={messagingPro}
        onClose={() => setMessagingPro(null)}
      />
    </div>
  );
}

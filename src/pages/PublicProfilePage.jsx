import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatConvertedRate } from '../data/categories';
import LeafletMapPicker from '../components/LeafletMapPicker';
import MessageRequestModal from '../components/MessageRequestModal';

export default function PublicProfilePage() {
  const { id } = useParams();
  const { professionals } = useApp();
  const [showMessageModal, setShowMessageModal] = useState(false);

  const profile = professionals.find((p) => String(p.id) === String(id));

  if (!profile) {
    return (
      <div className="card stack">
        <h2 className="h2">Profile not found</h2>
        <p className="muted">We could not locate the requested user profile.</p>
        <div>
          <Link to="/search" className="btn primary">
            Back to Search
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="stack" style={{ gap: '1.5rem' }}>
      <div>
        <Link to="/search" className="btn sm">
          ← Back to Search
        </Link>
      </div>

      <div className="card stack">
        <div className="cluster-between" style={{ alignItems: 'flex-start' }}>
          <div className="cluster">
            <img src={profile.avatarUrl} alt={profile.displayName} className="avatar-lg" />
            <div className="stack-sm">
              <h2 className="h2">{profile.displayName}</h2>
              <div className="muted">
                {profile.subCategory} - {profile.city} ({profile.country || 'Sri Lanka'})
              </div>
              <div className="cluster">
                <span className="chip">{profile.rating.toFixed(1)} ★ ({profile.reviewCount} reviews)</span>
                <span className="chip">{profile.experienceYears} years experience</span>
                {profile.hourlyRate > 0 && (
                  <span className="chip">
                    {formatConvertedRate(profile.hourlyRate, profile.rateCurrency, profile.rateCurrency)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn primary"
            onClick={() => setShowMessageModal(true)}
          >
            Message
          </button>
        </div>

        <div>
          <h3 className="h3" style={{ marginBottom: '0.35rem' }}>About</h3>
          <p className="muted" style={{ margin: 0 }}>{profile.bio}</p>
        </div>

        <div className="form-grid-2">
          <div className="stack-sm">
            <h3 className="h3">Specialties</h3>
            <div className="stack-sm">
              {(profile.specialties || []).map((s, idx) => (
                <div key={`${s.category}-${s.subCategory}-${idx}`} className="specialty-item">
                  <div>
                    <div className="specialty-main">{s.category}</div>
                    <div className="specialty-sub">{s.subCategory}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="stack-sm">
            <h3 className="h3">Service Coverage</h3>
            <div className="muted">
              <strong>Primary work area:</strong> {profile.primaryWorkArea || profile.city}
            </div>
            {profile.preferredSurroundingAreas && (
              <div className="muted">
                <strong>Preferred areas:</strong> {profile.preferredSurroundingAreas}
              </div>
            )}
            <div className="muted">
              <strong>Service radius:</strong> {profile.serviceRadiusKm} km
            </div>
          </div>
        </div>

        {profile.tags && profile.tags.length > 0 && (
          <div className="stack-sm">
            <h3 className="h3">Tags</h3>
            <div className="cluster">
              {profile.tags.map((tag) => (
                <span key={tag} className="chip">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {profile.serviceLocation && (
          <div className="stack-sm">
            <h3 className="h3">Service Location</h3>
            <LeafletMapPicker value={profile.serviceLocation} interactive={false} height={220} />
          </div>
        )}

        {profile.lastWorks && profile.lastWorks.length > 0 && (
          <div className="stack-sm">
            <h3 className="h3">Recent Works</h3>
            <div className="grid-3">
              {profile.lastWorks.map((work, index) => (
                <div key={index} className="work-item-card">
                  <div className="specialty-main">{work.title}</div>
                  <div className="muted">{work.description}</div>
                  {work.images && work.images.length > 0 && (
                    <div className="work-images-grid">
                      {work.images.map((src, i) => (
                        <img key={i} src={src} alt={work.title} className="work-image-preview" />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <MessageRequestModal
        professional={showMessageModal ? profile : null}
        onClose={() => setShowMessageModal(false)}
      />
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, POPULAR_SEARCHES, formatConvertedRate } from '../data/categories';
import { useApp } from '../context/AppContext';

export default function HomePage() {
  const [keyword, setKeyword] = useState('');
  const navigate = useNavigate();
  const { professionals } = useApp();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = keyword.trim();
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handlePopularClick = (term) => {
    navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  const handleNavLink = (e, url) => {
    e.preventDefault();
    navigate(url);
  };

  return (
    <div className="stack" style={{ gap: '2rem' }}>
      <section className="hero-section">
        <h1 className="h1">Find trusted professionals, tutors &amp; study buddies near you</h1>
        <p className="hero-subtitle">
          Search verified service providers across Sri Lanka by specialty, area, rating, and map radius—or
          connect with a local study buddy and make a friend.
        </p>

        <form className="home-search-form" onSubmit={handleSearch}>
          <input
            type="text"
            className="home-search-input"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Try Plumber, Math Tutor, Colombo, Kandy, Study Buddy..."
            aria-label="Search professionals or locations"
          />
          <button type="submit" className="home-search-button">
            Search
          </button>
        </form>

        <div className="popular-searches">
          <span className="popular-label">Popular searches:</span>
          {POPULAR_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              className="home-chip-button"
              onClick={() => handlePopularClick(term)}
            >
              {term}
            </button>
          ))}
        </div>

        <div className="hero-actions">
          <a
            href="/search?q=Plumbing"
            className="hero-action-link light"
            onClick={(e) => handleNavLink(e, '/search?q=Plumbing')}
          >
            Browse Professionals
          </a>
          <a
            href="/search?q=Study Buddy"
            className="hero-action-link outline"
            onClick={(e) => handleNavLink(e, '/search?q=Study%20Buddy')}
          >
            Find a Friend
          </a>
        </div>
      </section>

      <section className="stack">
        <div className="cluster-between">
          <div>
            <h2 className="h2">Browse by Category</h2>
            <p className="muted" style={{ margin: '0.25rem 0 0' }}>
              Explore skilled experts and community connections across major categories.
            </p>
          </div>
          <Link to="/search" className="btn sm">
            View all listings
          </Link>
        </div>

        <div className="grid-3">
          {CATEGORIES.map((category) => (
            <div key={category.id} className="card stack-sm">
              <div className="h3">{category.name}</div>
              <div className="cluster" style={{ gap: '0.4rem', marginTop: '0.3rem' }}>
                {category.subCategories.slice(0, 4).map((sub) => (
                  <Link
                    key={sub.id}
                    to={`/search?category_id=${sub.id}`}
                    className="chip"
                    style={{ textDecoration: 'none' }}
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="stack">
        <div className="cluster-between">
          <div>
            <h2 className="h2">Featured Profiles</h2>
            <p className="muted" style={{ margin: '0.25rem 0 0' }}>
              Highly rated members ready to help or connect.
            </p>
          </div>
        </div>

        <div className="grid-3">
          {professionals.slice(0, 6).map((pro) => (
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
              <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>
                {pro.bio.length > 110 ? `${pro.bio.slice(0, 110)}...` : pro.bio}
              </p>
              <div className="cluster-between" style={{ marginTop: 'auto' }}>
                <span className="chip">
                  {pro.hourlyRate > 0
                    ? formatConvertedRate(pro.hourlyRate, pro.rateCurrency, pro.rateCurrency)
                    : 'Community / Free'}
                </span>
                <Link to={`/profile/${pro.id}`} className="btn sm primary">
                  View Profile
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

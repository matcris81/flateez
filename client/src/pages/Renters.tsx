import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { StarIcon } from '../components/icons';
import './Renters.css';

interface Renter {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  bio?: string;
  avatar?: string;
  renterProfile?: {
    yearsOfExperience?: number;
    employmentStatus?: string;
    hasPets?: boolean;
    smoker?: boolean;
    feedbackCount?: number;
    rating?: number;
    references?: any[];
  };
  createdAt: string;
}

export default function Renters() {
  const [renters, setRenters] = useState<Renter[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    hasPets: '',
    smoker: '',
    minExperience: ''
  });

  useEffect(() => {
    fetchRenters();
  }, []);

  const fetchRenters = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/renters');
      setRenters(data);
    } catch (error) {
      console.error('Failed to fetch renters');
    } finally {
      setLoading(false);
    }
  };

  const filteredRenters = renters.filter((renter) => {
    // Filter by pets
    if (filters.hasPets !== '') {
      const wantsPets = filters.hasPets === 'yes';
      const renterHasPets = renter.renterProfile?.hasPets === true;
      
      if (wantsPets && !renterHasPets) {
        return false;
      }
      if (!wantsPets && renterHasPets) {
        return false;
      }
    }

    // Filter by smoking
    if (filters.smoker !== '') {
      const wantsSmoker = filters.smoker === 'yes';
      const renterIsSmoker = renter.renterProfile?.smoker === true;
      
      if (wantsSmoker && !renterIsSmoker) {
        return false;
      }
      if (!wantsSmoker && renterIsSmoker) {
        return false;
      }
    }

    // Filter by minimum experience
    if (filters.minExperience !== '') {
      const minExp = Number(filters.minExperience);
      const renterExp = renter.renterProfile?.yearsOfExperience || 0;
      if (renterExp < minExp) {
        return false;
      }
    }

    return true;
  });

  const clearFilters = () => {
    setFilters({ hasPets: '', smoker: '', minExperience: '' });
  };

  return (
    <div className="renters-page">
      <div className="renters-header">
        <h1>Who's looking</h1>
        <p>People hunting for their next place. Say hi.</p>
      </div>

      <div className="filter-bar">
        <select
          aria-label="Pets"
          value={filters.hasPets}
          onChange={(e) => setFilters({ ...filters, hasPets: e.target.value })}
        >
          <option value="">Pets</option>
          <option value="yes">Has pets</option>
          <option value="no">No pets</option>
        </select>
        <select
          aria-label="Smoking"
          value={filters.smoker}
          onChange={(e) => setFilters({ ...filters, smoker: e.target.value })}
        >
          <option value="">Smoking</option>
          <option value="yes">Smoker</option>
          <option value="no">Non-smoker</option>
        </select>
        <input
          type="number"
          className="filter-price"
          placeholder="Min yrs"
          aria-label="Minimum years of rental experience"
          min="0"
          value={filters.minExperience}
          onChange={(e) => setFilters({ ...filters, minExperience: e.target.value })}
        />
        {(filters.hasPets || filters.smoker || filters.minExperience) && (
          <button onClick={clearFilters} className="filter-clear">
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Finding people…</p>
        </div>
      ) : (
        <>
          <div className="results-header">
            <p className="results-count">
              <strong>{filteredRenters.length}</strong> {filteredRenters.length === 1 ? 'person' : 'people'} looking
            </p>
          </div>

          {filteredRenters.length > 0 ? (
            <div className="renters-grid">
              {filteredRenters.map((renter) => (
                <div key={renter._id} className="renter-card-wrapper">
                  <Link
                    to={`/renters/${renter._id}`}
                    className="renter-card"
                  >
                  <div className="renter-card-header">
                    <div className="renter-avatar-large">
                      {renter.avatar ? (
                        <img src={renter.avatar} alt={`${renter.firstName} ${renter.lastName[0]}.`} />
                      ) : (
                        <span>{renter.firstName[0]}{renter.lastName[0]}</span>
                      )}
                    </div>
                    <div className="renter-header-info">
                      <h3>{renter.firstName} {renter.lastName[0]}.</h3>
                      {renter.renterProfile?.rating && (
                        <div className="rating">
                          <StarIcon size={14} className="star-icon" />
                          <span className="rating-text">
                            {renter.renterProfile.rating.toFixed(1)}
                          </span>
                          {renter.renterProfile?.feedbackCount && renter.renterProfile.feedbackCount > 0 && (
                            <span className="review-count">
                              ({renter.renterProfile.feedbackCount})
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="renter-info">
                    <div className="renter-badges">
                      {renter.renterProfile?.hasPets ? (
                        <span className="badge badge-neutral">Has pets</span>
                      ) : (
                        <span className="badge badge-positive">No pets</span>
                      )}
                      {renter.renterProfile?.smoker === false && (
                        <span className="badge badge-positive">Non-smoker</span>
                      )}
                      {renter.renterProfile?.references && renter.renterProfile.references.length > 0 && (
                        <span className="badge badge-highlight">
                          {renter.renterProfile.references.length}{' '}
                          {renter.renterProfile.references.length === 1 ? 'reference' : 'references'}
                        </span>
                      )}
                    </div>
                  </div>
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>No renters found</h3>
              <p>Try adjusting your filters to see more results</p>
              <button onClick={clearFilters} className="btn-primary">
                Clear Filters
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

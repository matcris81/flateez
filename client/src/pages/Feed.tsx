import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import './Feed.css';

type FeedItem =
  | { type: 'listing'; date: string; property: any }
  | { type: 'renter'; date: string; renter: any };

function timeAgo(dateStr: string) {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 3600) return 'Just now';
  const hours = Math.floor(seconds / 3600);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function bedsLabel(bedrooms: number) {
  return bedrooms === 0 ? 'a studio' : `a ${bedrooms}-bed`;
}

export default function Feed() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [propsRes, rentersRes] = await Promise.all([
          api.get('/properties'),
          api.get('/renters'),
        ]);
        const listings: FeedItem[] = (propsRes.data || []).map((p: any) => ({
          type: 'listing' as const,
          date: p.createdAt || p.availableFrom || '',
          property: p,
        }));
        const renters: FeedItem[] = (rentersRes.data || []).map((r: any) => ({
          type: 'renter' as const,
          date: r.createdAt || '',
          renter: r,
        }));
        const merged = [...listings, ...renters].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        setItems(merged);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="feed-page">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading the latest...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="feed-page">
      <header className="feed-header">
        <h1>The noticeboard</h1>
        <p>New flats and new faces, as they arrive</p>
      </header>

      {items.length === 0 ? (
        <div className="empty-state">
          <h3>Nothing here yet</h3>
          <p>New listings and renter profiles will show up here.</p>
          <Link to="/properties" className="btn-primary">Browse properties</Link>
        </div>
      ) : (
        <div className="feed-list">
          {items.map((item) =>
            item.type === 'listing' ? (
              <article className="feed-item" key={`p-${item.property._id}`}>
                <div className="feed-item-head">
                  <div className="feed-avatar">
                    {item.property.landlordId?.firstName?.[0]}
                    {item.property.landlordId?.lastName?.[0]}
                  </div>
                  <div className="feed-item-who">
                    <p>
                      <strong>
                        {item.property.landlordId?.firstName}{' '}
                        {item.property.landlordId?.lastName}
                      </strong>{' '}
                      listed {bedsLabel(item.property.bedrooms)} in{' '}
                      {item.property.address?.city}
                    </p>
                    <span className="feed-time">{timeAgo(item.date)}</span>
                  </div>
                </div>
                <Link to={`/properties/${item.property._id}`} className="feed-listing">
                  {item.property.images?.[0] && (
                    <div className="feed-photo">
                      <img src={item.property.images[0]} alt={item.property.title} />
                    </div>
                  )}
                  <div className="feed-listing-info">
                    <h3>{item.property.title}</h3>
                    <p className="feed-listing-price">
                      ${item.property.price?.toLocaleString()}
                      <span>/month</span>
                    </p>
                  </div>
                </Link>
              </article>
            ) : (
              <article className="feed-item" key={`r-${item.renter._id}`}>
                <div className="feed-item-head">
                  <div className="feed-avatar feed-avatar-photo">
                    {item.renter.avatar ? (
                      <img
                        src={item.renter.avatar}
                        alt={`${item.renter.firstName} ${item.renter.lastName?.[0]}.`}
                      />
                    ) : (
                      <>
                        {item.renter.firstName?.[0]}
                        {item.renter.lastName?.[0]}
                      </>
                    )}
                  </div>
                  <div className="feed-item-who">
                    <p>
                      <strong>
                        {item.renter.firstName} {item.renter.lastName?.[0]}.
                      </strong>{' '}
                      is looking for a place
                    </p>
                    <span className="feed-time">{timeAgo(item.date)}</span>
                  </div>
                </div>
                <Link to={`/renters/${item.renter._id}`} className="feed-renter">
                  {item.renter.bio && <p className="feed-renter-bio">{item.renter.bio}</p>}
                  {item.renter.renterProfile?.employmentStatus && (
                    <p className="feed-renter-meta">
                      {item.renter.renterProfile.employmentStatus}
                      {item.renter.renterProfile.yearsOfExperience
                        ? `, renting for ${item.renter.renterProfile.yearsOfExperience} years`
                        : ''}
                    </p>
                  )}
                </Link>
              </article>
            )
          )}
        </div>
      )}
    </div>
  );
}

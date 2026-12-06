import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import './AddProperty.css';

const AMENITY_OPTIONS = [
  'In-unit laundry',
  'Dishwasher',
  'Air conditioning',
  'Heating',
  'Parking',
  'Gym',
  'Pool',
  'Balcony',
  'Pet friendly',
  'Furnished',
  'Elevator',
  'Storage'
];

export default function AddProperty() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    price: '',
    bedrooms: '1',
    bathrooms: '1',
    squareFeet: '',
    propertyType: 'apartment',
    availableFrom: '',
    imageUrl: ''
  });
  const [amenities, setAmenities] = useState<string[]>([]);

  const set = (key: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm({ ...form, [key]: e.target.value });

  const toggleAmenity = (amenity: string) => {
    setAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const price = Number(form.price);
    if (!price || price <= 0) {
      setError('Please enter a valid monthly rent');
      return;
    }
    if (!form.imageUrl.trim()) {
      setError('Add at least one photo. Listings need photos.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.post('/properties', {
        title: form.title.trim(),
        description: form.description.trim(),
        address: {
          street: form.street.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          zipCode: form.zipCode.trim()
        },
        price,
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        squareFeet: form.squareFeet ? Number(form.squareFeet) : undefined,
        propertyType: form.propertyType,
        amenities,
        images: [form.imageUrl.trim()],
        availableFrom: form.availableFrom || undefined
      });
      navigate(`/properties/${data._id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create listing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="add-property-page">
      <div className="add-property-header">
        <h1>List a new property</h1>
        <p>You can change any of this later.</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="add-property-form">
        <div className="form-card">
          <h2>The basics</h2>
          <div className="field">
            <label htmlFor="title">Listing title</label>
            <input
              id="title"
              type="text"
              placeholder="Sunny 2-bedroom apartment near the park"
              value={form.title}
              onChange={set('title')}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              rows={5}
              placeholder="Describe the space, the neighborhood, and what makes it special…"
              value={form.description}
              onChange={set('description')}
              required
            />
          </div>
          <div className="field-grid">
            <div className="field">
              <label htmlFor="propertyType">Property type</label>
              <select id="propertyType" value={form.propertyType} onChange={set('propertyType')}>
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="condo">Condo</option>
                <option value="townhouse">Townhouse</option>
                <option value="studio">Studio</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="price">Monthly rent ($)</label>
              <input
                id="price"
                type="number"
                min="1"
                placeholder="2000"
                value={form.price}
                onChange={set('price')}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="availableFrom">Available from</label>
              <input
                id="availableFrom"
                type="date"
                value={form.availableFrom}
                onChange={set('availableFrom')}
              />
            </div>
          </div>
          <div className="field-grid">
            <div className="field">
              <label htmlFor="bedrooms">Bedrooms</label>
              <select id="bedrooms" value={form.bedrooms} onChange={set('bedrooms')}>
                <option value="0">Studio</option>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="bathrooms">Bathrooms</label>
              <select id="bathrooms" value={form.bathrooms} onChange={set('bathrooms')}>
                {[1, 1.5, 2, 2.5, 3, 3.5, 4].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="squareFeet">Floor area in m² (optional)</label>
              <input
                id="squareFeet"
                type="number"
                min="0"
                placeholder="85"
                value={form.squareFeet}
                onChange={set('squareFeet')}
              />
            </div>
          </div>
        </div>

        <div className="form-card">
          <h2>Location</h2>
          <div className="field">
            <label htmlFor="street">Street address</label>
            <input
              id="street"
              type="text"
              placeholder="12 Franklin Road"
              value={form.street}
              onChange={set('street')}
              required
            />
          </div>
          <div className="field-grid">
            <div className="field">
              <label htmlFor="city">Suburb</label>
              <input id="city" type="text" placeholder="Ponsonby" value={form.city} onChange={set('city')} required />
            </div>
            <div className="field">
              <label htmlFor="state">City</label>
              <input id="state" type="text" placeholder="Auckland" value={form.state} onChange={set('state')} required />
            </div>
            <div className="field">
              <label htmlFor="zipCode">Postcode</label>
              <input id="zipCode" type="text" placeholder="1011" value={form.zipCode} onChange={set('zipCode')} required />
            </div>
          </div>
        </div>

        <div className="form-card">
          <h2>Amenities</h2>
          <div className="amenity-grid">
            {AMENITY_OPTIONS.map((amenity) => (
              <button
                key={amenity}
                type="button"
                className={`amenity-chip ${amenities.includes(amenity) ? 'selected' : ''}`}
                onClick={() => toggleAmenity(amenity)}
              >
                {amenities.includes(amenity) ? '✓ ' : ''}{amenity}
              </button>
            ))}
          </div>
        </div>

        <div className="form-card">
          <h2>Photo</h2>
          <div className="field">
            <label htmlFor="imageUrl">Photo URL</label>
            <input
              id="imageUrl"
              type="url"
              placeholder="https://example.com/photo.jpg"
              value={form.imageUrl}
              onChange={set('imageUrl')}
              required
            />
            <small>Every listing needs at least one photo</small>
          </div>
          {form.imageUrl.trim() && (
            <div className="image-preview">
              <img src={form.imageUrl.trim()} alt="Property preview" />
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Publishing…' : 'Publish listing'}
          </button>
        </div>
      </form>
    </div>
  );
}

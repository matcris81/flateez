import { Router } from 'express';
import { Property } from '../models/Property.js';
import { authenticate, requireLandlord, AuthRequest } from '../middleware/auth.js';

const router = Router();

const REGIONS: Record<string, string[]> = {
  otago: ['Dunedin', 'Queenstown', 'Wanaka', 'Oamaru', 'Alexandra', 'Cromwell'],
  wellington: ['Wellington', 'Lower Hutt', 'Upper Hutt', 'Porirua', 'Kapiti'],
  auckland: ['Auckland']
};

router.get('/', async (req, res) => {
  try {
    const { city, minPrice, maxPrice, bedrooms, propertyType } = req.query;
    const filter: any = { available: true };

    if (typeof city === 'string' && city.trim()) {
      // Escape user input so it is matched literally, not run as a regular expression
      const pattern = new RegExp(city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ 'address.city': pattern }, { 'address.state': pattern }];
      // Listings store suburb and city, so a region name also matches the cities inside it
      const regionCities = REGIONS[city.trim().toLowerCase()];
      if (regionCities) filter.$or.push({ 'address.state': { $in: regionCities } });
    }
    if (minPrice) filter.price = { ...filter.price, $gte: Number(minPrice) };
    if (maxPrice) filter.price = { ...filter.price, $lte: Number(maxPrice) };
    if (bedrooms) filter.bedrooms = Number(bedrooms);
    if (propertyType) filter.propertyType = propertyType;

    const properties = await Property.find(filter)
      .populate('landlordId', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.json(properties);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch properties' });
  }
});

// Landlord's own listings, including unavailable/rented ones
router.get('/mine', authenticate, requireLandlord, async (req: AuthRequest, res) => {
  try {
    const properties = await Property.find({ landlordId: req.userId })
      .sort({ createdAt: -1 });
    res.json(properties);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch your properties' });
  }
});

// Rich link previews for shares: crawlers (Facebook, WhatsApp, etc.) read the
// Open Graph tags; browsers get redirected to the listing in the app.
router.get('/:id/share', async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).send('Listing not found');
    }

    const appUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/properties/${property._id}`;
    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const title = esc(`${property.title} — $${property.price}/month`);
    const description = esc(
      `${property.bedrooms === 0 ? 'Studio' : `${property.bedrooms} bed`}, ${property.bathrooms} bath in ${property.address.city}, ${property.address.state}. ${property.description.slice(0, 150)}`
    );
    const image = property.images[0] ? esc(property.images[0]) : '';

    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  ${image ? `<meta property="og:image" content="${image}" />` : ''}
  <meta property="og:url" content="${esc(appUrl)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta http-equiv="refresh" content="0;url=${esc(appUrl)}" />
</head>
<body>
  <p>Redirecting to <a href="${esc(appUrl)}">${title}</a>…</p>
</body>
</html>`);
  } catch (error) {
    res.status(500).send('Failed to load listing');
  }
});

router.get('/:id', async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('landlordId', 'firstName lastName email phone bio');
    
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    res.json(property);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch property' });
  }
});

router.post('/', authenticate, requireLandlord, async (req: AuthRequest, res) => {
  try {
    const images = Array.isArray(req.body.images)
      ? req.body.images.filter((img: unknown) => typeof img === 'string' && img.trim())
      : [];
    if (images.length === 0) {
      return res.status(400).json({ error: 'At least one photo is required to list a property' });
    }

    const property = await Property.create({
      ...req.body,
      images,
      landlordId: req.userId
    });
    res.status(201).json(property);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create property' });
  }
});

router.put('/:id', authenticate, requireLandlord, async (req: AuthRequest, res) => {
  try {
    if ('images' in req.body) {
      const images = Array.isArray(req.body.images)
        ? req.body.images.filter((img: unknown) => typeof img === 'string' && img.trim())
        : [];
      if (images.length === 0) {
        return res.status(400).json({ error: 'A listing must keep at least one photo' });
      }
      req.body.images = images;
    }
    const property = await Property.findOneAndUpdate(
      { _id: req.params.id, landlordId: req.userId },
      req.body,
      { new: true }
    );

    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    res.json(property);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update property' });
  }
});

router.delete('/:id', authenticate, requireLandlord, async (req: AuthRequest, res) => {
  try {
    const property = await Property.findOneAndDelete({
      _id: req.params.id,
      landlordId: req.userId
    });

    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    res.json({ message: 'Property deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete property' });
  }
});

export default router;

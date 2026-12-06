import { Router } from 'express';
import { User } from '../models/User.js';

const router = Router();

// Strip contact details and financial data from publicly listed renter profiles.
// The UI promises "contact information is kept private" — enforce it here.
function sanitizeRenter(renter: any) {
  const profile = renter.renterProfile;
  return {
    _id: renter._id,
    firstName: renter.firstName,
    lastName: renter.lastName,
    avatar: renter.avatar,
    bio: renter.bio,
    verified: renter.verified,
    createdAt: renter.createdAt,
    renterProfile: profile
      ? {
          yearsOfExperience: profile.yearsOfExperience,
          employmentStatus: profile.employmentStatus,
          hasPets: profile.hasPets,
          petDetails: profile.petDetails,
          smoker: profile.smoker,
          previousAddresses: profile.previousAddresses,
          feedbackCount: profile.feedbackCount,
          rating: profile.rating,
          references: (profile.references || []).map((ref: any) => ({
            relationship: ref.relationship
          }))
        }
      : undefined
  };
}

router.get('/', async (req, res) => {
  try {
    const renters = await User.find({ userType: 'renter' })
      .sort({ createdAt: -1 })
      .lean();
    res.json(renters.map(sanitizeRenter));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch renters' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const renter = await User.findOne({
      _id: req.params.id,
      userType: 'renter'
    }).lean();

    if (!renter) {
      return res.status(404).json({ error: 'Renter not found' });
    }

    res.json(sanitizeRenter(renter));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch renter' });
  }
});

export default router;

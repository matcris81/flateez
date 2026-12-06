import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/database.js';
import { User } from '../models/User.js';
import { Property } from '../models/Property.js';

dotenv.config();

// Demo data set in Auckland, Wellington and Otago. Address mapping: city = suburb, state = city.
// Prices are per month (weekly rent x 52 / 12); squareFeet holds floor area in m².
const nz = (street: string, suburb: string, city: string, postcode: string) => ({
  street,
  city: suburb,
  state: city,
  zipCode: postcode,
  country: 'New Zealand'
});
const auckland = (street: string, suburb: string, postcode: string) => nz(street, suburb, 'Auckland', postcode);

export const seedDemoData = async () => {
  await User.deleteMany({});
  await Property.deleteMany({});
  console.log('Cleared existing data');

  const hashedPassword = await bcrypt.hash('password123', 10);

  const landlords = await User.create([
    {
      email: 'john.landlord@example.com',
      password: hashedPassword,
      userType: 'landlord',
      firstName: 'John',
      lastName: 'Smith',
      phone: '021 555 0101',
      bio: 'Owned and looked after a handful of places around the inner west for over ten years.'
    },
    {
      email: 'sarah.landlord@example.com',
      password: hashedPassword,
      userType: 'landlord',
      firstName: 'Sarah',
      lastName: 'Johnson',
      phone: '021 555 0102',
      bio: 'Property manager on the North Shore and in the city. Quick to reply and quick to fix things.'
    },
    {
      email: 'mike.landlord@example.com',
      password: hashedPassword,
      userType: 'landlord',
      firstName: 'Mike',
      lastName: 'Tane',
      phone: '021 555 0103',
      bio: 'Family-owned rentals in Onehunga and Mt Eden. We like long-term tenants.'
    },
    {
      email: 'hemi.landlord@example.com',
      password: hashedPassword,
      userType: 'landlord',
      firstName: 'Hemi',
      lastName: 'Parata',
      phone: '021 555 0104',
      bio: 'A few well-kept places around central Wellington and the south coast. Double glazing is non-negotiable.'
    },
    {
      email: 'fiona.landlord@example.com',
      password: hashedPassword,
      userType: 'landlord',
      firstName: 'Fiona',
      lastName: 'McLeod',
      phone: '021 555 0105',
      bio: 'Dunedin born and bred. Student flats in North Dunedin, plus a couple of places in Queenstown.'
    }
  ]);
  console.log('Created landlords');

  await User.create([
    {
      email: 'emma.renter@example.com',
      password: hashedPassword,
      userType: 'renter',
      firstName: 'Emma',
      lastName: 'Wilson',
      phone: '021 555 0201',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80',
      bio: 'Software engineer working remotely for a Wellington company. Five years renting in Auckland, always on time with rent, and I keep a quiet, tidy place. Keen on somewhere in Grey Lynn or Kingsland for the long haul.',
      renterProfile: {
        yearsOfExperience: 5,
        previousAddresses: [
          '14 Richmond Road, Grey Lynn (2021-2024)',
          '3/22 Dominion Road, Mt Eden (2019-2021)'
        ],
        employmentStatus: 'Full-time Software Engineer',
        monthlyIncome: 9500,
        hasPets: false,
        smoker: false,
        references: [
          { name: 'Robert Hall', relationship: 'Previous Landlord', phone: '021 555 1234', email: 'robert.hall@example.co.nz' },
          { name: 'Sarah Ngata', relationship: 'Employer - Tech Lead', phone: '021 555 5678', email: 'sarah.ngata@example.co.nz' }
        ],
        feedbackCount: 12,
        rating: 4.8
      }
    },
    {
      email: 'alex.renter@example.com',
      password: hashedPassword,
      userType: 'renter',
      firstName: 'Alex',
      lastName: 'Brown',
      phone: '021 555 0202',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
      bio: 'PhD candidate in environmental science at the University of Auckland. Quiet, studious and responsible, with one very calm indoor cat. Looking for something walkable to the city campus.',
      renterProfile: {
        yearsOfExperience: 3,
        previousAddresses: ['7 Park Road, Grafton (2021-present)'],
        employmentStatus: 'PhD Candidate & Teaching Assistant',
        monthlyIncome: 3800,
        hasPets: true,
        petDetails: 'One small cat (Luna, 3 years old), desexed, indoor only, vaccinations up to date',
        smoker: false,
        references: [
          { name: 'Dr Michael Chen', relationship: 'Academic Supervisor', phone: '021 555 9012', email: 'm.chen@example.ac.nz' },
          { name: 'Jennifer Park', relationship: 'Current Landlord', phone: '021 555 4567', email: 'jpark@example.co.nz' }
        ],
        feedbackCount: 5,
        rating: 4.6
      }
    },
    {
      email: 'james.renter@example.com',
      password: hashedPassword,
      userType: 'renter',
      firstName: 'James',
      lastName: 'Taylor',
      phone: '021 555 0203',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80',
      bio: 'Freelance UX designer, eight years renting around central Auckland. I work from home, never miss rent, and leave places better than I found them.',
      renterProfile: {
        yearsOfExperience: 8,
        previousAddresses: [
          '41 Ponsonby Road, Ponsonby (2020-2024)',
          '9 Mackelvie Street, Grey Lynn (2018-2020)',
          '2/15 Symonds Street, Auckland Central (2016-2018)'
        ],
        employmentStatus: 'Self-employed UX Designer',
        monthlyIncome: 7500,
        hasPets: false,
        smoker: false,
        references: [
          { name: 'Linda Faleolo', relationship: 'Previous Landlord (4 years)', phone: '021 555 3456', email: 'linda.f@example.co.nz' },
          { name: 'Tom Anderson', relationship: 'Previous Landlord (2 years)', phone: '021 555 7890', email: 'tom.a@example.co.nz' },
          { name: 'Rachel Kim', relationship: 'Client', phone: '021 555 2345', email: 'rachel.kim@example.co.nz' }
        ],
        feedbackCount: 18,
        rating: 4.9
      }
    },
    {
      email: 'maria.renter@example.com',
      password: hashedPassword,
      userType: 'renter',
      firstName: 'Maria',
      lastName: 'Rodriguez',
      phone: '021 555 0204',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80',
      bio: 'Registered nurse at Auckland City Hospital on rotating shifts. Clean, quiet and respectful. Non-smoker, no pets. After somewhere safe and an easy trip to Grafton.',
      renterProfile: {
        yearsOfExperience: 6,
        previousAddresses: [
          '18 Khyber Pass Road, Newmarket (2020-present)',
          '5 Manukau Road, Epsom (2018-2020)'
        ],
        employmentStatus: 'Registered Nurse - Full-time',
        monthlyIncome: 8200,
        hasPets: false,
        smoker: false,
        references: [
          { name: 'Patricia Lee', relationship: 'Nurse Unit Manager', phone: '021 555 2468', email: 'p.lee@example.co.nz' },
          { name: 'Kevin White', relationship: 'Current Landlord', phone: '021 555 1357', email: 'kwhite@example.co.nz' }
        ],
        feedbackCount: 9,
        rating: 5.0
      }
    },
    {
      email: 'david.renter@example.com',
      password: hashedPassword,
      userType: 'renter',
      firstName: 'David',
      lastName: 'Chen',
      phone: '021 555 0205',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80',
      bio: 'Financial analyst moving up from Wellington for a role on Queen Street. Stable income and a tidy home. Non-smoker, no pets, would love a carpark.',
      renterProfile: {
        yearsOfExperience: 7,
        previousAddresses: [
          '12 Oriental Parade, Oriental Bay, Wellington (2019-2024)',
          '30 Cuba Street, Te Aro, Wellington (2017-2019)'
        ],
        employmentStatus: 'Senior Financial Analyst',
        monthlyIncome: 10200,
        hasPets: false,
        smoker: false,
        references: [
          { name: 'Margaret Thompson', relationship: 'Previous Landlord (5 years)', phone: '021 555 8901', email: 'm.thompson@example.co.nz' },
          { name: 'Robert Chang', relationship: 'Manager', phone: '021 555 6789', email: 'r.chang@example.co.nz' }
        ],
        feedbackCount: 14,
        rating: 4.9
      }
    },
    {
      email: 'sophia.renter@example.com',
      password: hashedPassword,
      userType: 'renter',
      firstName: 'Sophia',
      lastName: 'Martinez',
      phone: '021 555 0206',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80',
      bio: 'Primary school teacher with a friendly, well-trained golden retriever. Looking for a pet-friendly place with a bit of yard, ideally near a park on the North Shore.',
      renterProfile: {
        yearsOfExperience: 4,
        previousAddresses: ['22 Hurstmere Road, Takapuna (2020-present)'],
        employmentStatus: 'Primary School Teacher',
        monthlyIncome: 6200,
        hasPets: true,
        petDetails: 'Golden retriever (Max, 4 years old), desexed, trained, registered with Auckland Council',
        smoker: false,
        references: [
          { name: 'Susan Davis', relationship: 'School Principal', phone: '021 555 3457', email: 's.davis@example.school.nz' },
          { name: 'Mark Stevens', relationship: 'Current Landlord', phone: '021 555 7891', email: 'mstevens@example.co.nz' }
        ],
        feedbackCount: 7,
        rating: 4.7
      }
    },
    {
      email: 'michael.renter@example.com',
      password: hashedPassword,
      userType: 'renter',
      firstName: 'Michael',
      lastName: 'Fonoti',
      phone: '021 555 0207',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80',
      bio: 'Ex-Navy, now a construction project manager. Organised and easy to deal with. Twelve years of rental history without a missed payment.',
      renterProfile: {
        yearsOfExperience: 12,
        previousAddresses: [
          '8 Lake Road, Devonport (2018-2024)',
          '19 Queen Street, Northcote Point (2015-2018)',
          '4 Victoria Road, Devonport (2012-2015)'
        ],
        employmentStatus: 'Construction Project Manager',
        monthlyIncome: 9800,
        hasPets: false,
        smoker: false,
        references: [
          { name: 'James Wright', relationship: 'Former Commanding Officer', phone: '021 555 2346', email: 'j.wright@example.co.nz' },
          { name: 'Angela Morrison', relationship: 'Previous Landlord (6 years)', phone: '021 555 6780', email: 'a.morrison@example.co.nz' },
          { name: 'Frank Rodriguez', relationship: 'Current Employer', phone: '021 555 9013', email: 'f.rodriguez@example.co.nz' }
        ],
        feedbackCount: 22,
        rating: 5.0
      }
    },
    {
      email: 'lisa.renter@example.com',
      password: hashedPassword,
      userType: 'renter',
      firstName: 'Lisa',
      lastName: 'Anderson',
      phone: '021 555 0208',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80',
      bio: 'Marketing manager at a startup in Wynyard Quarter. Social, but respectful of neighbours and house rules. Non-smoker, no pets.',
      renterProfile: {
        yearsOfExperience: 3,
        previousAddresses: ['6 Jervois Road, Herne Bay (2021-present)'],
        employmentStatus: 'Marketing Manager',
        monthlyIncome: 7600,
        hasPets: false,
        smoker: false,
        references: [
          { name: 'Jessica Wong', relationship: 'Current Landlord', phone: '021 555 4568', email: 'jwong@example.co.nz' },
          { name: 'Brian Foster', relationship: 'CEO & Employer', phone: '021 555 8902', email: 'b.foster@example.co.nz' }
        ],
        feedbackCount: 6,
        rating: 4.5
      }
    },
    {
      email: 'carlos.renter@example.com',
      password: hashedPassword,
      userType: 'renter',
      firstName: 'Carlos',
      lastName: 'Ramirez',
      phone: '021 555 0209',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&q=80',
      bio: 'Head chef at a restaurant in Britomart. Odd hours but a very quiet life at home. Would love a decent kitchen and a short bus or train into town.',
      renterProfile: {
        yearsOfExperience: 6,
        previousAddresses: [
          '27 Karangahape Road, Auckland Central (2019-present)',
          '11 Sandringham Road, Kingsland (2018-2019)'
        ],
        employmentStatus: 'Head Chef',
        monthlyIncome: 7200,
        hasPets: false,
        smoker: false,
        references: [
          { name: 'Antoine Dubois', relationship: 'Executive Chef & Mentor', phone: '021 555 3458', email: 'a.dubois@example.co.nz' },
          { name: 'Patricia Nguyen', relationship: 'Current Landlord', phone: '021 555 7892', email: 'p.nguyen@example.co.nz' }
        ],
        feedbackCount: 11,
        rating: 4.8
      }
    },
    {
      email: 'aroha.renter@example.com',
      password: hashedPassword,
      userType: 'renter',
      firstName: 'Aroha',
      lastName: 'Walker',
      phone: '021 555 0210',
      avatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&q=80',
      bio: 'Yoga teacher and wellness coach. Calm, tidy and good with shared spaces. Two quiet indoor cats. Big fan of Mt Eden and the walk up the maunga.',
      renterProfile: {
        yearsOfExperience: 5,
        previousAddresses: [
          '33 Valley Road, Mt Eden (2020-present)',
          '2/8 Esplanade Road, Mt Eden (2019-2020)'
        ],
        employmentStatus: 'Yoga Teacher & Wellness Coach',
        monthlyIncome: 5600,
        hasPets: true,
        petDetails: 'Two cats (Zen and Lotus, both 2 years old), desexed, indoor only',
        smoker: false,
        references: [
          { name: 'Sarah Patel', relationship: 'Studio Owner', phone: '021 555 2347', email: 's.patel@example.co.nz' },
          { name: 'David Kim', relationship: 'Current Landlord', phone: '021 555 6781', email: 'd.kim@example.co.nz' }
        ],
        feedbackCount: 8,
        rating: 4.9
      }
    }
  ]);
  console.log('Created renters');

  const properties = [
    {
      landlordId: landlords[0]._id,
      title: 'Sunny 2-Bed Villa Flat in Ponsonby',
      description: 'Bright two-bedroom flat in a converted villa, a minute off Ponsonby Road. Native timber floors, heat pump, new kitchen and an off-street park. Cafes, Western Park and the Link bus all at the door.',
      address: auckland('12 Franklin Road', 'Ponsonby', '1011'),
      price: 3250,
      bedrooms: 2,
      bathrooms: 1,
      squareFeet: 85,
      propertyType: 'apartment',
      amenities: ['Off-street parking', 'Heat pump', 'Laundry', 'Pet friendly'],
      images: [
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80',
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80'
      ],
      available: true,
      availableFrom: new Date('2026-01-10')
    },
    {
      landlordId: landlords[0]._id,
      title: 'Studio Near the University',
      description: 'Compact, warm studio in Grafton, a short walk to the University of Auckland, Auckland Hospital and the Domain. Power and fibre internet included.',
      address: auckland('7/45 Park Road', 'Grafton', '1023'),
      price: 1950,
      bedrooms: 0,
      bathrooms: 1,
      squareFeet: 35,
      propertyType: 'studio',
      amenities: ['Power included', 'Fibre internet'],
      images: [
        'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&q=80',
        'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&q=80'
      ],
      available: true
    },
    {
      landlordId: landlords[1]._id,
      title: 'Family Home in Devonport',
      description: 'Four-bedroom character home on a quiet street, with a big flat backyard and a double garage. In zone for good schools, ten minutes walk to the ferry into the city.',
      address: auckland('18 Kerr Street', 'Devonport', '0624'),
      price: 4550,
      bedrooms: 4,
      bathrooms: 2,
      squareFeet: 210,
      propertyType: 'house',
      amenities: ['Backyard', 'Double garage', 'Dishwasher', 'Pet friendly'],
      images: [
        'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80',
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80',
        'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80'
      ],
      available: true,
      availableFrom: new Date('2026-01-03')
    },
    {
      landlordId: landlords[1]._id,
      title: 'Harbour View Apartment, Viaduct',
      description: 'Three-bedroom apartment looking straight over the Waitematā. Floor-to-ceiling glass, secure parking, and a building pool and gym. Steps from the Viaduct and Wynyard Quarter.',
      address: auckland('1205/30 Customs Street West', 'Auckland Central', '1010'),
      price: 5200,
      bedrooms: 3,
      bathrooms: 2,
      squareFeet: 120,
      propertyType: 'condo',
      amenities: ['Pool', 'Gym', 'Concierge', 'Secure parking', 'Harbour views'],
      images: [
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
        'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=800&q=80',
        'https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800&q=80'
      ],
      available: true
    },
    {
      landlordId: landlords[2]._id,
      title: 'Modern Townhouse in Onehunga',
      description: 'Near-new three-bedroom townhouse with a private courtyard and internal-access garage. Warm, dry and well insulated. Close to Onehunga Mall, the train station and the waterfront.',
      address: auckland('5/22 Church Street', 'Onehunga', '1061'),
      price: 3470,
      bedrooms: 3,
      bathrooms: 2,
      squareFeet: 140,
      propertyType: 'townhouse',
      amenities: ['Garage', 'Courtyard', 'Dishwasher', 'Laundry'],
      images: [
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
        'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?w=800&q=80',
        'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&q=80'
      ],
      available: true
    },
    {
      landlordId: landlords[2]._id,
      title: 'Tidy 1-Bed Flat in Mt Eden',
      description: 'Clean, comfortable one-bedroom flat just off Dominion Road. Shared laundry and one carpark. Mt Eden village, the maunga and plenty of buses are nearby.',
      address: auckland('2/88 Valley Road', 'Mt Eden', '1024'),
      price: 2380,
      bedrooms: 1,
      bathrooms: 1,
      squareFeet: 55,
      propertyType: 'apartment',
      amenities: ['Laundry', 'Parking'],
      images: [
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
        'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800&q=80'
      ],
      available: true,
      availableFrom: new Date('2026-01-17')
    },
    {
      landlordId: landlords[3]._id,
      title: 'Cuba Quarter 1-Bed Apartment',
      description: 'Warm, double-glazed one-bedroom apartment a block from Cuba Street. Heat pump, fibre and a sunny balcony. Walk to Te Papa, the waterfront and most offices in the CBD.',
      address: nz('4/112 Taranaki Street', 'Te Aro', 'Wellington', '6011'),
      price: 2250,
      bedrooms: 1,
      bathrooms: 1,
      squareFeet: 50,
      propertyType: 'apartment',
      amenities: ['Heat pump', 'Double glazing', 'Fibre internet', 'Balcony'],
      images: [
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
        'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&q=80'
      ],
      available: true
    },
    {
      landlordId: landlords[3]._id,
      title: 'Kelburn Flat with Harbour Views',
      description: 'Three-bedroom flat on the hill above the Botanic Garden, five minutes walk to Victoria University and the cable car. Big lounge looking over the harbour, HRV system and a sheltered deck.',
      address: nz('21 Upland Road', 'Kelburn', 'Wellington', '6012'),
      price: 3380,
      bedrooms: 3,
      bathrooms: 1,
      squareFeet: 105,
      propertyType: 'house',
      amenities: ['Harbour views', 'Deck', 'Ventilation system', 'Laundry'],
      images: [
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80',
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80'
      ],
      available: true,
      availableFrom: new Date('2026-02-01')
    },
    {
      landlordId: landlords[3]._id,
      title: 'Island Bay Family Home by the Beach',
      description: 'Four-bedroom bungalow two streets back from the Island Bay beach. Insulated and fully fenced, with a vege garden and a garage. On the number 1 bus route into town.',
      address: nz('15 The Parade', 'Island Bay', 'Wellington', '6023'),
      price: 3680,
      bedrooms: 4,
      bathrooms: 2,
      squareFeet: 160,
      propertyType: 'house',
      amenities: ['Garage', 'Fenced yard', 'Pet friendly', 'Dishwasher'],
      images: [
        'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80',
        'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80'
      ],
      available: true
    },
    {
      landlordId: landlords[4]._id,
      title: '5-Bed Student Flat on Castle Street',
      description: 'Classic North Dunedin flat, a short walk to the University of Otago. Five double bedrooms, a big shared lounge and a log burner. New heat pump and insulation, meets the Healthy Homes standards.',
      address: nz('64 Castle Street', 'North Dunedin', 'Dunedin', '9016'),
      price: 3900,
      bedrooms: 5,
      bathrooms: 2,
      squareFeet: 150,
      propertyType: 'house',
      amenities: ['Heat pump', 'Log burner', 'Laundry', 'Bike storage'],
      images: [
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
        'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&q=80'
      ],
      available: true,
      availableFrom: new Date('2026-02-15')
    },
    {
      landlordId: landlords[4]._id,
      title: 'St Clair 2-Bed by the Esplanade',
      description: 'Sunny two-bedroom unit a minute from St Clair beach and the hot salt water pool. Off-street parking, heat pump and a small private garden. Twenty minutes on the bus to the Octagon.',
      address: nz('2/9 Forbury Road', 'St Clair', 'Dunedin', '9012'),
      price: 2080,
      bedrooms: 2,
      bathrooms: 1,
      squareFeet: 70,
      propertyType: 'townhouse',
      amenities: ['Off-street parking', 'Heat pump', 'Garden'],
      images: [
        'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?w=800&q=80',
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80'
      ],
      available: true
    },
    {
      landlordId: landlords[4]._id,
      title: 'Lake View Apartment in Frankton',
      description: 'Modern two-bedroom apartment looking over Lake Wakatipu to the Remarkables. Underfloor heating, a ski locker and secure parking. Ten minutes to Queenstown town centre and the airport.',
      address: nz('3/18 Frankton Road', 'Frankton', 'Queenstown', '9300'),
      price: 3250,
      bedrooms: 2,
      bathrooms: 2,
      squareFeet: 85,
      propertyType: 'apartment',
      amenities: ['Lake views', 'Underfloor heating', 'Ski locker', 'Secure parking'],
      images: [
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
        'https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800&q=80'
      ],
      available: true,
      availableFrom: new Date('2026-01-24')
    }
  ];

  await Property.create(properties);
  console.log('Created properties');

  console.log('\n✅ Database seeded successfully!');
  console.log('\nTest accounts (password: password123):');
  console.log('  Landlords: john, sarah, mike, hemi and fiona .landlord@example.com');
  console.log('  Renters:   emma.renter@example.com, alex.renter@example.com');
};

const isCli = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isCli) {
  connectDB()
    .then(seedDemoData)
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Error seeding database:', error);
      process.exit(1);
    });
}

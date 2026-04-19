/* eslint-disable no-console */
import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { connectDB } from '../config/db';
import { User } from '../models/User';
import { Category } from '../models/Category';
import { RequirementPost } from '../models/RequirementPost';
import { SocialPost } from '../models/SocialPost';
import { Follow } from '../models/Follow';
import mongoose, { Types } from 'mongoose';

const CATEGORIES = [
  {
    name: 'Clothing',
    icon: 'shirt',
    subcategories: [
      { name: 'Men', icon: 'male' },
      { name: 'Women', icon: 'female' },
      { name: 'Kids', icon: 'child' },
      { name: 'Traditional' },
    ],
  },
  {
    name: 'Electronics',
    icon: 'tv',
    subcategories: [
      { name: 'Mobile' },
      { name: 'Laptop' },
      { name: 'TV' },
      { name: 'Appliances' },
    ],
  },
  {
    name: 'Construction',
    icon: 'hammer',
    subcategories: [
      { name: 'Labour' },
      { name: 'Materials' },
      { name: 'Contractor' },
    ],
  },
  {
    name: 'Services',
    icon: 'briefcase',
    subcategories: [
      { name: 'Plumber' },
      { name: 'Electrician' },
      { name: 'Carpenter' },
      { name: 'Tutor' },
    ],
  },
  {
    name: 'Food',
    icon: 'restaurant',
    subcategories: [
      { name: 'Home-cooked' },
      { name: 'Catering' },
      { name: 'Groceries' },
    ],
  },
  {
    name: 'Education',
    icon: 'school',
    subcategories: [
      { name: 'Tuition' },
      { name: 'Books' },
      { name: 'Coaching' },
    ],
  },
  {
    name: 'Health',
    icon: 'medical',
    subcategories: [
      { name: 'Doctor' },
      { name: 'Medicine' },
      { name: 'Nurse' },
    ],
  },
  {
    name: 'Transport',
    icon: 'car',
    subcategories: [
      { name: 'Auto' },
      { name: 'Taxi' },
      { name: 'Delivery' },
    ],
  },
  {
    name: 'Home & Garden',
    icon: 'home',
    subcategories: [
      { name: 'Furniture' },
      { name: 'Plants' },
      { name: 'Cleaning' },
    ],
  },
  {
    name: 'Others',
    icon: 'apps',
    subcategories: [{ name: 'Miscellaneous' }],
  },
];

// A few Varanasi/Purvanchal-area sample coordinates.
const BASE_LOCATIONS: { city: string; district: string; lng: number; lat: number }[] = [
  { city: 'Varanasi', district: 'Varanasi', lng: 82.9739, lat: 25.3176 },
  { city: 'Azamgarh', district: 'Azamgarh', lng: 83.1836, lat: 26.0685 },
  { city: 'Gorakhpur', district: 'Gorakhpur', lng: 83.3732, lat: 26.7606 },
  { city: 'Ghazipur', district: 'Ghazipur', lng: 83.5782, lat: 25.5832 },
  { city: 'Jaunpur', district: 'Jaunpur', lng: 82.6849, lat: 25.7539 },
];

async function run(): Promise<void> {
  await connectDB(env.mongoUri);
  console.log('[seed] connected');

  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    RequirementPost.deleteMany({}),
    SocialPost.deleteMany({}),
    Follow.deleteMany({}),
  ]);
  console.log('[seed] cleared existing collections');

  const categories = await Category.insertMany(CATEGORIES);
  console.log(`[seed] inserted ${categories.length} categories`);

  const password = await bcrypt.hash('password123', 10);
  const userSeeds = [
    { name: 'Amit Singh', email: 'amit@example.com', phone: '+919000000001' },
    { name: 'Priya Sharma', email: 'priya@example.com', phone: '+919000000002' },
    { name: 'Ravi Yadav', email: 'ravi@example.com', phone: '+919000000003' },
    { name: 'Sneha Verma', email: 'sneha@example.com', phone: '+919000000004' },
    { name: 'Vikas Gupta', email: 'vikas@example.com', phone: '+919000000005' },
  ];
  const users = await User.insertMany(
    userSeeds.map((u, i) => {
      const loc = BASE_LOCATIONS[i % BASE_LOCATIONS.length];
      return {
        ...u,
        password,
        bio: `Hi, I am ${u.name.split(' ')[0]} from ${loc.city}.`,
        city: loc.city,
        district: loc.district,
        location: { type: 'Point' as const, coordinates: [loc.lng, loc.lat] as [number, number] },
        skills: ['local', 'friendly'],
        phoneVerified: true,
      };
    }),
  );
  console.log(`[seed] inserted ${users.length} users`);

  // Follow relationships: each user follows the next one
  await Follow.insertMany(
    users.map((u, i) => ({
      followerId: u._id,
      followingId: users[(i + 1) % users.length]._id,
    })),
  );

  const categoryByName = new Map(categories.map((c) => [c.name, c]));
  const reqSeeds: Array<{
    userIdx: number;
    locIdx: number;
    title: string;
    description: string;
    category: string;
    subcategory: string;
    radius: number;
  }> = [
    {
      userIdx: 0,
      locIdx: 0,
      title: 'Looking for a plumber near Lanka',
      description: 'Kitchen sink is leaking; need someone who can come today.',
      category: 'Services',
      subcategory: 'Plumber',
      radius: 5000,
    },
    {
      userIdx: 1,
      locIdx: 0,
      title: 'Second-hand bicycle for college kid',
      description: 'Budget ₹3000-4000. Prefer BSA/Hercules.',
      category: 'Others',
      subcategory: 'Miscellaneous',
      radius: 10000,
    },
    {
      userIdx: 2,
      locIdx: 2,
      title: 'Math tutor for class 10 CBSE',
      description: 'Need 3 days/week, evening slots, in Gorakhpur.',
      category: 'Education',
      subcategory: 'Tuition',
      radius: 8000,
    },
    {
      userIdx: 3,
      locIdx: 3,
      title: 'Home-cooked tiffin service',
      description: 'Looking for a daily veg tiffin subscription near Lanka Road.',
      category: 'Food',
      subcategory: 'Home-cooked',
      radius: 3000,
    },
    {
      userIdx: 4,
      locIdx: 4,
      title: 'Mistri for boundary wall work',
      description: 'Need a skilled mason and 1 helper for 3 days.',
      category: 'Construction',
      subcategory: 'Labour',
      radius: 15000,
    },
    {
      userIdx: 0,
      locIdx: 1,
      title: 'Cheap used phone (Android)',
      description: 'Android phone under ₹6000, working condition, with bill preferred.',
      category: 'Electronics',
      subcategory: 'Mobile',
      radius: 20000,
    },
    {
      userIdx: 1,
      locIdx: 2,
      title: 'Auto for daily school drop',
      description: 'Need shared auto for 2 kids, morning 7:30 drop, afternoon 1:30 pickup.',
      category: 'Transport',
      subcategory: 'Auto',
      radius: 4000,
    },
    {
      userIdx: 2,
      locIdx: 3,
      title: 'Doctor house visit',
      description: 'Elderly parent, mild fever, need a general physician for a home visit.',
      category: 'Health',
      subcategory: 'Doctor',
      radius: 5000,
    },
    {
      userIdx: 3,
      locIdx: 4,
      title: 'Used study table + chair',
      description: 'Wooden, in working condition, ready to pickup.',
      category: 'Home & Garden',
      subcategory: 'Furniture',
      radius: 10000,
    },
    {
      userIdx: 4,
      locIdx: 0,
      title: 'Tailor for kurta stitching',
      description: 'Need a reliable tailor, 4 kurtas, urgent (3 days).',
      category: 'Clothing',
      subcategory: 'Men',
      radius: 6000,
    },
  ];

  const requirementDocs = reqSeeds.map((r) => {
    const loc = BASE_LOCATIONS[r.locIdx];
    const cat = categoryByName.get(r.category);
    if (!cat) throw new Error(`missing category ${r.category}`);
    return {
      userId: users[r.userIdx]._id,
      title: r.title,
      description: r.description,
      photos: [],
      category: cat._id as Types.ObjectId,
      subcategory: r.subcategory,
      location: { type: 'Point' as const, coordinates: [loc.lng, loc.lat] as [number, number] },
      radius: r.radius,
      status: 'open' as const,
      constraints: {},
    };
  });
  await RequirementPost.insertMany(requirementDocs);
  console.log(`[seed] inserted ${requirementDocs.length} requirement posts`);

  const socialSeeds = [
    {
      userIdx: 0,
      content: 'Namaste Varanasi! New to this app, looking forward to meeting local folks here.',
      visibility: 'public' as const,
    },
    {
      userIdx: 1,
      content: 'Anyone else attending the dandiya night at Sigra this weekend?',
      visibility: 'public' as const,
    },
    {
      userIdx: 2,
      content: 'Offering free math doubt-clearing sessions for class 10 students in Gorakhpur.',
      visibility: 'public' as const,
    },
    {
      userIdx: 3,
      content: 'Started a small home-tiffin service — sharing menu with my followers only.',
      visibility: 'private' as const,
    },
    {
      userIdx: 4,
      content: 'Good mason + helper duo available for small construction jobs around Jaunpur.',
      visibility: 'public' as const,
    },
  ];
  await SocialPost.insertMany(
    socialSeeds.map((s, i) => {
      const loc = BASE_LOCATIONS[i % BASE_LOCATIONS.length];
      return {
        userId: users[s.userIdx]._id,
        content: s.content,
        photos: [],
        visibility: s.visibility,
        likes: [],
        comments: [],
        location: {
          type: 'Point' as const,
          coordinates: [loc.lng, loc.lat] as [number, number],
        },
      };
    }),
  );
  console.log(`[seed] inserted ${socialSeeds.length} social posts`);

  await mongoose.disconnect();
  console.log('[seed] done');
}

run().catch((err) => {
  console.error('[seed] failed', err);
  process.exit(1);
});

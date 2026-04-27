require("dotenv").config();
const bcrypt = require("bcryptjs");

const connectDatabase = require("../config/database");
const Provider = require("../models/Provider");
const User = require("../models/User");

const providers = [
  {
    name: "BrightFix Electricals",
    service: "Electrician",
    rating: 4.9,
    distanceKm: 1.2,
    availableNow: true,
    price: 499,
    etaMinutes: 25,
    location: "Koramangala",
    city: "Bangalore",
    experienceYears: 9,
    jobsCompleted: 1240,
    description: "Switchboard repair, wiring checks, fan installation, and emergency electrical support.",
    workers: ["Rajesh Kumar", "Suresh Patel", "Amit Singh"]
  },
  {
    name: "SafeWire Home Care",
    service: "Electrician",
    rating: 4.6,
    distanceKm: 3.4,
    availableNow: false,
    price: 399,
    etaMinutes: 55,
    location: "Indiranagar",
    city: "Bangalore",
    experienceYears: 6,
    jobsCompleted: 760,
    description: "Certified electricians for inspections, appliance points, lighting, and minor fixes.",
    workers: ["Vikram Sharma", "Prakash Reddy"]
  },
  {
    name: "AquaFlow Plumbing",
    service: "Plumber",
    rating: 4.8,
    distanceKm: 0.9,
    availableNow: true,
    price: 449,
    etaMinutes: 20,
    location: "BTM Layout",
    city: "Bangalore",
    experienceYears: 8,
    jobsCompleted: 980,
    description: "Leak repairs, tap replacement, clogged drains, bathroom fittings, and pipe maintenance.",
    workers: ["Mahesh Gupta", "Ravi Kumar", "Kiran Babu"]
  },
  {
    name: "PipePulse Services",
    service: "Plumber",
    rating: 4.4,
    distanceKm: 4.1,
    availableNow: true,
    price: 349,
    etaMinutes: 40,
    location: "HSR Layout",
    city: "Bangalore",
    experienceYears: 5,
    jobsCompleted: 610,
    description: "Reliable plumbing support for kitchens, bathrooms, water tanks, and drainage issues.",
    workers: ["Sanjay Nayak", "Deepak Joshi"]
  },
  {
    name: "SparkleNest Cleaning",
    service: "Cleaning",
    rating: 4.7,
    distanceKm: 2.5,
    availableNow: true,
    price: 699,
    etaMinutes: 35,
    location: "Koramangala",
    city: "Bangalore",
    experienceYears: 7,
    jobsCompleted: 845,
    description: "Deep cleaning for homes, kitchens, bathrooms, sofa care, and move-in preparation.",
    workers: ["Lakshmi Devi", "Padma Sri", "Divya Rani"]
  },
  {
    name: "TidyTrail Crew",
    service: "Cleaning",
    rating: 4.3,
    distanceKm: 5.2,
    availableNow: false,
    price: 599,
    etaMinutes: 70,
    location: "Jayanagar",
    city: "Bangalore",
    experienceYears: 4,
    jobsCompleted: 515,
    description: "Scheduled home cleaning, dusting, floor care, and sanitization services.",
    workers: ["Anita Rao", "Sunita Sharma"]
  },
  {
    name: "CoolAir Appliance Works",
    service: "AC Repair",
    rating: 4.5,
    distanceKm: 2.1,
    availableNow: true,
    price: 799,
    etaMinutes: 30,
    location: "Indiranagar",
    city: "Bangalore",
    experienceYears: 6,
    jobsCompleted: 690,
    description: "AC inspection, gas refill coordination, filter cleaning, cooling checks, and servicing.",
    workers: ["Arun Kumar", "Naveen Chandra", "Harish Babu"]
  },
  {
    name: "QuickCare Carpentry",
    service: "Carpenter",
    rating: 4.6,
    distanceKm: 3.8,
    availableNow: true,
    price: 549,
    etaMinutes: 45,
    location: "Whitefield",
    city: "Bangalore",
    experienceYears: 8,
    jobsCompleted: 730,
    description: "Furniture repair, shelf installation, lock fitting, door alignment, and custom woodwork.",
    workers: ["Ramesh Gowda", "Kumar Swamy", "Bhoomi Raj"]
  },
  {
    name: "Metro Paint Pros",
    service: "Painter",
    rating: 4.5,
    distanceKm: 4.4,
    availableNow: true,
    price: 1299,
    etaMinutes: 65,
    location: "Marathahalli",
    city: "Bangalore",
    experienceYears: 10,
    jobsCompleted: 1120,
    description: "Wall painting, texture finish, touch-up jobs, and pre-move interior makeovers."
  }
];

async function seed() {
  await connectDatabase(process.env.MONGODB_URI);

  const fresh = process.argv.includes("--fresh");
  if (fresh) {
    await Provider.deleteMany({});
  }

  const count = await Provider.countDocuments();
  if (!count) {
    await Provider.insertMany(providers);
    console.log("Providers seeded");
  } else {
    console.log("Providers already exist, skipping insert");
  }

  const demoEmail = "demo@ohoman.local";
  const existingDemo = await User.findOne({ email: demoEmail });
  if (!existingDemo) {
    const passwordHash = await bcrypt.hash("demo123", 12);
    await User.create({
      name: "Demo User",
      email: demoEmail,
      passwordHash,
      location: "Koramangala",
      phone: "+91 90000 00000"
    });
    console.log("Demo user seeded (demo@ohoman.local / demo123)");
  }
}

seed()
  .then(() => {
    console.log("Seed completed");
    process.exit(0);
  })
  .catch(error => {
    console.error("Seed failed:", error.message);
    process.exit(1);
  });

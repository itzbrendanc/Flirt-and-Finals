import { PrismaClient, UserRole, VerificationStatus } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await argon2.hash("password123");

  const admin = await prisma.user.upsert({
    where: { email: "admin@flirtandfianls.app" },
    update: {},
    create: {
      email: "admin@flirtandfianls.app",
      passwordHash,
      role: UserRole.ADMIN,
      firstName: "Avery",
      lastName: "Chen",
      college: "Stanford University",
      age: 24,
      year: "Graduate",
      gender: "Non-binary",
      sexualPreference: "Open to all genders",
      bio: "Keeping Flirt and Fianls safe, verified, and welcoming.",
      headline: "Trust & safety lead",
      interests: ["Safety", "Design", "Community"],
      isOnboarded: true,
      verificationStatus: VerificationStatus.APPROVED,
      verificationBadgeAt: new Date()
    }
  });

  const demoUsers = [
    {
      email: "maya@example.com",
      firstName: "Maya",
      lastName: "Lopez",
      college: "UCLA",
      age: 21,
      year: "Senior",
      gender: "Woman",
      sexualPreference: "Interested in men",
      bio: "Film club regular, sunset runner, and matcha loyalist.",
      headline: "Looking for clever banter and cute coffee dates",
      interests: ["Film", "Running", "Photography", "Matcha"]
    },
    {
      email: "noah@example.com",
      firstName: "Noah",
      lastName: "Patel",
      college: "UCLA",
      age: 22,
      year: "Senior",
      gender: "Man",
      sexualPreference: "Interested in women",
      bio: "CS major who hosts rooftop study jams and late-night ramen runs.",
      headline: "Earnest, social, and always down for an adventure",
      interests: ["Coding", "Music", "Ramen", "Startups"]
    }
  ];

  for (const person of demoUsers) {
    await prisma.user.upsert({
      where: { email: person.email },
      update: {},
      create: {
        ...person,
        passwordHash,
        isOnboarded: true,
        verificationStatus: VerificationStatus.APPROVED,
        verificationBadgeAt: new Date(),
        photos: {
          create: [
            {
              url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80",
              publicId: "seed-photo-1",
              isPrimary: true
            }
          ]
        }
      }
    });
  }

  console.log(`Seeded admin user ${admin.email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

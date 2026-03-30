import { z } from "zod";

export const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  firstName: z.string().min(2).max(40),
  lastName: z.string().min(2).max(40),
  college: z.string().min(2).max(120),
  age: z.coerce.number().int().min(18).max(99),
  year: z.string().min(1).max(40),
  gender: z.string().min(1).max(60),
  sexualPreference: z.string().min(1).max(60),
  headline: z.string().min(5).max(80),
  bio: z.string().min(20).max(500),
  major: z.string().max(80).optional().or(z.literal("")),
  location: z.string().max(80).optional().or(z.literal("")),
  interests: z.array(z.string().min(2).max(30)).min(3).max(12)
});

export const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128)
});

export const swipeSchema = z.object({
  targetUserId: z.string().cuid(),
  decision: z.enum(["INTERESTED", "PASS"])
});

export const messageSchema = z.object({
  content: z.string().min(1).max(1200)
});

export const reactionSchema = z.object({
  messageId: z.string().cuid(),
  reaction: z.string().min(1).max(10)
});

export const profileUpdateSchema = z.object({
  headline: z.string().min(5).max(80),
  bio: z.string().min(20).max(500),
  interests: z.array(z.string().min(2).max(30)).min(3).max(12),
  location: z.string().max(80).optional().or(z.literal("")),
  major: z.string().max(80).optional().or(z.literal("")),
  photos: z
    .array(
      z.object({
        url: z.string().url(),
        publicId: z.string().min(1),
        isPrimary: z.boolean().optional()
      })
    )
    .min(1)
    .max(6)
});

export const verificationSubmissionSchema = z.object({
  documentType: z.enum(["student_id", "government_id"]),
  documentFront: z.string().url(),
  documentBack: z.string().url().optional(),
  notes: z.string().max(500).optional()
});

export const friendRequestSchema = z.object({
  targetUserId: z.string().cuid()
});

export const groupSchema = z.object({
  name: z.string().min(3).max(60),
  description: z.string().min(12).max(240),
  visibility: z.enum(["PRIVATE", "CAMPUS", "INTEREST"]),
  tags: z.array(z.string().min(2).max(24)).min(1).max(6)
});

export const abuseSchema = z.object({
  reportedUserId: z.string().cuid(),
  reason: z.string().min(3).max(120),
  details: z.string().max(500).optional()
});

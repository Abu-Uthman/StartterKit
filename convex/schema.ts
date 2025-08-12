import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { paymentAttemptSchemaValidator } from "./paymentAttemptTypes";

export default defineSchema({
  // Core users table synced from Clerk
  users: defineTable({
    name: v.string(),
    // Clerk ID stored in the subject JWT field
    externalId: v.string(),
  }).index("byExternalId", ["externalId"]),

  // Existing billing/payment tracking
  paymentAttempts: defineTable(paymentAttemptSchemaValidator)
    .index("byPaymentId", ["payment_id"])
    .index("byUserId", ["userId"])
    .index("byPayerUserId", ["payer.user_id"]),

  // ShipShow data model
  voice_profiles: defineTable({
    userId: v.id("users"),
    tone: v.string(),
    phrases: v.optional(v.array(v.string())),
    emoji_rules: v.optional(v.string()),
    length_rules: v.optional(v.string()),
  }).index("byUserId", ["userId"]),

  drafts: defineTable({
    userId: v.id("users"),
    type: v.union(
      v.literal("tweet"),
      v.literal("thread"),
      v.literal("reply"),
      v.literal("showcase"),
    ),
    sourceUrl: v.optional(v.string()),
    notes: v.optional(v.string()),
    status: v.union(
      v.literal("draft"),
      v.literal("scheduled"),
      v.literal("posted"),
    ),
    createdAt: v.number(),
    scheduledAt: v.optional(v.number()),
    summary: v.optional(v.string()),
  })
    .index("byUserId", ["userId"]) // list all drafts for a user
    .index("byUserIdAndType", ["userId", "type"]) // filter by type
    .index("byStatus", ["status"]),

  thread_parts: defineTable({
    draftId: v.id("drafts"),
    order: v.number(),
    text: v.string(),
    mediaUrls: v.optional(v.array(v.string())),
  }).index("byDraftId", ["draftId"]),

  templates: defineTable({
    userId: v.id("users"),
    category: v.union(
      v.literal("shiplog"),
      v.literal("launch"),
      v.literal("lesson"),
      v.literal("teardown"),
      v.literal("tutorial"),
      v.literal("roadmap"),
      v.literal("before_after"),
      v.literal("case_study"),
    ),
    templatePrompt: v.string(),
  }).index("byUserId", ["userId"]),

  links: defineTable({
    userId: v.id("users"),
    slug: v.string(),
    targetUrl: v.string(),
    clicks: v.number(),
    createdAt: v.number(),
  })
    .index("bySlug", ["slug"]) // used for public redirect
    .index("byUserId", ["userId"]),

  events_daily: defineTable({
    userId: v.id("users"),
    date: v.string(), // YYYY-MM-DD
    postsCount: v.number(),
    repliesCount: v.number(),
    clicksCount: v.number(),
  }).index("byUserIdAndDate", ["userId", "date"]),

  assets: defineTable({
    userId: v.id("users"),
    kind: v.union(v.literal("og_card"), v.literal("logo")),
    url: v.optional(v.string()), // optional when served via /og/[id]
    meta: v.optional(v.any()),
  }).index("byUserId", ["userId"]),
});
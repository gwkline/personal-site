import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Comments table for blog posts and global comments
  comments: defineTable({
    content: v.string(),
    createdAt: v.number(),
    // For threading and replies.
    parentId: v.optional(v.id("comments")),
    // Optional for global comments.
    postSlug: v.optional(v.string()),
    // Denormalized count for performance.
    replyCount: v.optional(v.number()),
    userId: v.string(),
    userImage: v.optional(v.string()),
    userName: v.string(),
  })
    .index("by_post", ["postSlug"])
    .index("by_user", ["userId"])
    .index("by_created", ["createdAt"])
    .index("by_parent", ["parentId"]),
  depthsRuns: defineTable({
    completedAt: v.optional(v.number()),
    issuedAt: v.number(),
    lastCheckpointAt: v.number(),
    maxFloor: v.number(),
    maxScore: v.number(),
    seed: v.number(),
    sessionId: v.string(),
    status: v.union(v.literal("active"), v.literal("completed")),
  })
    .index("by_issued", ["issuedAt"])
    .index("by_session", ["sessionId", "issuedAt"]),
  depthsScores: defineTable({
    createdAt: v.number(),
    durationMs: v.number(),
    floor: v.number(),
    initials: v.string(),
    runId: v.id("depthsRuns"),
    score: v.number(),
    seed: v.number(),
  })
    .index("by_created", ["createdAt"])
    .index("by_run", ["runId"])
    .index("by_score", ["score"]),
  // Cached snapshot of public GitHub activity, refreshed by cron.
  githubSnapshots: defineTable({
    // One count per day from `start` (ISO date); feeds the commit tower.
    contributions: v.optional(
      v.object({
        counts: v.array(v.number()),
        start: v.string(),
        total: v.number(),
      })
    ),
    events: v.array(
      v.object({
        createdAt: v.number(),
        id: v.string(),
        kind: v.string(),
        message: v.string(),
        repo: v.string(),
        url: v.optional(v.string()),
      })
    ),
    fetchedAt: v.number(),
    key: v.string(),
    repos: v.array(
      v.object({
        description: v.optional(v.string()),
        language: v.optional(v.string()),
        name: v.string(),
        pushedAt: v.number(),
        stars: v.number(),
        url: v.string(),
      })
    ),
  }).index("by_key", ["key"]),
  hard75Challenges: defineTable({
    createdAt: v.number(),
    endDate: v.string(),
    slug: v.string(),
    startDate: v.string(),
    timezone: v.string(),
    title: v.string(),
    totalDays: v.number(),
  }).index("by_slug", ["slug"]),
  hard75Days: defineTable({
    challengeId: v.id("hard75Challenges"),
    date: v.string(),
    dayIndex: v.number(),
    diet: v.boolean(),
    note: v.optional(v.string()),
    outdoors: v.boolean(),
    photoPublic: v.boolean(),
    photoStorageId: v.optional(v.id("_storage")),
    // Whether a progress photo was taken (uploading it here stays optional).
    progressPhoto: v.optional(v.boolean()),
    publicPhotoStorageId: v.optional(v.id("_storage")),
    reading: v.boolean(),
    runMiles: v.optional(v.number()),
    updatedAt: v.number(),
    water: v.boolean(),
    workoutOne: v.boolean(),
    workoutTwo: v.boolean(),
  })
    .index("by_challenge", ["challengeId"])
    .index("by_challenge_day", ["challengeId", "dayIndex"]),
  // Presence tracking for active users and unique sessions
  presence: defineTable({
    lastSeen: v.number(),
    sessionId: v.string(),
  })
    .index("by_session", ["sessionId"])
    .index("by_last_seen", ["lastSeen"]),
  // Reactions table for comments
  reactions: defineTable({
    commentId: v.id("comments"),
    createdAt: v.number(),
    // For example: "👍", "❤️", "🔥", "😂", "🎉", "🤔".
    emoji: v.string(),
    userId: v.string(),
  })
    .index("by_comment", ["commentId"])
    .index("by_user_comment", ["userId", "commentId"]),
});

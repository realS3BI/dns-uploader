import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,

  dnsProjects: defineTable({
    ownerId: v.string(),
    name: v.string(),
    slug: v.string(),
    createdAt: v.number(),
    updatedAt: v.number()
  })
    .index("by_ownerId", ["ownerId"])
    .index("by_ownerId_slug", ["ownerId", "slug"]),

  providerConnections: defineTable({
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    provider: v.string(),
    label: v.string(),
    encryptedToken: v.string(),
    tokenIv: v.string(),
    tokenAuthTag: v.string(),
    tokenVersion: v.number(),
    createdAt: v.number(),
    updatedAt: v.number()
  })
    .index("by_projectId", ["projectId"])
    .index("by_projectId_provider", ["projectId", "provider"])
    .index("by_ownerId", ["ownerId"]),

  dnsZonesCache: defineTable({
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    providerConnectionId: v.id("providerConnections"),
    providerZoneId: v.string(),
    name: v.string(),
    ttl: v.optional(v.number()),
    raw: v.optional(v.any()),
    syncedAt: v.number()
  })
    .index("by_project_connection", ["projectId", "providerConnectionId"])
    .index("by_providerZoneId", ["providerZoneId"]),

  dnsRecordsCache: defineTable({
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    providerConnectionId: v.id("providerConnections"),
    providerRecordId: v.string(),
    zoneId: v.string(),
    type: v.string(),
    name: v.string(),
    value: v.string(),
    ttl: v.optional(v.number()),
    raw: v.optional(v.any()),
    syncedAt: v.number()
  })
    .index("by_project_zone_connection", ["projectId", "zoneId", "providerConnectionId"])
    .index("by_providerRecordId", ["providerRecordId"]),

  auditLog: defineTable({
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    action: v.string(),
    entityType: v.string(),
    entityId: v.string(),
    status: v.string(),
    errorCode: v.optional(v.string()),
    createdAt: v.number()
  }).index("by_project_createdAt", ["projectId", "createdAt"])
});

import { v } from "convex/values";
import { action, internalAction, internalMutation, mutation, query } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { createHetznerProvider } from "@dns-manager/provider-hetzner";
import { createAesGcmCipher } from "@dns-manager/store-adapter-convex";
import { requireUserId } from "./lib/auth";
import { getConnectionOrThrow, getProjectOrThrow } from "./lib/db";

export const list = query({
  args: {
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    zoneId: v.string()
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);
    await getConnectionOrThrow(ctx.db, ownerId, args.connectionId);

    return ctx.db
      .query("dnsRecordsCache")
      .withIndex("by_project_zone_connection", (q: any) =>
        q
          .eq("projectId", args.projectId)
          .eq("zoneId", args.zoneId)
          .eq("providerConnectionId", args.connectionId)
      )
      .collect();
  }
});

export const requestSync = mutation({
  args: {
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    zoneId: v.string()
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);
    await getConnectionOrThrow(ctx.db, ownerId, args.connectionId);

    await ctx.scheduler.runAfter(0, internal.records.syncFromProviderInternal, {
      ownerId,
      ...args
    });

    return { queued: true };
  }
});

export const syncFromProvider = action({
  args: {
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    zoneId: v.string()
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);

    await ctx.runAction(internal.records.syncFromProviderInternal, {
      ownerId,
      ...args
    });

    return { ok: true };
  }
});

export const syncFromProviderInternal = internalAction({
  args: {
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    zoneId: v.string()
  },
  handler: async (ctx, args) => {
    const connection = await ctx.runQuery(api.providers.connectionByIdInternal, {
      connectionId: args.connectionId,
      ownerId: args.ownerId
    });
    if (!connection) {
      throw new Error("Connection not found");
    }

    const cipher = createAesGcmCipher();
    const token = await cipher.decrypt({
      ciphertext: connection.encryptedToken,
      iv: connection.tokenIv,
      authTag: connection.tokenAuthTag
    });

    const provider = createHetznerProvider({ token });
    const records = await provider.listRecords({ zoneId: args.zoneId, page: 1, perPage: 100 });

    await ctx.runMutation(internal.records.replaceRecordsCacheInternal, {
      ownerId: args.ownerId,
      projectId: args.projectId,
      connectionId: args.connectionId,
      zoneId: args.zoneId,
      records
    });

    return { count: records.length };
  }
});

export const replaceRecordsCacheInternal = internalMutation({
  args: {
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    zoneId: v.string(),
    records: v.array(
      v.object({
        id: v.string(),
        zoneId: v.string(),
        type: v.string(),
        name: v.string(),
        value: v.string(),
        ttl: v.optional(v.number()),
        raw: v.optional(v.any())
      })
    )
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("dnsRecordsCache")
      .withIndex("by_project_zone_connection", (q: any) =>
        q
          .eq("projectId", args.projectId)
          .eq("zoneId", args.zoneId)
          .eq("providerConnectionId", args.connectionId)
      )
      .collect();

    for (const record of existing) {
      await ctx.db.delete(record._id);
    }

    const syncedAt = Date.now();
    for (const record of args.records) {
      await ctx.db.insert("dnsRecordsCache", {
        ownerId: args.ownerId,
        projectId: args.projectId,
        providerConnectionId: args.connectionId,
        providerRecordId: record.id,
        zoneId: record.zoneId,
        type: record.type,
        name: record.name,
        value: record.value,
        ttl: record.ttl,
        raw: record.raw,
        syncedAt
      });
    }

    await ctx.db.insert("auditLog", {
      ownerId: args.ownerId,
      projectId: args.projectId,
      action: "records.sync",
      entityType: "record",
      entityId: args.zoneId,
      status: "success",
      createdAt: Date.now()
    });
  }
});

export const create = mutation({
  args: {
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    zoneId: v.string(),
    type: v.string(),
    name: v.string(),
    value: v.string(),
    ttl: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);
    await getConnectionOrThrow(ctx.db, ownerId, args.connectionId);

    await ctx.scheduler.runAfter(0, internal.records.createInProviderInternal, {
      ownerId,
      ...args
    });

    return { queued: true };
  }
});

export const update = mutation({
  args: {
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    zoneId: v.string(),
    providerRecordId: v.string(),
    type: v.optional(v.string()),
    name: v.optional(v.string()),
    value: v.optional(v.string()),
    ttl: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);
    await getConnectionOrThrow(ctx.db, ownerId, args.connectionId);

    await ctx.scheduler.runAfter(0, internal.records.updateInProviderInternal, {
      ownerId,
      ...args
    });

    return { queued: true };
  }
});

export const deleteRecord = mutation({
  args: {
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    zoneId: v.string(),
    providerRecordId: v.string()
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);
    await getConnectionOrThrow(ctx.db, ownerId, args.connectionId);

    await ctx.scheduler.runAfter(0, internal.records.deleteInProviderInternal, {
      ownerId,
      ...args
    });

    return { queued: true };
  }
});

export const createInProviderInternal = internalAction({
  args: {
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    zoneId: v.string(),
    type: v.string(),
    name: v.string(),
    value: v.string(),
    ttl: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const connection = await ctx.runQuery(api.providers.connectionByIdInternal, {
      connectionId: args.connectionId,
      ownerId: args.ownerId
    });
    if (!connection) throw new Error("Connection not found");

    const cipher = createAesGcmCipher();
    const token = await cipher.decrypt({
      ciphertext: connection.encryptedToken,
      iv: connection.tokenIv,
      authTag: connection.tokenAuthTag
    });

    const provider = createHetznerProvider({ token });
    await provider.createRecord({
      zoneId: args.zoneId,
      type: args.type,
      name: args.name,
      value: args.value,
      ttl: args.ttl
    });

    await ctx.runAction(internal.records.syncFromProviderInternal, {
      ownerId: args.ownerId,
      projectId: args.projectId,
      connectionId: args.connectionId,
      zoneId: args.zoneId
    });
  }
});

export const updateInProviderInternal = internalAction({
  args: {
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    zoneId: v.string(),
    providerRecordId: v.string(),
    type: v.optional(v.string()),
    name: v.optional(v.string()),
    value: v.optional(v.string()),
    ttl: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const connection = await ctx.runQuery(api.providers.connectionByIdInternal, {
      connectionId: args.connectionId,
      ownerId: args.ownerId
    });
    if (!connection) throw new Error("Connection not found");

    const cipher = createAesGcmCipher();
    const token = await cipher.decrypt({
      ciphertext: connection.encryptedToken,
      iv: connection.tokenIv,
      authTag: connection.tokenAuthTag
    });

    const provider = createHetznerProvider({ token });
    await provider.updateRecord({
      id: args.providerRecordId,
      zoneId: args.zoneId,
      type: args.type,
      name: args.name,
      value: args.value,
      ttl: args.ttl
    });

    await ctx.runAction(internal.records.syncFromProviderInternal, {
      ownerId: args.ownerId,
      projectId: args.projectId,
      connectionId: args.connectionId,
      zoneId: args.zoneId
    });
  }
});

export const deleteInProviderInternal = internalAction({
  args: {
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    zoneId: v.string(),
    providerRecordId: v.string()
  },
  handler: async (ctx, args) => {
    const connection = await ctx.runQuery(api.providers.connectionByIdInternal, {
      connectionId: args.connectionId,
      ownerId: args.ownerId
    });
    if (!connection) throw new Error("Connection not found");

    const cipher = createAesGcmCipher();
    const token = await cipher.decrypt({
      ciphertext: connection.encryptedToken,
      iv: connection.tokenIv,
      authTag: connection.tokenAuthTag
    });

    const provider = createHetznerProvider({ token });
    await provider.deleteRecord({
      id: args.providerRecordId,
      zoneId: args.zoneId
    });

    await ctx.runAction(internal.records.syncFromProviderInternal, {
      ownerId: args.ownerId,
      projectId: args.projectId,
      connectionId: args.connectionId,
      zoneId: args.zoneId
    });
  }
});

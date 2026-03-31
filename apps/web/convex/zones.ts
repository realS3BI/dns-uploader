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
    connectionId: v.id("providerConnections")
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);
    await getConnectionOrThrow(ctx.db, ownerId, args.connectionId);

    return ctx.db
      .query("dnsZonesCache")
      .withIndex("by_project_connection", (q: any) =>
        q.eq("projectId", args.projectId).eq("providerConnectionId", args.connectionId)
      )
      .collect();
  }
});

export const requestSync = mutation({
  args: {
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections")
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);
    await getConnectionOrThrow(ctx.db, ownerId, args.connectionId);

    await ctx.scheduler.runAfter(0, internal.zones.syncFromProviderInternal, {
      ownerId,
      projectId: args.projectId,
      connectionId: args.connectionId
    });

    return { queued: true };
  }
});

export const syncFromProvider = action({
  args: {
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections")
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);

    await ctx.runAction(internal.zones.syncFromProviderInternal, {
      ownerId,
      projectId: args.projectId,
      connectionId: args.connectionId
    });

    return { ok: true };
  }
});

export const syncFromProviderInternal = internalAction({
  args: {
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections")
  },
  handler: async (ctx, args) => {
    const connection = await ctx.runQuery(api.providers.connectionByIdInternal, {
      ownerId: args.ownerId,
      connectionId: args.connectionId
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
    const zones = await provider.listZones({ page: 1, perPage: 100 });

    await ctx.runMutation(internal.zones.replaceZoneCacheInternal, {
      ownerId: args.ownerId,
      projectId: args.projectId,
      connectionId: args.connectionId,
      zones
    });

    return { count: zones.length };
  }
});

export const replaceZoneCacheInternal = internalMutation({
  args: {
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    zones: v.array(
      v.object({
        id: v.string(),
        name: v.string(),
        ttl: v.optional(v.number()),
        recordsCount: v.optional(v.number()),
        raw: v.optional(v.any())
      })
    )
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("dnsZonesCache")
      .withIndex("by_project_connection", (q: any) =>
        q.eq("projectId", args.projectId).eq("providerConnectionId", args.connectionId)
      )
      .collect();

    for (const zone of existing) {
      await ctx.db.delete(zone._id);
    }

    const syncedAt = Date.now();
    for (const zone of args.zones) {
      await ctx.db.insert("dnsZonesCache", {
        ownerId: args.ownerId,
        projectId: args.projectId,
        providerConnectionId: args.connectionId,
        providerZoneId: zone.id,
        name: zone.name,
        ttl: zone.ttl,
        raw: zone.raw,
        syncedAt
      });
    }

    await ctx.db.insert("auditLog", {
      ownerId: args.ownerId,
      projectId: args.projectId,
      action: "zones.sync",
      entityType: "zone",
      entityId: args.connectionId,
      status: "success",
      createdAt: Date.now()
    });
  }
});

export const create = mutation({
  args: {
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    name: v.string(),
    ttl: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);
    await getConnectionOrThrow(ctx.db, ownerId, args.connectionId);

    await ctx.scheduler.runAfter(0, internal.zones.createInProviderInternal, {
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
    providerZoneId: v.string(),
    name: v.optional(v.string()),
    ttl: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);
    await getConnectionOrThrow(ctx.db, ownerId, args.connectionId);

    await ctx.scheduler.runAfter(0, internal.zones.updateInProviderInternal, {
      ownerId,
      ...args
    });

    return { queued: true };
  }
});

export const deleteZone = mutation({
  args: {
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    providerZoneId: v.string()
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);
    await getConnectionOrThrow(ctx.db, ownerId, args.connectionId);

    await ctx.scheduler.runAfter(0, internal.zones.deleteInProviderInternal, {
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
    name: v.string(),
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
    await provider.createZone({ name: args.name, ttl: args.ttl });

    await ctx.runAction(internal.zones.syncFromProviderInternal, {
      ownerId: args.ownerId,
      projectId: args.projectId,
      connectionId: args.connectionId
    });
  }
});

export const updateInProviderInternal = internalAction({
  args: {
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    providerZoneId: v.string(),
    name: v.optional(v.string()),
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
    await provider.updateZone(args.providerZoneId, { name: args.name, ttl: args.ttl });

    await ctx.runAction(internal.zones.syncFromProviderInternal, {
      ownerId: args.ownerId,
      projectId: args.projectId,
      connectionId: args.connectionId
    });
  }
});

export const deleteInProviderInternal = internalAction({
  args: {
    ownerId: v.string(),
    projectId: v.id("dnsProjects"),
    connectionId: v.id("providerConnections"),
    providerZoneId: v.string()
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
    await provider.deleteZone(args.providerZoneId);

    await ctx.runAction(internal.zones.syncFromProviderInternal, {
      ownerId: args.ownerId,
      projectId: args.projectId,
      connectionId: args.connectionId
    });
  }
});

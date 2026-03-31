import { v } from "convex/values";
import { action, mutation, query } from "./_generated/server";
import { createHetznerProvider } from "@dns-manager/provider-hetzner";
import { createAesGcmCipher } from "@dns-manager/store-adapter-convex";
import { requireUserId } from "./lib/auth";
import { getProjectOrThrow } from "./lib/db";

export const listConnections = query({
  args: {
    projectId: v.id("dnsProjects")
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);

    return ctx.db
      .query("providerConnections")
      .withIndex("by_projectId", (q: any) => q.eq("projectId", args.projectId))
      .collect();
  }
});

export const getHetznerConnection = query({
  args: {
    projectId: v.id("dnsProjects")
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);

    return ctx.db
      .query("providerConnections")
      .withIndex("by_projectId_provider", (q: any) =>
        q.eq("projectId", args.projectId).eq("provider", "hetzner")
      )
      .first();
  }
});

export const connectHetzner = mutation({
  args: {
    projectId: v.id("dnsProjects"),
    label: v.string(),
    token: v.string()
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    await getProjectOrThrow(ctx.db, ownerId, args.projectId);

    const cipher = createAesGcmCipher();
    const encrypted = await cipher.encrypt(args.token);
    const now = Date.now();

    const existing = await ctx.db
      .query("providerConnections")
      .withIndex("by_projectId_provider", (q: any) =>
        q.eq("projectId", args.projectId).eq("provider", "hetzner")
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        label: args.label,
        encryptedToken: encrypted.ciphertext,
        tokenIv: encrypted.iv,
        tokenAuthTag: encrypted.authTag,
        tokenVersion: 1,
        updatedAt: now
      });

      return existing._id;
    }

    return ctx.db.insert("providerConnections", {
      ownerId,
      projectId: args.projectId,
      provider: "hetzner",
      label: args.label,
      encryptedToken: encrypted.ciphertext,
      tokenIv: encrypted.iv,
      tokenAuthTag: encrypted.authTag,
      tokenVersion: 1,
      createdAt: now,
      updatedAt: now
    });
  }
});

export const disconnect = mutation({
  args: {
    connectionId: v.id("providerConnections")
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    const connection = await ctx.db.get(args.connectionId);

    if (!connection || connection.ownerId !== ownerId) {
      throw new Error("Connection not found");
    }

    await ctx.db.delete(args.connectionId);
    return args.connectionId;
  }
});

export const verifyHetznerToken = action({
  args: {
    connectionId: v.id("providerConnections")
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    const connection = await ctx.runQuery(api.providers.connectionByIdInternal, {
      connectionId: args.connectionId,
      ownerId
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
    await provider.listZones({ perPage: 1, page: 1 });

    return { ok: true };
  }
});

import { api } from "./_generated/api";

export const connectionByIdInternal = query({
  args: {
    connectionId: v.id("providerConnections"),
    ownerId: v.string()
  },
  handler: async (ctx, args) => {
    const connection = await ctx.db.get(args.connectionId);
    if (!connection || connection.ownerId !== args.ownerId) {
      return null;
    }

    return connection;
  }
});

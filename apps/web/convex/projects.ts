import type { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireUserId } from "./lib/auth";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const ownerId = await requireUserId(ctx);
    return ctx.db
      .query("dnsProjects")
      .withIndex("by_ownerId", (q: any) => q.eq("ownerId", ownerId))
      .collect();
  }
});

export const get = query({
  args: {
    projectId: v.id("dnsProjects")
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    const project = await ctx.db.get(args.projectId);
    if (!project || project.ownerId !== ownerId) {
      return null;
    }
    return project;
  }
});

export const create = mutation({
  args: {
    name: v.string(),
    slug: v.string()
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    const existing = await ctx.db
      .query("dnsProjects")
      .withIndex("by_ownerId_slug", (q: any) => q.eq("ownerId", ownerId).eq("slug", args.slug))
      .first();

    if (existing) {
      throw new Error("Slug already exists");
    }

    const now = Date.now();
    const id = await ctx.db.insert("dnsProjects", {
      ownerId,
      name: args.name,
      slug: args.slug,
      createdAt: now,
      updatedAt: now
    });

    return id;
  }
});

export const update = mutation({
  args: {
    projectId: v.id("dnsProjects"),
    name: v.optional(v.string()),
    slug: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    const project = await ctx.db.get(args.projectId);

    if (!project || project.ownerId !== ownerId) {
      throw new Error("Project not found");
    }

    await ctx.db.patch(args.projectId, {
      name: args.name ?? project.name,
      slug: args.slug ?? project.slug,
      updatedAt: Date.now()
    });

    return args.projectId;
  }
});

export const deleteProject = mutation({
  args: {
    projectId: v.id("dnsProjects")
  },
  handler: async (ctx, args) => {
    const ownerId = await requireUserId(ctx);
    const project = await ctx.db.get(args.projectId);

    if (!project || project.ownerId !== ownerId) {
      throw new Error("Project not found");
    }

    const connections = await ctx.db
      .query("providerConnections")
      .withIndex("by_projectId", (q: any) => q.eq("projectId", args.projectId))
      .collect();

    for (const connection of connections) {
      await ctx.db.delete(connection._id);
    }

    await ctx.db.delete(args.projectId);

    return args.projectId as Id<"dnsProjects">;
  }
});

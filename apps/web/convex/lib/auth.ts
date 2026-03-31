export const requireUserId = async (ctx: { auth: { getUserIdentity: () => Promise<any> } }) => {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Unauthorized");
  }

  return identity.subject ?? identity.tokenIdentifier;
};

import type { DnsProvider, DnsProviderFactory } from "./provider.js";
import type { DnsProviderId } from "./types.js";

const providerFactories = new Map<DnsProviderId, DnsProviderFactory<unknown>>();

export const registerProvider = <TCredentials>(
  id: DnsProviderId,
  factory: DnsProviderFactory<TCredentials>
): void => {
  providerFactories.set(id, factory as DnsProviderFactory<unknown>);
};

export const resolveProvider = <TCredentials>(
  id: DnsProviderId,
  credentials: TCredentials
): DnsProvider => {
  const factory = providerFactories.get(id);
  if (!factory) {
    throw new Error(`Provider not registered: ${id}`);
  }

  return factory(credentials);
};

export const clearProviderRegistry = (): void => {
  providerFactories.clear();
};

import { msg, mSource } from "gt-react-native";
import type { MessageResolver } from "../i18n/messages";
import { isLocalLoopbackHost, isPrivateNetworkHost } from "@t3tools/shared/hostClassification";
import type { DiscoveredLocalServer } from "@t3tools/contracts/preview";
import { isLoopbackHost, normalizePreviewUrl } from "@t3tools/shared/preview";

export interface ResolvedDevServer {
  readonly server: DiscoveredLocalServer;
  readonly url: string;
  readonly reachable: boolean;
}

/** Replace loopback with the environment host so phones can reach LAN/tailnet dev servers.
 * Public tunnels cannot forward arbitrary dev ports and remain marked unreachable. */
export function resolveDevServerUrl(
  httpBaseUrl: string | null,
  server: DiscoveredLocalServer,
): ResolvedDevServer {
  try {
    const parsed = new URL(normalizePreviewUrl(server.url));
    if (!isLoopbackHost(parsed.hostname)) {
      return { server, url: parsed.href, reachable: true };
    }
    if (httpBaseUrl === null) {
      return { server, url: parsed.href, reachable: false };
    }
    const environmentUrl = new URL(httpBaseUrl);
    if (isLocalLoopbackHost(environmentUrl.hostname)) {
      // The environment address is loopback from this device's point of view
      // (e.g. a simulator whose localhost forwards to its host machine), so
      // the discovered URL already resolves to the right place.
      return { server, url: parsed.href, reachable: true };
    }
    if (!isPrivateNetworkHost(environmentUrl.hostname)) {
      return { server, url: parsed.href, reachable: false };
    }
    const environmentHost = environmentUrl.hostname.replace(/^\[|\]$/g, "");
    const resolvedHost = environmentHost.includes(":") ? `[${environmentHost}]` : environmentHost;
    const rewritten = new URL(
      `${parsed.protocol}//${resolvedHost}:${server.port}${parsed.pathname}${parsed.search}${parsed.hash}`,
    );
    return { server, url: rewritten.href, reachable: true };
  } catch {
    return { server, url: server.url, reachable: false };
  }
}

export function devServerLabel(server: DiscoveredLocalServer): string {
  return `localhost:${server.port}`;
}

export function devServerDescription(
  resolved: ResolvedDevServer,
  messages: MessageResolver = mSource,
): string {
  if (!resolved.reachable) {
    return messages(msg("Not reachable over this connection"));
  }
  return resolved.server.processName ?? messages(msg("Linked dev server"));
}

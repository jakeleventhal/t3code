import * as Schema from "effect/Schema";
import { describe, expect, it } from "vite-plus/test";
import { DiscoveredLocalServer } from "./preview.ts";

const decodeDiscoveredLocalServer = Schema.decodeUnknownSync(DiscoveredLocalServer);

describe("DiscoveredLocalServer", () => {
  it("keeps the kind of a named or tunneled server URL", () => {
    const server = decodeDiscoveredLocalServer({
      host: "localhost",
      port: 5173,
      url: "https://feature.ngrok-free.app",
      urlKind: "public-tunnel",
      processName: "node",
      pid: 12345,
      terminal: null,
    });
    expect(server.urlKind).toBe("public-tunnel");
    expect(() => decodeDiscoveredLocalServer({ ...server, urlKind: "somewhere-else" })).toThrow();
  });
});

// @vitest-environment jsdom

import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({
  viewer: "alice",
  assets: ["first.png"],
  onPress: () => {},
  publish: vi.fn(),
  deleted: vi.fn(),
  alert: vi.fn(),
}));
vi.mock("gt-react-native", () => ({
  useGT: () => (text: TemplateStringsArray) => text.join(""),
}));
vi.mock("@effect/atom-react", () => ({ useAtomValue: () => true }));
vi.mock("@t3tools/client-runtime/review-attachments", () => ({
  publishReviewAttachment: mocks.publish,
}));
vi.mock("expo-document-picker", () => ({
  getDocumentAsync: () =>
    Promise.resolve({
      canceled: false,
      assets: mocks.assets.map((name) => ({ uri: name, name, mimeType: "image/png" })),
    }),
}));
vi.mock("expo-file-system", () => ({
  UploadType: { BINARY_CONTENT: 0 },
  File: class {
    readonly exists = true;
    readonly size = 1;
    constructor(readonly uri: string) {}
    delete() {
      mocks.deleted(this.uri);
    }
  },
}));
vi.mock("react-native", () => ({
  ActivityIndicator: () => null,
  Alert: { alert: mocks.alert },
  Pressable: ({ onPress }: { onPress: () => void }) => {
    mocks.onPress = onPress;
    return null;
  },
}));
vi.mock("../../components/ui/AppSymbol", () => ({ SymbolView: () => null }));
vi.mock("../../state/atom-registry", () => ({
  appAtomRegistry: {
    get: () => ({ _tag: "Success", waiting: false, value: { viewer: mocks.viewer } }),
  },
}));
vi.mock("../../state/attachments", () => ({ attachmentEnvironment: {} }));
vi.mock("../../state/pull-requests", () => ({
  composerPullRequests: {
    detail: () => null,
    uploadAttachment: { permissionAtom: () => null },
  },
}));
vi.mock("../../state/session", () => ({ environmentSession: {} }));
vi.mock("../../state/query", () => ({
  useEnvironmentQuery: () => {
    const data = {
      viewer: mocks.viewer,
      capabilities: { attachments: true },
      viewerPermissions: { attachments: true },
    };
    return { data, successResult: { value: data } };
  },
}));
vi.mock("./usePullRequestDiff", () => ({
  pullRequestTarget: (input: { environmentId: string }) => ({
    environmentId: input.environmentId,
    input,
  }),
}));

import { PullRequestAttachments } from "./PullRequestAttachments";

const params = {
  environmentId: "environment",
  projectId: "project",
  repository: "owner/repo",
  number: 42,
};

function setup() {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  mocks.viewer = "alice";
  mocks.assets = ["first.png"];
  mocks.publish.mockReset();
  mocks.deleted.mockClear();
  mocks.alert.mockClear();
  return createRoot(document.createElement("div"));
}

it("does not append a pending upload after the viewer changes on the same pull request", async () => {
  const root = setup();
  const published = Promise.withResolvers<string>();
  const onAppend = vi.fn();
  mocks.publish.mockReturnValue(published.promise);
  try {
    await act(() => root.render(<PullRequestAttachments params={params} onAppend={onAppend} />));
    await act(() => mocks.onPress());
    expect(mocks.publish).toHaveBeenCalledOnce();
    mocks.viewer = "bob";
    await act(() => root.render(<PullRequestAttachments params={params} onAppend={onAppend} />));
    await act(() => published.resolve("![uploaded image](https://example.test/image.png)"));
    expect(onAppend).not.toHaveBeenCalled();
    expect(mocks.deleted).toHaveBeenCalledWith("first.png");
  } finally {
    await act(() => root.unmount());
  }
});

it("cleans every cached selection when the first upload fails", async () => {
  const root = setup();
  mocks.assets = ["first.png", "second.png"];
  mocks.publish.mockRejectedValue(new Error("network error"));
  try {
    await act(() => root.render(<PullRequestAttachments params={params} onAppend={vi.fn()} />));
    await act(() => mocks.onPress());
    expect(mocks.publish).toHaveBeenCalledOnce();
    expect(mocks.deleted.mock.calls).toEqual([["first.png"], ["second.png"]]);
  } finally {
    await act(() => root.unmount());
  }
});

import type { ElementContent, Root } from "hast";
import {
  classifyMarkdownImageSource,
  markdownLinkMediaKind,
} from "@t3tools/client-runtime/markdown-images";

export interface StandaloneMediaOptions {
  readonly embedLocalPaths: boolean;
  readonly workspaceRoot?: string | null | undefined;
}

const TRAILING_NEWLINE = /\n[ \t]*$/u;
const LEADING_NEWLINE = /^[ \t]*\n/u;

function plainText(node: ElementContent): string {
  if (node.type === "text") return node.value;
  if (node.type !== "element") return "";
  if (node.tagName === "img" && typeof node.properties.alt === "string") return node.properties.alt;
  return node.children.map(plainText).join("");
}

function atLineEdge(node: ElementContent | undefined, newline: RegExp): boolean {
  return (
    node === undefined ||
    (node.type === "element" && node.tagName === "br") ||
    (node.type === "text" && newline.test(node.value))
  );
}

export function embedStandaloneMediaLinks(tree: Root, options: StandaloneMediaOptions): void {
  for (const block of tree.children) {
    if (block.type !== "element" || block.tagName !== "p") continue;
    const children: ElementContent[] = [];
    for (const [index, child] of block.children.entries()) {
      if (child.type === "text" && child.value === "") continue;
      const before = children.at(-1);
      const after = block.children[index + 1];
      const href = child.type === "element" && child.tagName === "a" ? child.properties.href : null;
      if (
        typeof href !== "string" ||
        markdownLinkMediaKind(href) === null ||
        !atLineEdge(before, TRAILING_NEWLINE) ||
        !atLineEdge(after, LEADING_NEWLINE)
      ) {
        children.push(child);
        continue;
      }
      const source = classifyMarkdownImageSource(href, options.workspaceRoot);
      if (source._tag === "Blocked" || (source._tag === "WorkspaceFile" && !options.embedLocalPaths)) {
        children.push(child);
        continue;
      }

      if (before?.type === "text") {
        before.value = before.value.replace(TRAILING_NEWLINE, "");
        children.push({ type: "element", tagName: "br", properties: {}, children: [] });
      }
      const label = plainText(child);
      children.push({
        type: "element",
        tagName: "img",
        properties: {
          src: href,
          alt: label === href ? "" : label,
          ...(child.type === "element" && typeof child.properties.title === "string"
            ? { title: child.properties.title }
            : {}),
          dataMarkdownLink: true,
        },
        children: [],
      });
      if (after?.type === "text") {
        after.value = after.value.replace(LEADING_NEWLINE, "");
        children.push({ type: "element", tagName: "br", properties: {}, children: [] });
      }
    }
    block.children = children;
  }
}

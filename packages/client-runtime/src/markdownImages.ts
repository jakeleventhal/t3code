import { mediaKindFromPath } from "@t3tools/shared/filePreview";
import { isWindowsAbsolutePath } from "@t3tools/shared/path";
import {
  normalizeMarkdownLinkDestination,
  splitMarkdownLinkSearchAndHash,
} from "@t3tools/shared/markdownLinks";

export {
  classifyMarkdownImageSource,
  type MarkdownImageSource,
} from "@t3tools/shared/markdownLinks";

export function markdownImageSourceFragment(source: string): string {
  return splitMarkdownLinkSearchAndHash(normalizeMarkdownLinkDestination(source)).hash;
}

const URI_SCHEME_PATTERN = /^[A-Za-z][A-Za-z0-9+.-]*:/;
const EMBEDDABLE_LINK_SCHEME_PATTERN = /^(?:https?|file):/i;

/**
 * The media a link could be embedded as: an image or video reached over the web, through a
 * `file:` URL, or by path. Any other scheme is not media even when it ends in an image
 * extension; an editor or citation link is still a link.
 */
export function markdownLinkMediaKind(target: string): "image" | "video" | null {
  const source = normalizeMarkdownLinkDestination(target);
  if (
    URI_SCHEME_PATTERN.test(source) &&
    !EMBEDDABLE_LINK_SCHEME_PATTERN.test(source) &&
    !isWindowsAbsolutePath(source)
  ) {
    return null;
  }
  const kind = mediaKindFromPath(source);
  return kind === "image" || kind === "video" ? kind : null;
}

import { isElementOfAnyWindow } from "~/lib/ownerWindow";

interface CommentSubmitShortcutEvent {
  readonly key: string;
  readonly metaKey: boolean;
  readonly ctrlKey: boolean;
  readonly shiftKey: boolean;
  readonly altKey: boolean;
}

function matchesCommentSubmitChord(event: CommentSubmitShortcutEvent): boolean {
  return event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.altKey;
}

export function isCommentSubmitShortcut(
  event: CommentSubmitShortcutEvent,
  value: string,
  pending: boolean,
  {
    allowEmpty = false,
    shiftKey = false,
  }: {
    readonly allowEmpty?: boolean | undefined;
    readonly shiftKey?: boolean;
  } = {},
): boolean {
  return (
    !pending &&
    event.shiftKey === shiftKey &&
    matchesCommentSubmitChord(event) &&
    (allowEmpty || value.trim().length > 0)
  );
}

export function isDiffCommentSubmitChord(event: KeyboardEvent): boolean {
  if (!matchesCommentSubmitChord(event)) return false;
  // The diff viewer's shadow root retargets the event to its host in window listeners.
  const target = event.composedPath()[0] ?? null;
  if (!isElementOfAnyWindow(target)) return false;
  const actions = target.getAttribute("data-diff-comment-submit");
  return actions === "both" || (actions === "primary" && !event.shiftKey);
}

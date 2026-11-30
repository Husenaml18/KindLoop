import { isUnusableLink } from "@/lib/safeLink";

/**
 * Said under a link field the moment what's in it won't work, so the sender finds
 * out while writing — not after the recipient taps a button that goes nowhere.
 * The view drops unusable links entirely (see safeLink.ts); this is the warning.
 */
export function LinkHint({ value }: { value: string | null | undefined }) {
  if (!isUnusableLink(value)) return null;
  return (
    <span role="status" style={{ display: "block", marginTop: 5, fontSize: 12, lineHeight: 1.4, color: "#a3402a" }}>
      That isn&apos;t a full link yet, so no button will show. Paste the whole address,
      like https://open.spotify.com/…
    </span>
  );
}

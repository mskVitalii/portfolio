"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DEFAULT_VIEW_MODE, useViewMode, type ViewMode } from "@/store/viewMode";

const VALID_MODES: ViewMode[] = ["hr", "business", "tech"];

/**
 * Keeps `?mode=` and the view-mode store in sync, in both directions, so the
 * active audience lens is always visible/shareable in the URL:
 *  - URL → store: an incoming `?mode=` (shared link, fresh navigation) wins
 *    over whatever was persisted locally.
 *  - store → URL: any mode change (header switcher, the inline tabs on a
 *    project page, keyboard shortcut) — and any navigation to a page that
 *    doesn't carry `?mode=` yet — gets written back into the address bar via
 *    a shallow `router.replace`.
 *
 * A URL without `?mode=` already means the default lens, so the default is never
 * added to a clean URL. Adding it made every page rewrite itself to
 * `/page?mode=hr` when Googlebot rendered it — a duplicate URL that showed up in
 * Search Console as "Crawled - currently not indexed". Switching back to the
 * default still overwrites an existing param with `?mode=hr`, so the link stays
 * explicit for someone whose own saved lens is a different one.
 *
 * This has to be a single effect, not two. Two independent effects (one per
 * direction) race on mount/navigation: correcting the store from the URL via
 * `setMode` doesn't synchronously update the `mode` this render's other effect
 * already closed over, so that other effect sees a stale `mode` and stomps the
 * URL right back. `lastSyncedFromUrl` disambiguates "the store just changed
 * and the URL needs to catch up" from "the URL just changed and the store
 * needs to catch up" by remembering which `?mode=` value we've already
 * consumed, so a value we've seen before is never treated as a fresh signal.
 */
export function ModeParamSync() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mode, setMode } = useViewMode();
  const lastSyncedFromUrl = useRef<string | null>(null);

  useEffect(() => {
    const raw = searchParams.get("mode");

    if (raw && VALID_MODES.includes(raw as ViewMode) && raw !== lastSyncedFromUrl.current) {
      lastSyncedFromUrl.current = raw;
      if (raw !== mode) setMode(raw as ViewMode);
      return;
    }

    if ((raw ?? DEFAULT_VIEW_MODE) !== mode) {
      lastSyncedFromUrl.current = mode;
      const params = new URLSearchParams(searchParams);
      params.set("mode", mode);
      // usePathname() never includes the hash — read it straight off the
      // browser so an in-page anchor (e.g. a "next project" deep link into a
      // company bundle page) survives this rewrite instead of being dropped.
      router.replace(`${pathname}?${params.toString()}${window.location.hash}`, { scroll: false });
    }
  }, [mode, pathname, searchParams, router, setMode]);

  return null;
}

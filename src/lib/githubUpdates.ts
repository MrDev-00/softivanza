import { Product } from '../types';

export interface ParsedGitHubRepo {
  owner: string;
  repo: string;
  normalizedUrl: string;
}

export interface GitHubReleaseCheckResult {
  ok: boolean;
  errorType?: 'invalid-url' | 'no-releases' | 'not-found' | 'rate-limit' | 'network';
  message: string;
  checkedAt: string;
  latestVersion?: string;
  updateAvailable?: boolean;
  latestReleaseUrl?: string;
  latestReleaseNotes?: string;
  latestReleaseDate?: string;
}

export interface CachedUpdateState {
  checkedAt: string;
  latestVersion?: string;
  updateAvailable?: boolean;
  latestReleaseUrl?: string;
  latestReleaseNotes?: string;
  latestReleaseDate?: string;
  errorMessage?: string;
}

const UPDATE_CACHE_KEY = 'softivanza_gh_update_cache_v1';
const DISMISSED_UPDATES_KEY = 'softivanza_dismissed_updates_v1';
export const UPDATE_CHECK_THROTTLE_MS = 6 * 60 * 60 * 1000; // 6 hours

export function parseGitHubRepoUrl(rawUrl: string): ParsedGitHubRepo | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  const host = parsed.hostname.toLowerCase();
  if (host !== 'github.com' && host !== 'www.github.com') return null;

  const segments = parsed.pathname
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);
  if (segments.length < 2) return null;

  const owner = segments[0];
  const repo = segments[1].replace(/\.git$/i, '');
  const validSeg = /^[a-zA-Z0-9._-]+$/;
  if (!validSeg.test(owner) || !validSeg.test(repo)) return null;
  if (owner === '.' || owner === '..' || repo === '.' || repo === '..') return null;

  return {
    owner,
    repo,
    normalizedUrl: `https://github.com/${owner}/${repo}`,
  };
}

export function isValidGitHubRepoUrl(rawUrl: string): boolean {
  if (!rawUrl.trim()) return true;
  return parseGitHubRepoUrl(rawUrl) !== null;
}

export function isValidVersionString(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  return /^v?\d+(\.\d+){0,3}(-[a-zA-Z0-9.-]+)?(\+[a-zA-Z0-9.-]+)?$/i.test(trimmed);
}

export function formatVersionDisplay(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '—';
  return trimmed.startsWith('v') || trimmed.startsWith('V')
    ? `v${trimmed.slice(1)}`
    : `v${trimmed}`;
}

interface ParsedSemver {
  nums: number[];
  pre: string[];
}

function parseSemver(raw: string): ParsedSemver | null {
  const cleaned = raw.trim().replace(/^v/i, '').split('+')[0];
  if (!cleaned) return null;
  const dashIdx = cleaned.indexOf('-');
  const corePart = dashIdx >= 0 ? cleaned.slice(0, dashIdx) : cleaned;
  const prePart = dashIdx >= 0 ? cleaned.slice(dashIdx + 1) : '';
  const parts = corePart.split('.').map((p) => {
    const m = /^(\d+)/.exec(p.trim());
    return m ? Number(m[1]) : NaN;
  });
  if (parts.length === 0 || parts.some((n) => Number.isNaN(n))) {
    return null;
  }
  return {
    nums: parts,
    pre: prePart ? prePart.split('.').filter(Boolean) : [],
  };
}

/**
 * Semver-tolerant comparison (handles v1.2.3 vs 1.2.3 and missing patch/minor segments).
 * Returns > 0 if a > b, < 0 if a < b, 0 if equal.
 */
export function compareSemverTolerant(a: string, b: string): number {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) {
    const normA = a.trim().replace(/^v/i, '').toLowerCase();
    const normB = b.trim().replace(/^v/i, '').toLowerCase();
    if (normA === normB) return 0;
    return normA > normB ? 1 : -1;
  }
  const maxLen = Math.max(pa.nums.length, pb.nums.length);
  for (let i = 0; i < maxLen; i += 1) {
    const va = pa.nums[i] ?? 0;
    const vb = pb.nums[i] ?? 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  // Core numbers equal: release > pre-release
  if (pa.pre.length === 0 && pb.pre.length === 0) return 0;
  if (pa.pre.length === 0) return 1;
  if (pb.pre.length === 0) return -1;

  const preMax = Math.max(pa.pre.length, pb.pre.length);
  for (let i = 0; i < preMax; i += 1) {
    const sa = pa.pre[i];
    const sb = pb.pre[i];
    if (sa === undefined) return -1;
    if (sb === undefined) return 1;
    const na = /^\d+$/.test(sa) ? Number(sa) : null;
    const nb = /^\d+$/.test(sb) ? Number(sb) : null;
    if (na !== null && nb !== null) {
      if (na !== nb) return na > nb ? 1 : -1;
    } else if (na !== null) {
      return -1;
    } else if (nb !== null) {
      return 1;
    } else if (sa !== sb) {
      return sa > sb ? 1 : -1;
    }
  }
  return 0;
}

export async function checkGitHubLatestRelease(
  repoUrl: string,
  currentVersion: string
): Promise<GitHubReleaseCheckResult> {
  const checkedAt = new Date().toISOString();
  const parsed = parseGitHubRepoUrl(repoUrl);
  if (!parsed) {
    return {
      ok: false,
      errorType: 'invalid-url',
      message: 'Enter a valid public github.com/owner/repo URL.',
      checkedAt,
    };
  }

  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/releases/latest`;
  try {
    const res = await fetch(apiUrl, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });

    if (res.status === 403 || res.status === 429) {
      const remaining = res.headers.get('x-ratelimit-remaining');
      return {
        ok: false,
        errorType: 'rate-limit',
        message:
          remaining === '0'
            ? 'GitHub API rate limit reached for unauthenticated checks. Please try again later.'
            : 'GitHub API access temporarily limited. Please try again later.',
        checkedAt,
      };
    }

    if (res.status === 404) {
      // Distinguish between missing/private repo vs repo with no releases
      try {
        const repoRes = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`,
          { headers: { Accept: 'application/vnd.github+json' } }
        );
        if (repoRes.ok) {
          return {
            ok: false,
            errorType: 'no-releases',
            message: 'Repository found, but no GitHub Releases have been published yet.',
            checkedAt,
          };
        }
      } catch {
        // Fall through to not-found message
      }
      return {
        ok: false,
        errorType: 'not-found',
        message: 'GitHub repository not found or is private. Only public repos with releases can be checked.',
        checkedAt,
      };
    }

    if (!res.ok) {
      return {
        ok: false,
        errorType: 'network',
        message: `GitHub API returned status ${res.status}. Please try again later.`,
        checkedAt,
      };
    }

    const data = (await res.json()) as Record<string, unknown>;
    const rawTag = String(data.tag_name || data.name || '').trim();
    if (!rawTag) {
      return {
        ok: false,
        errorType: 'no-releases',
        message: 'Latest GitHub release does not specify a version tag.',
        checkedAt,
      };
    }

    const rawHtmlUrl = typeof data.html_url === 'string' ? data.html_url : '';
    const safeReleaseUrl =
      rawHtmlUrl.startsWith('https://github.com/')
        ? rawHtmlUrl
        : `${parsed.normalizedUrl}/releases`;
    const rawBody = typeof data.body === 'string' ? data.body.trim().slice(0, 2000) : '';
    const publishedAt =
      typeof data.published_at === 'string' ? data.published_at.slice(0, 10) : checkedAt.slice(0, 10);

    const effectiveCurrent = currentVersion.trim() || '0.0.0';
    const isNewer = compareSemverTolerant(rawTag, effectiveCurrent) > 0;

    return {
      ok: true,
      message: isNewer
        ? `Newer release found: ${formatVersionDisplay(rawTag)}`
        : `Up to date (${formatVersionDisplay(effectiveCurrent)})`,
      checkedAt,
      latestVersion: rawTag,
      updateAvailable: isNewer,
      latestReleaseUrl: safeReleaseUrl,
      latestReleaseNotes: rawBody,
      latestReleaseDate: publishedAt,
    };
  } catch {
    return {
      ok: false,
      errorType: 'network',
      message: 'Network error while contacting GitHub Releases API.',
      checkedAt,
    };
  }
}

export function loadUpdateCache(): Record<string, CachedUpdateState> {
  try {
    const raw = localStorage.getItem(UPDATE_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, CachedUpdateState>) : {};
  } catch {
    return {};
  }
}

export function saveUpdateCacheEntry(productId: string, entry: CachedUpdateState): void {
  try {
    const cache = loadUpdateCache();
    cache[productId] = entry;
    localStorage.setItem(UPDATE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

export function shouldThrottleUpdateCheck(
  product: Pick<Product, 'id' | 'lastUpdateCheckAt'>,
  cache: Record<string, CachedUpdateState>
): boolean {
  const cachedTs = cache[product.id]?.checkedAt;
  const docTs = product.lastUpdateCheckAt;
  const latestIso = [cachedTs, docTs]
    .filter((v): v is string => Boolean(v))
    .sort()
    .pop();
  if (!latestIso) return false;
  const ms = new Date(latestIso).getTime();
  if (Number.isNaN(ms)) return false;
  return Date.now() - ms < UPDATE_CHECK_THROTTLE_MS;
}

export function loadDismissedUpdates(): Record<string, string> {
  try {
    const raw = localStorage.getItem(DISMISSED_UPDATES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function saveDismissedUpdate(productId: string, version: string): Record<string, string> {
  const current = loadDismissedUpdates();
  const next = { ...current, [productId]: version.trim().replace(/^v/i, '') };
  try {
    localStorage.setItem(DISMISSED_UPDATES_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

export function isUpdateDismissedForVersion(
  dismissedMap: Record<string, string>,
  productId: string,
  latestVersion?: string
): boolean {
  if (!latestVersion) return false;
  const dismissedVer = dismissedMap[productId];
  if (!dismissedVer) return false;
  return compareSemverTolerant(latestVersion, dismissedVer) <= 0;
}

export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeCompact(input: string): string {
  return normalizeSearchText(input).replace(/\s+/g, "");
}

/**
 * Optimal string alignment (Damerau-Levenshtein) distance.
 * Treats single insertions, deletions, substitutions, and adjacent
 * character transpositions (e.g. "sairgao" -> "siargao") as distance 1.
 */
export function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (a === b) return 0;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1, // deletion
        dp[i][j - 1] + 1, // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1); // transposition
      }
    }
  }
  return dp[m][n];
}

export function getTypoThreshold(length: number): number {
  if (length <= 3) return 0;
  if (length <= 5) return 1;
  if (length <= 8) return 2;
  return 3;
}

export function isFuzzyTokenMatch(queryToken: string, candidateToken: string): {
  matched: boolean;
  distance: number;
} {
  if (!queryToken || !candidateToken) return { matched: false, distance: 99 };
  if (candidateToken === queryToken || candidateToken.includes(queryToken)) {
    return { matched: true, distance: 0 };
  }
  // Handle simple singular/plural (e.g. "island" vs "islands")
  const singular =
    queryToken.length > 3 && queryToken.endsWith("s")
      ? queryToken.slice(0, -1)
      : queryToken;
  if (candidateToken.includes(singular)) {
    return { matched: true, distance: 0 };
  }

  const maxAllowed = getTypoThreshold(Math.max(queryToken.length, candidateToken.length));
  if (maxAllowed === 0) return { matched: false, distance: 99 };
  if (Math.abs(queryToken.length - candidateToken.length) > maxAllowed) {
    return { matched: false, distance: 99 };
  }

  const distance = damerauLevenshtein(queryToken, candidateToken);
  if (distance <= maxAllowed) {
    return { matched: true, distance };
  }

  // Also check prefix transposition/typo when user is mid-typing (>= 4 chars)
  if (queryToken.length >= 4 && candidateToken.length > queryToken.length) {
    const prefix = candidateToken.slice(0, queryToken.length);
    const prefixDist = damerauLevenshtein(queryToken, prefix);
    if (prefixDist <= getTypoThreshold(queryToken.length)) {
      return { matched: true, distance: prefixDist + 0.5 };
    }
  }

  return { matched: false, distance: 99 };
}

export function matchesFieldsFuzzy(query: string, fields: (string | undefined)[]): {
  matched: boolean;
  exact: boolean;
  bestDistance: number;
} {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) return { matched: true, exact: true, bestDistance: 0 };

  const compactQuery = normalizeCompact(query);
  const fullHaystack = normalizeSearchText(fields.filter(Boolean).join(" "));
  const compactHaystack = fullHaystack.replace(/\s+/g, "");

  // Exact multi-word or compact match (e.g. "elnido" -> "el nido")
  const queryTerms = normQuery.split(" ").filter(Boolean);
  const allExact = queryTerms.every((term) => {
    const singular = term.length > 3 && term.endsWith("s") ? term.slice(0, -1) : term;
    return fullHaystack.includes(term) || fullHaystack.includes(singular);
  });
  if (allExact || (compactQuery.length >= 4 && compactHaystack.includes(compactQuery))) {
    return { matched: true, exact: true, bestDistance: 0 };
  }

  // Fuzzy token-by-token check
  const candidateTokens = Array.from(
    new Set(fullHaystack.split(" ").filter((t) => t.length >= 3))
  );
  // Also include compact forms of individual fields so "puertoprincesa" matches "Puerto Princesa"
  const compactFieldTokens = fields
    .filter((f): f is string => Boolean(f))
    .map((f) => normalizeCompact(f))
    .filter((t) => t.length >= 4 && t.length <= 24);
  const allTokens = Array.from(new Set([...candidateTokens, ...compactFieldTokens]));

  let worstDistance = 0;
  for (const qTerm of queryTerms) {
    if (qTerm.length < 3) {
      if (!fullHaystack.includes(qTerm)) {
        return { matched: false, exact: false, bestDistance: 99 };
      }
      continue;
    }
    let bestTokenDist = 99;
    for (const cToken of allTokens) {
      const res = isFuzzyTokenMatch(qTerm, cToken);
      if (res.matched && res.distance < bestTokenDist) {
        bestTokenDist = res.distance;
        if (bestTokenDist === 0) break;
      }
    }
    if (bestTokenDist === 99) {
      return { matched: false, exact: false, bestDistance: 99 };
    }
    worstDistance = Math.max(worstDistance, bestTokenDist);
  }

  return { matched: true, exact: false, bestDistance: worstDistance };
}

export interface DestinationTypoSuggestion<T> {
  destination: T;
  distance: number;
  label: string;
}

export function findDestinationTypoSuggestions<
  T extends {
    id: string;
    title: string;
    subtitle?: string;
    region?: string;
    tag?: string;
    vibe?: string;
  }
>(query: string, destinations: T[], maxResults = 3): DestinationTypoSuggestion<T>[] {
  const normQuery = normalizeSearchText(query);
  const compactQuery = normalizeCompact(query);
  if (compactQuery.length < 3) return [];

  const scored: DestinationTypoSuggestion<T>[] = [];

  for (const dest of destinations) {
    const cleanTitle = normalizeSearchText(dest.title);
    const compactTitle = normalizeCompact(dest.title);
    const cleanId = normalizeSearchText(dest.id.replace(/-/g, " "));
    const primaryTitlePart = normalizeSearchText(dest.title.split(/[&,]/)[0] || dest.title);
    const compactPrimary = primaryTitlePart.replace(/\s+/g, "");

    const comparisons = [
      { target: compactTitle, label: dest.title },
      { target: compactPrimary, label: dest.title },
      { target: normalizeCompact(cleanId), label: dest.title },
      ...(dest.subtitle ? [{ target: normalizeCompact(dest.subtitle), label: dest.title }] : []),
    ];

    let bestDist = 99;
    for (const c of comparisons) {
      if (!c.target) continue;
      if (c.target === compactQuery || c.target.includes(compactQuery)) {
        bestDist = 0;
        break;
      }
      const threshold = getTypoThreshold(Math.max(compactQuery.length, c.target.length));
      if (threshold > 0 && Math.abs(compactQuery.length - c.target.length) <= threshold) {
        const d = damerauLevenshtein(compactQuery, c.target);
        if (d <= threshold && d < bestDist) {
          bestDist = d;
        }
      }
    }

    // Fallback: check individual words in title/region/subtitle/vibe
    if (bestDist === 99) {
      const fuzzyRes = matchesFieldsFuzzy(normQuery, [
        dest.title,
        dest.id.replace(/-/g, " "),
        dest.subtitle,
        dest.region,
      ]);
      if (fuzzyRes.matched && fuzzyRes.bestDistance <= 3) {
        bestDist = fuzzyRes.bestDistance + 0.25;
      }
    }

    if (bestDist <= 3.25) {
      scored.push({
        destination: dest,
        distance: bestDist,
        label: dest.title,
      });
    }
  }

  return scored
    .sort((a, b) => a.distance - b.distance)
    .slice(0, maxResults);
}

/**
 * Checks whether a corrected title from the draft API represents a spelling fix
 * of the user's raw input (rather than a completely identical string).
 */
export function isSpellingCorrection(rawQuery: string, correctedTitle: string): boolean {
  const a = normalizeSearchText(rawQuery);
  const b = normalizeSearchText(correctedTitle);
  if (!a || !b || a === b) return false;
  const dist = damerauLevenshtein(a, b);
  return dist >= 1 && dist <= 4;
}

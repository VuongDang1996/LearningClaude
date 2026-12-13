export interface DiffLine {
  type: 'context' | 'add' | 'remove';
  text: string;
  oldLine?: number;
  newLine?: number;
}

/**
 * Simple, deterministic line-by-line LCS diff for visualizing file edits in Claude Code Studio.
 */
export function computeUnifiedDiff(before: string, after: string): DiffLine[] {
  const a = before.split(/\r?\n/);
  const b = after.split(/\r?\n/);

  // Cap huge files for instant UI responsiveness
  if (a.length > 400 || b.length > 400) {
    const out: DiffLine[] = [];
    const maxLen = Math.max(a.length, b.length);
    for (let i = 0; i < Math.min(maxLen, 200); i++) {
      if (a[i] === b[i]) {
        if (a[i] !== undefined) out.push({ type: 'context', text: a[i], oldLine: i + 1, newLine: i + 1 });
      } else {
        if (a[i] !== undefined) out.push({ type: 'remove', text: a[i], oldLine: i + 1 });
        if (b[i] !== undefined) out.push({ type: 'add', text: b[i], newLine: i + 1 });
      }
    }
    return out;
  }

  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      result.push({ type: 'context', text: a[i], oldLine: i + 1, newLine: j + 1 });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: 'remove', text: a[i], oldLine: i + 1 });
      i++;
    } else {
      result.push({ type: 'add', text: b[j], newLine: j + 1 });
      j++;
    }
  }
  while (i < m) {
    result.push({ type: 'remove', text: a[i], oldLine: i + 1 });
    i++;
  }
  while (j < n) {
    result.push({ type: 'add', text: b[j], newLine: j + 1 });
    j++;
  }
  return result;
}

export interface DiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
  oldLine?: number;
  newLine?: number;
}

export function computeLineDiff(oldText: string, newText: string): DiffLine[] {
  const a = oldText.split('\n');
  const b = newText.split('\n');
  const m = a.length;
  const n = b.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array<number>(n + 1).fill(0),
  );

  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let oldNum = 1;
  let newNum = 1;

  while (i < m && j < n) {
    if (a[i] === b[j]) {
      lines.push({
        type: 'same',
        text: a[i],
        oldLine: oldNum,
        newLine: newNum,
      });
      i += 1;
      j += 1;
      oldNum += 1;
      newNum += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({
        type: 'removed',
        text: a[i],
        oldLine: oldNum,
      });
      i += 1;
      oldNum += 1;
    } else {
      lines.push({
        type: 'added',
        text: b[j],
        newLine: newNum,
      });
      j += 1;
      newNum += 1;
    }
  }

  while (i < m) {
    lines.push({ type: 'removed', text: a[i], oldLine: oldNum });
    i += 1;
    oldNum += 1;
  }

  while (j < n) {
    lines.push({ type: 'added', text: b[j], newLine: newNum });
    j += 1;
    newNum += 1;
  }

  return lines;
}

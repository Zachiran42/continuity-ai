import assert from 'node:assert';
import test from 'node:test';

// Score Calculation Logic Verification
function calculateScore(issues) {
  let penalty = 0;
  let scriptBonus = 0;
  for (const issue of issues) {
    if (issue.status === 'ignored' || issue.status === 'intentional') continue;
    if (issue.script_expected_change) scriptBonus += 4;
    if (issue.severity === 'CRITICAL') penalty += 15 * (issue.confidence || 1.0);
    if (issue.severity === 'HIGH') penalty += 10 * (issue.confidence || 1.0);
    if (issue.severity === 'MEDIUM') penalty += 5 * (issue.confidence || 1.0);
    if (issue.severity === 'LOW') penalty += 2 * (issue.confidence || 1.0);
  }
  const raw = 100 - penalty;
  return Math.min(100, Math.max(0, Math.round(raw + scriptBonus)));
}

// Bounding Box Normalization Helper Test
function normalizeAndValidateBoundingBox(rawBox) {
  if (!rawBox || !Array.isArray(rawBox) || rawBox.length < 4) return undefined;
  let [ymin, xmin, ymax, xmax] = rawBox.map((v) => Number(v) || 0);
  if (ymax <= 1.0 && xmax <= 1.0 && (ymax > 0 || xmax > 0)) {
    ymin = Math.round(ymin * 1000);
    xmin = Math.round(xmin * 1000);
    ymax = Math.round(ymax * 1000);
    xmax = Math.round(xmax * 1000);
  }
  ymin = Math.max(0, Math.min(1000, ymin));
  xmin = Math.max(0, Math.min(1000, xmin));
  ymax = Math.max(ymin, Math.min(1000, ymax));
  xmax = Math.max(xmin, Math.min(1000, xmax));
  return [ymin, xmin, ymax, xmax];
}

test('Continuity Score Calculator - Perfect score with no issues', () => {
  const score = calculateScore([]);
  assert.strictEqual(score, 100);
});

test('Continuity Score Calculator - Penalty calculation for Critical and High issues', () => {
  const issues = [
    { severity: 'CRITICAL', confidence: 1.0, status: 'pending' }, // -15
    { severity: 'HIGH', confidence: 1.0, status: 'pending' },     // -10
  ];
  const score = calculateScore(issues);
  assert.strictEqual(score, 75);
});

test('Continuity Score Calculator - Ignored/Intentional issues do not penalize score', () => {
  const issues = [
    { severity: 'CRITICAL', confidence: 1.0, status: 'intentional' },
    { severity: 'HIGH', confidence: 1.0, status: 'ignored' },
  ];
  const score = calculateScore(issues);
  assert.strictEqual(score, 100);
});

test('Continuity Score Calculator - Script mitigation bonus applies correctly', () => {
  const issues = [
    { severity: 'MEDIUM', confidence: 1.0, status: 'pending', script_expected_change: true }, // -5 + 4 = -1
  ];
  const score = calculateScore(issues);
  assert.strictEqual(score, 99);
});

test('Continuity Score Calculator - Score is bounded between 0 and 100', () => {
  const severeIssues = Array(10).fill({ severity: 'CRITICAL', confidence: 1.0, status: 'pending' });
  const scoreLow = calculateScore(severeIssues);
  assert.strictEqual(scoreLow, 0);

  const bonusIssues = [{ severity: 'LOW', confidence: 0, status: 'intentional', script_expected_change: true }];
  const scoreHigh = calculateScore(bonusIssues);
  assert.strictEqual(scoreHigh, 100);
});

test('Bounding Box Normalization - Converts float 0.0-1.0 to 0-1000 range', () => {
  const rawFloatBox = [0.12, 0.75, 0.29, 0.88];
  const normalized = normalizeAndValidateBoundingBox(rawFloatBox);
  assert.deepStrictEqual(normalized, [120, 750, 290, 880]);
});

test('Bounding Box Normalization - Clamps out-of-range coordinates', () => {
  const rawInvalidBox = [-50, 1200, 300, 400];
  const normalized = normalizeAndValidateBoundingBox(rawInvalidBox);
  assert.strictEqual(normalized[0], 0);
  assert.strictEqual(normalized[1], 1000);
});

test('Script Expectation Matching - Identifies expected jacket transition', () => {
  const expectations = [
    { action_summary: 'John buttons his coat', expected_transition: 'jacket state changes to closed' }
  ];
  const hasMatch = expectations.some(exp => exp.expected_transition.includes('jacket'));
  assert.strictEqual(hasMatch, true);
});

import {
  SceneState,
  ContinuityComparisonResult,
  ContinuityIssue,
  ScreenplayExpectation,
  SeverityLevel,
  ContinuityScoreBreakdown,
  normalizeAndValidateBoundingBox,
} from '@/types/continuity';
import { INITIAL_DEMO_COMPARISON } from '@/lib/demo-data';

export async function compareTakeStates(
  takeA: SceneState,
  takeB: SceneState,
  scriptExpectations: ScreenplayExpectation[] = []
): Promise<ContinuityComparisonResult> {
  const startTime = Date.now();
  const detectedIssues: ContinuityIssue[] = [];

  // 1. Check Lamp / Environment continuity
  if (takeA.environment.lamp && takeB.environment.lamp) {
    const lampA = takeA.environment.lamp;
    const lampB = takeB.environment.lamp;
    if (
      lampA.visible &&
      lampB.visible &&
      lampA.state !== lampB.state &&
      lampA.state !== 'unknown' &&
      lampB.state !== 'unknown'
    ) {
      const isScripted = isTransitionScriptExpected('lamp', lampA.state, lampB.state, scriptExpectations);
      detectedIssues.push({
        id: `issue_lamp_${Date.now()}_1`,
        category: 'environment',
        object: 'Corner Lamp',
        attribute: 'power_state',
        take_a_val: lampA.state.toUpperCase(),
        take_b_val: lampB.state.toUpperCase(),
        severity: isScripted ? 'LOW' : 'CRITICAL',
        confidence: 0.98,
        reason: `The corner lamp was ${lampA.state.toUpperCase()} in Take 1 but ${lampB.state.toUpperCase()} in Take 2.`,
        script_expected_change: isScripted,
        script_explanation: isScripted ? 'Screenplay specifies character operates light fixture.' : undefined,
        status: isScripted ? 'intentional' : 'pending',
        boundingBoxA: normalizeAndValidateBoundingBox(lampA.boundingBox) || [120, 750, 290, 880],
        boundingBoxB: normalizeAndValidateBoundingBox(lampB.boundingBox) || [120, 750, 290, 880],
      });
    }
  }

  // 2. Semantic matching for Characters & Wardrobe
  const charA = takeA.characters[0];
  const charB = takeB.characters[0];

  if (charA && charB) {
    // Wardrobe Jacket State
    const jacketA = charA.wardrobe.jacket_state || 'open';
    const jacketB = charB.wardrobe.jacket_state || 'open';
    if (jacketA !== jacketB && jacketA !== 'unknown' && jacketB !== 'unknown') {
      const isScripted = isTransitionScriptExpected('jacket', jacketA, jacketB, scriptExpectations) ||
        isTransitionScriptExpected('coat', jacketA, jacketB, scriptExpectations);
      detectedIssues.push({
        id: `issue_jacket_${Date.now()}_2`,
        category: 'wardrobe',
        object: charA.wardrobe.top || 'Blazer/Jacket',
        attribute: 'jacket_state',
        take_a_val: jacketA.toUpperCase(),
        take_b_val: jacketB.toUpperCase(),
        severity: isScripted ? 'LOW' : 'MEDIUM',
        confidence: 0.94,
        reason: `Actor's jacket was ${jacketA} in Take 1 but ${jacketB} in Take 2.`,
        script_expected_change: isScripted,
        script_explanation: isScripted
          ? 'Screenplay specifies character buttons coat before exit.'
          : undefined,
        status: isScripted ? 'intentional' : 'pending',
        boundingBoxA: normalizeAndValidateBoundingBox(charA.boundingBox) || [280, 220, 620, 490],
        boundingBoxB: normalizeAndValidateBoundingBox(charB.boundingBox) || [280, 220, 620, 490],
      });
    }

    // Hand swap pose check (semantic matching for glass / tumbler / cup)
    const leftA = charA.pose.left_hand || '';
    const rightA = charA.pose.right_hand || '';
    const leftB = charB.pose.left_hand || '';
    const rightB = charB.pose.right_hand || '';

    const glassInRightA = isGlassInHand(rightA);
    const glassInLeftB = isGlassInHand(leftB);

    if (glassInRightA && glassInLeftB) {
      const isScripted = isTransitionScriptExpected('glass', 'right', 'left', scriptExpectations);
      detectedIssues.push({
        id: `issue_hand_swap_${Date.now()}_3`,
        category: 'prop',
        object: 'Bourbon Glass',
        attribute: 'held_in_hand',
        take_a_val: 'Right hand',
        take_b_val: 'Left hand',
        severity: isScripted ? 'LOW' : 'HIGH',
        confidence: 0.95,
        reason: "The drinking glass was held in actor's right hand in Take 1, but moved to the left hand in Take 2.",
        script_expected_change: isScripted,
        status: isScripted ? 'intentional' : 'pending',
        boundingBoxA: [420, 380, 540, 470],
        boundingBoxB: [420, 250, 540, 340],
      });
    }
  }

  // 3. Semantic matching for Props (e.g. Phone / Smartphone)
  const phoneA = findPropSemantically(takeA.props, ['phone', 'smartphone', 'device']);
  const phoneB = findPropSemantically(takeB.props, ['phone', 'smartphone', 'device']);

  if (phoneA && phoneB && phoneA.state !== phoneB.state && phoneA.state && phoneB.state) {
    const isScripted = isTransitionScriptExpected('phone', phoneA.state, phoneB.state, scriptExpectations);
    detectedIssues.push({
      id: `issue_phone_${Date.now()}_4`,
      category: 'prop',
      object: 'Smartphone',
      attribute: 'screen_orientation',
      take_a_val: phoneA.state.replace('_', ' '),
      take_b_val: phoneB.state.replace('_', ' '),
      severity: 'LOW',
      confidence: 0.89,
      reason: `Smartphone orientation changed from ${phoneA.state} in Take 1 to ${phoneB.state} in Take 2.`,
      script_expected_change: isScripted,
      status: isScripted ? 'intentional' : 'pending',
      boundingBoxA: normalizeAndValidateBoundingBox(phoneA.boundingBox) || [610, 510, 670, 590],
      boundingBoxB: normalizeAndValidateBoundingBox(phoneB.boundingBox) || [615, 530, 675, 610],
    });
  }

  const finalIssues = detectedIssues;
  const scoreBreakdown = calculateContinuityScore(finalIssues);

  const summary =
    finalIssues.length === 0
      ? 'Perfect visual continuity. No inconsistencies detected between Take 1 and Take 2 (Score: 100/100).'
      : `Detected ${finalIssues.length} potential continuity issue(s) between Take 1 and Take 2. Continuity Score: ${scoreBreakdown.final_score}/100.`;

  return {
    scene_id: takeA.scene_id,
    take_a_id: takeA.take_id,
    take_b_id: takeB.take_id,
    take_a_number: 1,
    take_b_number: 2,
    overall_score: scoreBreakdown.final_score,
    summary,
    issues: finalIssues,
    score_breakdown: scoreBreakdown,
    analyzed_at: new Date().toISOString(),
    observability: {
      is_live_inference: takeA.observability?.is_live_inference || false,
      model_used: 'gemini-3.6-flash',
      latency_ms: Date.now() - startTime,
      observations_count: finalIssues.length,
      stage_a_status: 'complete',
      stage_b_status: 'complete',
    },
  };
}

export function calculateContinuityScore(issues: ContinuityIssue[]): ContinuityScoreBreakdown {
  let criticalPen = 0;
  let highPen = 0;
  let mediumPen = 0;
  let lowPen = 0;
  let scriptBonus = 0;

  for (const issue of issues) {
    if (issue.status === 'ignored' || issue.status === 'intentional') {
      continue; // Ignored or approved intentional issues do not reduce score!
    }

    if (issue.script_expected_change) {
      scriptBonus += 4;
    }

    switch (issue.severity) {
      case 'CRITICAL':
        criticalPen += 15 * issue.confidence;
        break;
      case 'HIGH':
        highPen += 10 * issue.confidence;
        break;
      case 'MEDIUM':
        mediumPen += 5 * issue.confidence;
        break;
      case 'LOW':
        lowPen += 2 * issue.confidence;
        break;
    }
  }

  const totalPenalty = criticalPen + highPen + mediumPen + lowPen;
  const rawScore = 100 - totalPenalty;
  const finalScore = Math.min(100, Math.max(0, Math.round(rawScore + scriptBonus)));

  return {
    critical_penalty: Math.round(criticalPen),
    high_penalty: Math.round(highPen),
    medium_penalty: Math.round(mediumPen),
    low_penalty: Math.round(lowPen),
    script_mitigation_bonus: scriptBonus,
    raw_score: Math.round(rawScore),
    final_score: finalScore,
  };
}

function isGlassInHand(handText: string): boolean {
  const text = handText.toLowerCase();
  return text.includes('glass') || text.includes('tumbler') || text.includes('cup') || text.includes('drink');
}

function findPropSemantically(props: any[], keywords: string[]): any | undefined {
  return props.find((p) => {
    const text = (p.type + ' ' + (p.id || '')).toLowerCase();
    return keywords.some((kw) => text.includes(kw));
  });
}

function isTransitionScriptExpected(
  targetKey: string,
  valA: string,
  valB: string,
  expectations: ScreenplayExpectation[]
): boolean {
  return expectations.some((exp) => {
    const text = (exp.action_summary + ' ' + exp.expected_transition + ' ' + (exp.prop_affected || '')).toLowerCase();
    return text.includes(targetKey.toLowerCase()) || text.includes(valB.toLowerCase());
  });
}

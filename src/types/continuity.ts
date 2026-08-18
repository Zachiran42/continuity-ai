export type BoundingBox = [number, number, number, number]; // [ymin, xmin, ymax, xmax] normalized 0 to 1000

// Bounding Box Normalization & Validation Helper
export function normalizeAndValidateBoundingBox(rawBox?: any): BoundingBox | undefined {
  if (!rawBox || !Array.isArray(rawBox) || rawBox.length < 4) {
    return undefined;
  }
  let [ymin, xmin, ymax, xmax] = rawBox.map((v) => Number(v) || 0);

  // If bounds are 0.0-1.0 floats, scale to 0-1000
  if (ymax <= 1.0 && xmax <= 1.0 && (ymax > 0 || xmax > 0)) {
    ymin = Math.round(ymin * 1000);
    xmin = Math.round(xmin * 1000);
    ymax = Math.round(ymax * 1000);
    xmax = Math.round(xmax * 1000);
  }

  // Ensure 0 <= ymin <= ymax <= 1000
  ymin = Math.max(0, Math.min(1000, ymin));
  xmin = Math.max(0, Math.min(1000, xmin));
  ymax = Math.max(ymin, Math.min(1000, ymax));
  xmax = Math.max(xmin, Math.min(1000, xmax));

  return [ymin, xmin, ymax, xmax];
}

export interface WardrobeState {
  top?: string;
  jacket_state?: 'open' | 'closed' | 'draped' | 'none' | 'unknown';
  sleeves?: 'rolled_up' | 'down' | 'short' | 'unknown';
  accessories?: string[];
  glasses?: boolean;
  hat?: string | null;
  watch?: string | null;
}

export interface PoseState {
  standing?: boolean;
  left_hand?: string;
  right_hand?: string;
  head_orientation?: string;
}

export interface CharacterObservation {
  id: string;
  name_or_label: string;
  position_in_frame: string;
  wardrobe: WardrobeState;
  pose: PoseState;
  boundingBox?: BoundingBox;
  confidence: number;
}

export interface PropObservation {
  id: string;
  type: string;
  position: string;
  state?: string;
  estimated_fill_level?: number;
  held_by?: string;
  boundingBox?: BoundingBox;
  confidence: number;
}

export interface LampState {
  visible: boolean;
  state: 'on' | 'off' | 'unknown';
  position?: string;
  boundingBox?: BoundingBox;
}

export interface EnvironmentObservation {
  lighting_description?: string;
  doors?: string;
  windows?: string;
  lamp?: LampState;
  furniture_placements?: string[];
  key_objects?: { name: string; state: string; position: string; boundingBox?: BoundingBox; confidence: number }[];
}

export interface AIObservabilityMeta {
  is_live_inference: boolean;
  model_used: string;
  latency_ms: number;
  tokens_processed?: number;
  observations_count: number;
  stage_a_status: 'complete' | 'fallback' | 'failed';
  stage_b_status: 'complete' | 'fallback' | 'failed';
  media_hash?: string;
}

export interface SceneState {
  scene_id: string;
  take_id: string;
  characters: CharacterObservation[];
  props: PropObservation[];
  environment: EnvironmentObservation;
  overall_confidence: number;
  raw_summary?: string;
  analyzed_at: string;
  observability?: AIObservabilityMeta;
}

export type SeverityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type IssueCategory = 'character' | 'wardrobe' | 'prop' | 'environment' | 'temporal';
export type IssueStatus = 'pending' | 'confirmed' | 'intentional' | 'ignored' | 'unsure';

export interface ContinuityIssue {
  id: string;
  category: IssueCategory;
  object: string;
  attribute: string;
  take_a_val: string;
  take_b_val: string;
  severity: SeverityLevel;
  confidence: number;
  reason: string;
  script_expected_change: boolean;
  script_explanation?: string;
  user_note?: string; // Custom script supervisor annotation
  status: IssueStatus;
  boundingBoxA?: BoundingBox;
  boundingBoxB?: BoundingBox;
}

export interface ScreenplayExpectation {
  id: string;
  scene_id: string;
  character?: string;
  action_summary: string;
  prop_affected?: string;
  expected_transition: string;
}

export interface ContinuityScoreBreakdown {
  critical_penalty: number;
  high_penalty: number;
  medium_penalty: number;
  low_penalty: number;
  script_mitigation_bonus: number;
  raw_score: number;
  final_score: number;
}

export interface ContinuityComparisonResult {
  scene_id: string;
  take_a_id: string;
  take_b_id: string;
  take_a_number: number;
  take_b_number: number;
  overall_score: number;
  summary: string;
  issues: ContinuityIssue[];
  score_breakdown: ContinuityScoreBreakdown;
  analyzed_at: string;
  observability?: AIObservabilityMeta;
}

export interface Take {
  id: string;
  scene_id: string;
  take_number: number;
  title: string;
  media_url: string;
  media_type: 'image' | 'video';
  thumbnail_url?: string;
  duration_sec?: number;
  created_at: string;
  state?: SceneState;
}

export interface Scene {
  id: string;
  project_id: string;
  scene_number: string;
  title: string;
  screenplay_text?: string;
  expected_props?: string[];
  costume_notes?: string;
  continuity_notes?: string;
  expected_transitions?: ScreenplayExpectation[];
  takes: Take[];
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  director?: string;
  script_supervisor?: string;
  created_at: string;
  scenes: Scene[];
}

export interface ProductionInsightMetrics {
  continuity_health_pct: number;
  total_scenes: number;
  total_takes: number;
  total_issues_detected: number;
  confirmed_issues_count: number;
  most_problematic_category: string;
  most_problematic_scene: string;
  problematic_props: { prop_name: string; incident_count: number }[];
  issues_by_severity: { severity: SeverityLevel; count: number }[];
  category_breakdown: { category: string; count: number }[];
  storage_mode: 'ClickHouse Connected' | 'ClickHouse Local Stream';
}

// Native Zero-Dependency Schema Validator for Gemini Output
export function validateGeminiSceneState(data: any): SceneState {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid Gemini output: expected object');
  }

  const rawChars = Array.isArray(data.characters) ? data.characters : [];
  const rawProps = Array.isArray(data.props) ? data.props : [];
  const rawEnv = data.environment || {};

  return {
    scene_id: String(data.scene_id || 'scene_12'),
    take_id: String(data.take_id || 'take_1'),
    overall_confidence: typeof data.overall_confidence === 'number' ? Math.min(1, Math.max(0, data.overall_confidence)) : 0.9,
    raw_summary: data.raw_summary ? String(data.raw_summary) : 'Extracted visual state',
    analyzed_at: new Date().toISOString(),
    characters: rawChars.map((c: any) => ({
      id: String(c.id || 'char_1'),
      name_or_label: String(c.name_or_label || 'Character'),
      position_in_frame: String(c.position_in_frame || 'Center'),
      confidence: typeof c.confidence === 'number' ? c.confidence : 0.9,
      wardrobe: {
        top: c.wardrobe?.top ? String(c.wardrobe.top) : undefined,
        jacket_state: ['open', 'closed', 'draped', 'none', 'unknown'].includes(c.wardrobe?.jacket_state)
          ? c.wardrobe.jacket_state
          : 'open',
        sleeves: ['rolled_up', 'down', 'short', 'unknown'].includes(c.wardrobe?.sleeves)
          ? c.wardrobe.sleeves
          : 'down',
        glasses: Boolean(c.wardrobe?.glasses),
        watch: c.wardrobe?.watch ? String(c.wardrobe.watch) : null,
      },
      pose: {
        standing: Boolean(c.pose?.standing ?? true),
        left_hand: String(c.pose?.left_hand || 'empty'),
        right_hand: String(c.pose?.right_hand || 'empty'),
        head_orientation: c.pose?.head_orientation ? String(c.pose.head_orientation) : undefined,
      },
      boundingBox: normalizeAndValidateBoundingBox(c.boundingBox),
    })),
    props: rawProps.map((p: any) => ({
      id: String(p.id || 'prop_1'),
      type: String(p.type || 'prop'),
      position: String(p.position || 'table'),
      held_by: p.held_by ? String(p.held_by) : undefined,
      estimated_fill_level: typeof p.estimated_fill_level === 'number' ? p.estimated_fill_level : undefined,
      state: p.state ? String(p.state) : undefined,
      confidence: typeof p.confidence === 'number' ? p.confidence : 0.9,
      boundingBox: normalizeAndValidateBoundingBox(p.boundingBox),
    })),
    environment: {
      lighting_description: rawEnv.lighting_description ? String(rawEnv.lighting_description) : undefined,
      lamp: rawEnv.lamp
        ? {
            visible: Boolean(rawEnv.lamp.visible),
            state: ['on', 'off', 'unknown'].includes(rawEnv.lamp.state) ? rawEnv.lamp.state : 'unknown',
            position: rawEnv.lamp.position ? String(rawEnv.lamp.position) : undefined,
            boundingBox: normalizeAndValidateBoundingBox(rawEnv.lamp.boundingBox),
          }
        : undefined,
      furniture_placements: Array.isArray(rawEnv.furniture_placements) ? rawEnv.furniture_placements.map(String) : [],
    },
  };
}

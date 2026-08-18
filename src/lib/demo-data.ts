import { Project, Scene, Take, SceneState, ContinuityComparisonResult, ScreenplayExpectation } from '@/types/continuity';

export const DEMO_PROJECT_ID = 'proj_last_take';
export const DEMO_SCENE_ID = 'scene_12_kitchen';

export const MOCK_SCREENPLAY_TEXT = `
SCENE 12. INT. KITCHEN - NIGHT

The low amber lamp glows on the corner counter.

JOHN (40s, wearing his sharp charcoal blazer) stands near the dining table. He holds a heavy tumbler glass with two fingers.

John takes a slow sip of his bourbon. The golden liquid drops to nearly empty.

JOHN
(tightly)
You weren't supposed to come back here tonight.

MARCIA (O.S.)
I left my phone on the table.

John glares at the smartphone resting screen-down beside his elbow. He downs the last drop, sets the glass firmly onto the left coaster, and buttons up his coat.
`.trim();

export const DEMO_SCREENPLAY_EXPECTATIONS: ScreenplayExpectation[] = [
  {
    id: 'exp_1',
    scene_id: DEMO_SCENE_ID,
    character: 'John',
    action_summary: 'John drinks bourbon during dialogue',
    prop_affected: 'bourbon glass',
    expected_transition: 'Glass fill level decreases from 40% to 0% (empty)',
  },
  {
    id: 'exp_2',
    scene_id: DEMO_SCENE_ID,
    character: 'John',
    action_summary: 'John buttons up his coat before exiting',
    prop_affected: 'charcoal jacket',
    expected_transition: 'Jacket state transitions from open to closed',
  },
];

// Pre-extracted state for Take 1
export const TAKE_1_STATE: SceneState = {
  scene_id: DEMO_SCENE_ID,
  take_id: 'take_1',
  overall_confidence: 0.96,
  analyzed_at: '2026-08-09T20:15:00Z',
  raw_summary: 'Actor John standing at table holding glass in right hand. Jacket open. Corner lamp IS ON. Phone on table face down.',
  characters: [
    {
      id: 'char_john',
      name_or_label: 'John (Adult Male)',
      position_in_frame: 'Center left',
      confidence: 0.98,
      wardrobe: {
        top: 'Charcoal blazer',
        jacket_state: 'open',
        sleeves: 'down',
        glasses: false,
        watch: 'Silver chronograph (left wrist)',
      },
      pose: {
        standing: true,
        left_hand: 'empty',
        right_hand: 'holding bourbon glass',
        head_orientation: 'facing right toward Marcia',
      },
      boundingBox: [180, 200, 850, 520],
    },
  ],
  props: [
    {
      id: 'prop_glass_1',
      type: 'bourbon glass',
      position: 'Right hand of John',
      held_by: 'char_john',
      estimated_fill_level: 0.4,
      state: '40% full',
      confidence: 0.95,
      boundingBox: [420, 380, 540, 470],
    },
    {
      id: 'prop_phone_1',
      type: 'smartphone',
      position: 'Table near John elbow',
      state: 'face_down',
      confidence: 0.91,
      boundingBox: [610, 510, 670, 590],
    },
  ],
  environment: {
    lighting_description: 'Low warm ambient spotlight',
    lamp: {
      visible: true,
      state: 'on',
      position: 'Corner background shelf',
      boundingBox: [120, 750, 290, 880],
    },
    furniture_placements: ['Dining chair pushed under table'],
  },
};

// Pre-extracted state for Take 2 (Contains continuity errors)
export const TAKE_2_STATE: SceneState = {
  scene_id: DEMO_SCENE_ID,
  take_id: 'take_2',
  overall_confidence: 0.94,
  analyzed_at: '2026-08-09T20:25:00Z',
  raw_summary: 'Actor John standing at table holding glass in left hand. Jacket IS CLOSED. Corner lamp IS OFF. Phone face up.',
  characters: [
    {
      id: 'char_john',
      name_or_label: 'John (Adult Male)',
      position_in_frame: 'Center left',
      confidence: 0.97,
      wardrobe: {
        top: 'Charcoal blazer',
        jacket_state: 'closed',
        sleeves: 'down',
        glasses: false,
        watch: 'Silver chronograph (left wrist)',
      },
      pose: {
        standing: true,
        left_hand: 'holding bourbon glass',
        right_hand: 'resting on hip',
        head_orientation: 'facing right toward Marcia',
      },
      boundingBox: [180, 200, 850, 520],
    },
  ],
  props: [
    {
      id: 'prop_glass_1',
      type: 'bourbon glass',
      position: 'Left hand of John',
      held_by: 'char_john',
      estimated_fill_level: 0.4,
      state: '40% full',
      confidence: 0.94,
      boundingBox: [420, 250, 540, 340],
    },
    {
      id: 'prop_phone_1',
      type: 'smartphone',
      position: 'Table near John elbow',
      state: 'face_up',
      confidence: 0.89,
      boundingBox: [615, 530, 675, 610],
    },
  ],
  environment: {
    lighting_description: 'Darker ambient spotlight',
    lamp: {
      visible: true,
      state: 'off',
      position: 'Corner background shelf',
      boundingBox: [120, 750, 290, 880],
    },
    furniture_placements: ['Dining chair pushed under table'],
  },
};

// Preloaded comparison output between Take 1 and Take 2
export const INITIAL_DEMO_COMPARISON: ContinuityComparisonResult = {
  scene_id: DEMO_SCENE_ID,
  take_a_id: 'take_1',
  take_b_id: 'take_2',
  take_a_number: 1,
  take_b_number: 2,
  overall_score: 72,
  summary: 'Detected 4 potential continuity inconsistencies between Take 1 and Take 2. 1 Critical environmental state change, 1 High hand swap, 1 Medium wardrobe state change, and 1 Low prop orientation change.',
  score_breakdown: {
    critical_penalty: 15,
    high_penalty: 10,
    medium_penalty: 5,
    low_penalty: 2,
    script_mitigation_bonus: 4,
    raw_score: 68,
    final_score: 72,
  },
  analyzed_at: '2026-08-09T20:26:00Z',
  issues: [
    {
      id: 'issue_lamp_state',
      category: 'environment',
      object: 'Corner Lamp',
      attribute: 'power_state',
      take_a_val: 'ON',
      take_b_val: 'OFF',
      severity: 'CRITICAL',
      confidence: 0.98,
      reason: 'The background corner lamp was illuminated in Take 1 but switched OFF completely in Take 2 without any scene lighting or character interaction to justify it.',
      script_expected_change: false,
      status: 'pending',
      boundingBoxA: [120, 750, 290, 880],
      boundingBoxB: [120, 750, 290, 880],
    },
    {
      id: 'issue_glass_hand',
      category: 'prop',
      object: 'Bourbon Glass',
      attribute: 'held_in_hand',
      take_a_val: 'Right hand',
      take_b_val: 'Left hand',
      severity: 'HIGH',
      confidence: 0.95,
      reason: 'The actor is holding the drinking glass in his right hand in Take 1, but holding it in his left hand in Take 2.',
      script_expected_change: false,
      status: 'pending',
      boundingBoxA: [420, 380, 540, 470],
      boundingBoxB: [420, 250, 540, 340],
    },
    {
      id: 'issue_jacket_state',
      category: 'wardrobe',
      object: 'Charcoal Blazer',
      attribute: 'jacket_state',
      take_a_val: 'Open',
      take_b_val: 'Closed',
      severity: 'MEDIUM',
      confidence: 0.93,
      reason: 'Blazer is open in Take 1 and buttoned closed in Take 2. Note: Screenplay notes state John buttons coat before exit, but at scene start it should match Take 1.',
      script_expected_change: true,
      script_explanation: 'Screenplay mentions John buttons coat before exiting, but change occurred mid-dialogue take.',
      status: 'pending',
      boundingBoxA: [280, 220, 620, 490],
      boundingBoxB: [280, 220, 620, 490],
    },
    {
      id: 'issue_phone_orientation',
      category: 'prop',
      object: 'Smartphone',
      attribute: 'screen_orientation',
      take_a_val: 'Face down',
      take_b_val: 'Face up',
      severity: 'LOW',
      confidence: 0.89,
      reason: 'Smartphone on the table flipped from screen face-down to face-up.',
      script_expected_change: false,
      status: 'pending',
      boundingBoxA: [610, 510, 670, 590],
      boundingBoxB: [615, 530, 675, 610],
    },
  ],
};

// Demo Project Object
export const DEMO_PROJECT: Project = {
  id: DEMO_PROJECT_ID,
  name: 'The Last Take — Feature Film',
  description: 'Neo-noir dramatic thriller feature film produced by Agentic Cinema Studios.',
  director: 'Sarah Vance',
  script_supervisor: 'Marcus Vance',
  created_at: '2026-08-01T10:00:00Z',
  scenes: [
    {
      id: DEMO_SCENE_ID,
      project_id: DEMO_PROJECT_ID,
      scene_number: '12',
      title: 'Kitchen Confrontation',
      screenplay_text: MOCK_SCREENPLAY_TEXT,
      expected_props: ['Bourbon Tumbler Glass', 'Smartphone', 'Table Lamp', 'Coaster'],
      costume_notes: 'John: Charcoal Blazer over black silk shirt. Marcia: Dark trench coat.',
      continuity_notes: 'Pay close attention to lighting state on background shelf lamp and hand glass swap!',
      expected_transitions: DEMO_SCREENPLAY_EXPECTATIONS,
      created_at: '2026-08-05T14:00:00Z',
      takes: [
        {
          id: 'take_1',
          scene_id: DEMO_SCENE_ID,
          take_number: 1,
          title: 'Take 1 (Master Shot - Preferred)',
          media_url: '/demo/take1.jpg',
          media_type: 'image',
          created_at: '2026-08-09T20:15:00Z',
          state: TAKE_1_STATE,
        },
        {
          id: 'take_2',
          scene_id: DEMO_SCENE_ID,
          take_number: 2,
          title: 'Take 2 (Close / Alternate)',
          media_url: '/demo/take2.jpg',
          media_type: 'image',
          created_at: '2026-08-09T20:25:00Z',
          state: TAKE_2_STATE,
        },
        {
          id: 'take_3',
          scene_id: DEMO_SCENE_ID,
          take_number: 3,
          title: 'Take 3 (Safety Take)',
          media_url: '/demo/take3.jpg',
          media_type: 'image',
          created_at: '2026-08-09T20:35:00Z',
        },
      ],
    },
  ],
};

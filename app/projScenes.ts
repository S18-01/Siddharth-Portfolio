import type { SceneDef } from './scene3d';

// New 3D designs for the project cards: each one shows how that project works, with every part named.
const OK = '#5ee69a', BAD = '#ff5d5d', WARN = '#fbbf24';
type V = [number, number, number];

export const kubeScene: SceneDef = {
  spin: 0.11, tilt: 0.42, zoom: 0.9, stars: 120,
  nodes: [
    { p: [0, 40, 0], r: 120, c: '#7cb6ff', kind: 'hex', label: 'hardened cluster' },
    { p: [-55, 0, 20], r: 20, c: '#93c5fd', kind: 'box', label: 'pod 1' },
    { p: [0, 0, -45], r: 20, c: '#93c5fd', kind: 'box', label: 'pod 2' },
    { p: [55, 0, 20], r: 20, c: '#93c5fd', kind: 'box', label: 'pod 3' },
    ...(['K8s', 'Docker', 'Terraform', 'IAM', 'deps'].map((l, i) => { const a = (i / 5) * Math.PI * 2; return { p: [Math.cos(a) * 230, -95, Math.sin(a) * 230] as V, r: 10, c: ['#fbbf24', '#fb923c', '#a78bfa', '#f472b6', '#34d399'][i], label: `${l} scan` }; })),
    { p: [0, -215, 0], r: 32, c: '#86efac', kind: 'panel', label: 'security dashboard' },
  ],
  edges: [[4, 9], [5, 9], [6, 9], [7, 9], [8, 9], [1, 2], [2, 3], [3, 1]],
  flows: [
    { path: [4, 1, 9], color: '#fbbf24', speed: 0.2, every: 1 },
    { path: [5, 2, 9], color: '#fb923c', speed: 0.2, every: 1, offset: 0.2 },
    { path: [6, 3, 9], color: '#a78bfa', speed: 0.2, every: 1, offset: 0.4 },
    { path: [7, 2, 9], color: '#f472b6', speed: 0.2, every: 1, offset: 0.6 },
    { path: [8, 1, 9], color: '#34d399', speed: 0.2, every: 1, offset: 0.8 },
  ],
};

export const redforgeScene: SceneDef = {
  spin: 0, sway: 0.5, tilt: 0.28, zoom: 0.84, stars: 110,
  nodes: [
    { p: [-240, 0, 0], r: 30, c: '#ff6b6b', kind: 'pyr', label: 'attacker (lab)' },
    { p: [-60, 0, 0], r: 32, c: '#fca5a5', kind: 'box', label: 'target web app' },
    ...(['SQLi', 'XSS', 'IDOR', 'SSTI', 'cmd injection'].map((l, i) => ({ p: [80, -130 + i * 65, (i % 2 ? 60 : -60)] as V, r: 10, c: '#ff8a5b', label: l }))),
    { p: [220, -40, 0], r: 30, c: '#fde68a', kind: 'panel', label: 'CVSS report' },
    { p: [220, 110, 0], r: 34, c: OK, kind: 'hex', label: 'fix verified' },
  ],
  edges: [[0, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [7, 8]],
  flows: [
    { path: [0, 1, 2, 7, 8], color: '#ff8a5b', speed: 0.18, every: 1 },
    { path: [0, 1, 4, 7, 8], color: '#ff8a5b', speed: 0.18, every: 1, offset: 0.33 },
    { path: [0, 1, 6, 7, 8], color: '#ff8a5b', speed: 0.18, every: 1, offset: 0.66 },
  ],
};

export const awsScene: SceneDef = {
  spin: 0, sway: 0.5, tilt: 0.28, zoom: 0.84, stars: 110,
  nodes: [
    { p: [-250, -40, 0], r: 26, c: '#fdba74', kind: 'box', label: 'EC2 logs' },
    { p: [-130, -40, 0], r: 26, c: '#ffb44d', kind: 'cyl', label: 'S3' },
    { p: [-10, -40, 0], r: 24, c: '#fcd34d', kind: 'box', label: 'SQS' },
    { p: [110, -40, 0], r: 16, c: '#fbbf24', label: 'Lambda' },
    { p: [230, -40, 0], r: 28, c: '#f59e0b', kind: 'cyl', label: 'DynamoDB' },
    { p: [110, 100, 0], r: 30, c: '#fde68a', kind: 'panel', label: 'threat findings' },
    { p: [-10, 110, 0], r: 46, c: '#fb923c', kind: 'ring', axis: 'z', label: 'CloudWatch' },
  ],
  edges: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]],
  flows: [
    { path: [0, 1, 2, 3, 4], color: '#ffd28a', speed: 0.16, every: 1 },
    { path: [0, 1, 2, 3, 5], color: BAD, speed: 0.16, every: 1, offset: 0.5 },
  ],
};

export const triageScene: SceneDef = {
  spin: 0, sway: 0.5, tilt: 0.28, zoom: 0.84, stars: 110,
  nodes: [
    { p: [-240, 0, 0], r: 32, c: '#2dd4bf', kind: 'cyl', label: '404K incidents' },
    { p: [-110, -20, 0], r: 28, c: '#5eead4', kind: 'panel', label: '85 features' },
    { p: [20, 0, 0], r: 36, c: '#99f6e4', kind: 'hex', label: 'ML model' },
    { p: [190, -120, 0], r: 14, c: BAD, label: 'true positive' },
    { p: [210, 0, 0], r: 14, c: WARN, label: 'benign' },
    { p: [190, 120, 0], r: 14, c: '#7cb6ff', label: 'false positive' },
  ],
  edges: [[0, 1], [1, 2], [2, 3], [2, 4], [2, 5]],
  flows: [
    { path: [0, 1, 2, 3], color: BAD, speed: 0.17, every: 1 },
    { path: [0, 1, 2, 4], color: WARN, speed: 0.17, every: 1, offset: 0.33 },
    { path: [0, 1, 2, 5], color: '#7cb6ff', speed: 0.17, every: 1, offset: 0.66 },
  ],
};

export const authScene: SceneDef = {
  spin: 0, sway: 0.5, tilt: 0.28, zoom: 0.84, stars: 110,
  nodes: [
    { p: [-240, 0, 0], r: 15, c: '#c7d2fe', label: 'user sign-in' },
    { p: [-110, 0, 0], r: 38, c: '#818cf8', kind: 'hex', label: 'Keycloak' },
    { p: [10, 0, 0], r: 24, c: '#a5b4fc', kind: 'panel', label: 'JWT + RBAC' },
    { p: [120, 0, 0], r: 40, c: '#6366f1', kind: 'ring', axis: 'x', label: 'risk engine' },
    { p: [240, -110, 0], r: 13, c: OK, label: 'allow' },
    { p: [255, 0, 0], r: 13, c: WARN, label: 'step-up MFA' },
    { p: [240, 110, 0], r: 13, c: BAD, label: 'deny' },
  ],
  edges: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [3, 6]],
  flows: [
    { path: [0, 1, 2, 3, 4], color: OK, speed: 0.16, every: 1 },
    { path: [0, 1, 2, 3, 5], color: WARN, speed: 0.16, every: 1, offset: 0.33 },
    { path: [0, 1, 2, 3, 6], color: BAD, speed: 0.16, every: 1, offset: 0.66 },
  ],
};

export const nexusScene: SceneDef = {
  spin: 0, sway: 0.5, tilt: 0.28, zoom: 0.84, stars: 110,
  nodes: [
    { p: [-240, -20, 0], r: 30, c: '#ff2e63', kind: 'pyr', label: 'attack emulation' },
    { p: [-120, -20, 0], r: 28, c: '#fb7185', kind: 'cyl', label: 'telemetry logs' },
    { p: [0, -80, 0], r: 26, c: '#fda4af', kind: 'panel', label: 'static rules' },
    { p: [0, 60, 0], r: 36, c: '#f43f5e', kind: 'hex', label: 'ML detector' },
    { p: [150, -80, 0], r: 12, c: '#94a3b8', label: '42.9% F1' },
    { p: [160, 60, 0], r: 15, c: OK, label: '94.7% F1' },
    { p: [250, -10, 0], r: 13, c: '#fbbf24', label: 'MITRE ATT&CK' },
  ],
  edges: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [5, 6]],
  flows: [
    { path: [0, 1, 3, 5], color: OK, speed: 0.17, every: 1 },
    { path: [0, 1, 2, 4], color: '#94a3b8', speed: 0.17, every: 1, offset: 0.5, blockAt: 3 },
  ],
};

export const promptwardenScene: SceneDef = {
  spin: 0, sway: 0.5, tilt: 0.28, zoom: 0.84, stars: 110,
  nodes: [
    { p: [-240, 0, 0], r: 26, c: '#c4b5fd', kind: 'box', label: 'your app' },
    { p: [-60, 0, 0], r: 44, c: '#a78bfa', kind: 'hex', label: 'PromptDefense' },
    { p: [140, 0, 0], r: 30, c: '#ddd6fe', kind: 'box', label: 'LLM' },
    { p: [-60, 140, 0], r: 26, c: '#8b5cf6', kind: 'cyl', label: 'audit log' },
    { p: [-150, -120, 0], r: 12, c: BAD, label: 'injection' },
    { p: [250, 0, 0], r: 12, c: OK, label: 'safe reply' },
  ],
  edges: [[0, 1], [1, 2], [1, 3], [4, 1], [2, 5]],
  flows: [
    { path: [0, 1, 2, 5], color: OK, speed: 0.17, every: 1 },
    { path: [4, 1, 2], color: BAD, speed: 0.17, every: 1, offset: 0.5, blockAt: 1 },
    { path: [1, 3], color: '#c4b5fd', speed: 0.3, every: 1, offset: 0.2 },
  ],
};

export const cirrusScene: SceneDef = {
  spin: 0, sway: 0.5, tilt: 0.28, zoom: 0.84, stars: 110,
  nodes: [
    { p: [-250, -40, 0], r: 26, c: '#fdba74', kind: 'panel', label: 'poisoned help doc' },
    { p: [-130, -40, 0], r: 16, c: '#ff9a7a', label: 'AI agent' },
    { p: [-10, -40, 0], r: 24, c: '#fb923c', kind: 'box', label: '169.254.169.254' },
    { p: [110, -40, 0], r: 26, c: BAD, kind: 'pyr', label: 'stolen keys' },
    { p: [230, -40, 0], r: 28, c: '#f97316', kind: 'cyl', label: 'private S3' },
    { p: [50, 110, 0], r: 38, c: OK, kind: 'hex', label: 'detected + fixed' },
  ],
  edges: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]],
  flows: [
    { path: [0, 1, 2, 3, 4], color: BAD, speed: 0.15, every: 1 },
    { path: [2, 5], color: OK, speed: 0.3, every: 1, offset: 0.3 },
    { path: [4, 5], color: OK, speed: 0.3, every: 1, offset: 0.7 },
  ],
};

export const kestrelScene: SceneDef = {
  spin: 0, sway: 0.5, tilt: 0.28, zoom: 0.84, stars: 110,
  nodes: [
    { p: [-230, -110, 0], r: 13, c: '#bae6fd', label: 'support bot' },
    { p: [-250, 0, 0], r: 13, c: '#bae6fd', label: 'finops agent' },
    { p: [-230, 110, 0], r: 13, c: '#bae6fd', label: 'ops agent' },
    { p: [-60, 0, 0], r: 46, c: '#7dd3fc', kind: 'hex', label: 'AgentTrust gateway' },
    { p: [140, -120, 0], r: 22, c: '#38bdf8', kind: 'cyl', label: 'database' },
    { p: [190, -10, 0], r: 22, c: '#38bdf8', kind: 'cyl', label: 'S3' },
    { p: [150, 105, 0], r: 22, c: '#0ea5e9', kind: 'box', label: 'Slack' },
  ],
  edges: [[0, 3], [1, 3], [2, 3], [3, 4], [3, 5], [3, 6]],
  flows: [
    { path: [0, 3, 4], color: OK, speed: 0.18, every: 1 },
    { path: [2, 3, 6], color: OK, speed: 0.18, every: 1, offset: 0.4 },
    { path: [1, 3, 5], color: BAD, speed: 0.18, every: 1, offset: 0.7, blockAt: 1 },
  ],
};

export const tollgateScene: SceneDef = {
  spin: 0, sway: 0.5, tilt: 0.28, zoom: 0.84, stars: 110,
  nodes: [
    { p: [-260, 0, 0], r: 13, c: '#bbf7d0', label: 'commit' },
    ...(['scan', 'SBOM', 'sign', 'policy'].map((l, i) => ({ p: [-160 + i * 90, 0, 0] as V, r: 30, c: i === 3 ? '#a7f3d0' : '#86efac', kind: 'hex' as const, label: l }))),
    { p: [200, 0, 0], r: 26, c: '#4ade80', kind: 'cyl', label: 'registry' },
    { p: [200, 130, 0], r: 28, c: '#86efac', kind: 'box', label: 'cluster' },
    { p: [-70, -130, 0], r: 12, c: BAD, label: 'unsigned image' },
  ],
  edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 3]],
  flows: [
    { path: [0, 1, 2, 3, 4, 5, 6], color: OK, speed: 0.12, every: 1 },
    { path: [7, 3, 4], color: BAD, speed: 0.12, every: 1, offset: 0.5, blockAt: 1 },
  ],
};

export const projectScenes: Record<string, { def: SceneDef; accent: string }> = {
  'KubeShield Enterprise': { def: kubeScene, accent: '#7cb6ff' },
  'RedForge X': { def: redforgeScene, accent: '#ff6b6b' },
  'AWS Cloud Security & Infrastructure': { def: awsScene, accent: '#ffb44d' },
  'Cyber Incident Classification': { def: triageScene, accent: '#2dd4bf' },
  'ZeroTrust-AuthGuard': { def: authScene, accent: '#6366f1' },
  'Adversarial Nexus': { def: nexusScene, accent: '#ff2e63' },
  'PromptDefense-Gateway': { def: promptwardenScene, accent: '#b4a1ff' },
  'CloudAttack-Chain': { def: cirrusScene, accent: '#ff9a7a' },
  'AgentTrust-Gateway': { def: kestrelScene, accent: '#7dd3fc' },
  'SupplyChain-Sentinel': { def: tollgateScene, accent: '#86efac' },
};

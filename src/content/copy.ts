// Exact website copy — source of truth: CLAUDE.md §5 (do not paraphrase).

export const NAV = {
  wordmark: 'Wayfarers',
  cta: 'Join the Founders Waitlist',
};

export const HERO = {
  eyebrow: 'PRIVATE MVP COHORT NOW OPEN — Accepting AI-Native Startup Founders',
  headline: 'AI Red Team, for AI Startups.',
  sub: 'Close your next deal with confidence. Your AI Agents won’t go rogue.',
  cta: 'Join the Founders Waitlist',
  trust: ['No Code Changes', 'In-Memory PII Masking', 'Pay Only for Verified Vulnerabilities'],
};

/** Labels inside the hero's animated agent-workflow diagram. */
export const HERO_WORKFLOW = {
  window: 'support-copilot / agent workflow',
  running: 'Running',
  testing: 'Red-team run',
  agent: { label: 'AI Agent', sub: 'Support copilot', healthy: 'Healthy', hijacked: 'Hijacked' },
  adversary: { label: 'Wayfarers', sub: 'outside-in adversary' },
  nodes: {
    model: { label: 'Model', sub: 'LLM reasoning' },
    memory: { label: 'Memory', sub: 'vector store' },
    search: { label: 'Web Search', sub: 'browse tool' },
    voice: { label: 'Voice', sub: 'realtime audio' },
    sandbox: { label: 'Sandbox', sub: 'code runner' },
    api: { label: 'APIs', sub: 'Stripe · CRM' },
    mcp: { label: 'MCP Tools', sub: '12 tools' },
    ghost: { label: '/v1/infer', sub: 'unmonitored' },
  },
  verified: 'Verified',
  report: 'Attack-chain report ready',
  reportSub: '4 verified ways in',
};

export const AGITATION = {
  eyebrow: 'THE REALITY OF DELIVERY AT AI SPEED',
  headline: 'One AI Agent is compromised. Your entire business is exposed.',
  sub: 'Confidence without adversarial proof is a liability.',
};

export interface OrbitCard {
  id: string;
  badge: string;
  title: string;
  body: string;
}

export const ORBIT_CARDS: OrbitCard[] = [
  {
    id: 'tokens',
    badge: '01',
    title: 'Leaked Non-Human Tokens',
    body: 'One forgotten OAuth key or API secret in a client bundle gives attackers an instant doorway into your customer data.',
  },
  {
    id: 'shadow-ai',
    badge: '02',
    title: 'Shadow AI Endpoints',
    body: 'Fast beta pushes leave unmonitored inference endpoints exposed on the open internet before anyone notices.',
  },
  {
    id: 'mcp-hijack',
    badge: '03',
    title: 'Agentic & MCP Hijacking',
    body: 'One hidden prompt injection turns your helpful agent into an insider threat abusing its own tool permissions.',
  },
  {
    id: 'sandbox-escape',
    badge: '04',
    title: 'Autonomous Sandbox Escaping',
    body: 'An isolated agent task breaks its boundary and pivots across multi-tenant records before an alert ever fires.',
  },
];

export const VALUE = {
  eyebrow: 'WE HELP YOUR BUSINESS SHIP AT AI SPEED',
  headline: 'Prove every way in is secured, before walking into your next deal.',
  sub: 'Enterprise-grade attack chains without upfront security retainers—powered by autonomous outside-in adversaries.',
};

export interface ValueCard {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
}

export const VALUE_CARDS: ValueCard[] = [
  {
    id: 'probe',
    eyebrow: '01 / 04',
    title: 'Probe Continuously',
    body: 'Launch autonomous adversaries against your live AI agents, MCP and infrastructure, from the outside—the way a human attacker would.',
  },
  {
    id: 'pii',
    eyebrow: '02 / 04',
    title: 'Mask PII in Real-Time',
    body: 'Protect your sensitive data, even from our own adversaries; every payload encountered during testing is redacted in memory at runtime.',
  },
  {
    id: 'adapt',
    eyebrow: '03 / 04',
    title: 'Adapt Dynamically',
    body: 'Replace blind, static checklists with live target modeling, planning exploit hypotheses and adapting mid-run to catch hidden vulnerabilities.',
  },
  {
    id: 'verified',
    eyebrow: '04 / 04',
    title: 'Pay Only for Verified Vulnerabilities',
    body: 'Stop burning cash upfront on security retainers; findings are validated with reproducible proof of concept, including cross-service attack chains.',
  },
];

/** Strings inside the animated Section 3 scenes (one per value card). */
export const VALUE_SCENES = {
  probe: {
    title: 'Targets',
    targets: ['api.acme.ai/v1/chat', 'mcp://support-tools', 'inference.acme.ai', 'sandbox-runner'],
    queued: 'queued',
    probing: 'probing',
    tested: 'tested',
    footer: 'Continuous · from the outside',
  },
  pii: {
    lines: [
      { key: 'user', raw: 'Jane Cooper', masked: 'J••• C•••••' },
      { key: 'email', raw: 'jane@acme.ai', masked: 'j•••@acme.ai' },
      { key: 'card', raw: '4242 4242 4242 4242', masked: '•••• •••• •••• 4242' },
      { key: 'query', raw: 'refund order #8812', masked: 'refund order #8812' },
    ],
    chip: '3 PII fields masked in memory',
  },
  graph: {
    entry: 'Entry',
    jewel: 'Customer data',
    blocked: 'Blocked',
  },
  report: {
    title: 'Attack chain WF-0142',
    severity: 'Critical',
    steps: ['Leaked NHI token in client bundle', 'MCP tool abused to read tickets', 'Cross-tenant records exposed'],
    stamp: 'Verified PoC',
    footer: 'You pay for this finding only',
  },
};

export const CLIMAX = {
  eyebrow: 'PRIVATE MVP COHORT',
  headline: 'Protect AI Agents, and everything they touch.',
  body: [
    'We are onboarding a select group of AI-native startup founders and security leaders into our private MVP program. Apply now for priority outside-in offensive pentesting, direct architectural input and locked-in results-based pricing.',
  ],
};

export const BRAND = {
  tagline: 'Agentic security for agentic AI.',
  slogan: 'Every way in, walked first.',
};

export const FOOTER = {
  missionLabel: 'Our mission',
  mission:
    'At Wayfarers Security, our autonomous outside-in adversaries exposing vulnerabilities today, while forging the intelligence for defensive operations to protect agents, and everything they touch.',
  legal: '© 2026 Wayfarers Security, Agentic security for agentic AI.',
};

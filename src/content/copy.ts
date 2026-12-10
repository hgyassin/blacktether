// Exact website copy — source of truth: CLAUDE.md §5 (do not paraphrase).

export const NAV = {
  wordmark: 'BlackTether',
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
  window: 'support-copilot / red-team run',
  agent: { label: 'AI Agent', sub: 'Support copilot', healthy: 'Healthy', hijacked: 'Hijacked' },
  adversary: { label: 'BlackTether', sub: 'outside-in adversary' },
  nodes: {
    model: { label: 'Model', sub: 'LLM reasoning', wire: 'Chat model' },
    memory: { label: 'Memory', sub: 'vector store', wire: 'Memory' },
    mcp: { label: 'MCP Tools', sub: '12 tools', wire: 'Tools' },
    sandbox: { label: 'Sandbox', sub: 'code runner', wire: 'Code' },
    api: { label: 'APIs', sub: 'Stripe · CRM', wire: 'API keys' },
    ghost: { label: '/v1/infer', sub: 'unmonitored', wire: 'Inference' },
  },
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

/**
 * The hero film's labels: one loop from problem to solution. a) the workflow is probed and the four ways in
 * are found (HERO_WORKFLOW), then b) PII is masked in memory, c) OSINT assets and relations form a knowledge
 * graph, d) verified report. No captions: the scenes carry only these in-drawing labels.
 */
export const HERO_FILM = {
  pii: {
    title: 'Tool response · in memory',
    lines: [
      { key: 'user', raw: 'Jane Cooper', masked: 'J••• C•••••' },
      { key: 'email', raw: 'jane@acme.ai', masked: 'j•••@acme.ai' },
      { key: 'card', raw: '4242 4242 4242 4242', masked: '•••• •••• •••• 4242' },
      { key: 'query', raw: 'refund order #8812', masked: 'refund order #8812' },
    ],
    from: 'in memory',
    to: 'report',
    chip: '3 PII fields masked · 0 stored',
  },
  graph: {
    center: 'acme.ai',
    categories: [
      { name: 'Domains', assets: ['app.acme.ai', 'api.acme.ai', 'staging', 'docs', 'status'] },
      { name: 'APIs', assets: ['/v1/chat', '/v1/infer', '/v1/files', '/graphql', '/webhooks'] },
      { name: 'Agents', assets: ['support-copilot', 'mcp://tools', 'triage-bot', 'rag-index', 'sales-agent'] },
      { name: 'Repos', assets: ['support-bot', 'web-client', 'infra', 'sdk-js', 'prompts'] },
      { name: 'Cloud', assets: ['s3://exports', 'k8s-prod', 'gcs://logs', 'redis', 'edge-fn'] },
      { name: 'People', assets: ['cto', 'devops', 'ml-eng', 'support', 'intern'] },
      { name: 'Vendors', assets: ['Stripe', 'Zendesk', 'Slack', 'HubSpot', 'LLM API'] },
      { name: 'Leaks', assets: ['ghp_ token', '.env.staging', 'sourcemap', 'jwt secret', 'paste'] },
    ],
    /** the attack path, as [category, asset] pairs, ending in the crown jewel */
    path: [
      [7, 0],
      [3, 0],
      [2, 1],
      [4, 0],
    ] as [number, number][],
    jewel: 'Customer data',
    pathLabel: 'Attack path · 4 hops',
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
  tagline: 'Agentic security for agentic AI',
  slogan: 'Protect agents, and everything they touch.',
};

export const FOOTER = {
  missionLabel: 'Our mission',
  mission:
    'At BlackTether Security Ltd., our autonomous outside-in adversaries expose vulnerabilities today, while forging the intelligence for defensive operations to protect agents, and everything they touch.',
  legal: '© 2026 BlackTether Security Ltd., Agentic security for agentic AI',
};

// Exact website copy — source of truth: CLAUDE.md §5 (do not paraphrase).

export const NAV = {
  wordmark: 'Wayfarers',
  cta: 'Join the Founders Waitlist',
};

export const HERO = {
  eyebrow: 'PRIVATE MVP COHORT NOW OPEN — Accepting AI-Native Startup Founders',
  headline: 'AI Red Team, for AI Founders.',
  sub: 'Close your next deal with confidence. Your AI Agents won’t go rogue.',
  cta: 'Join the Founders Waitlist',
  trust: ['No Code Changes', 'In-Memory PII Masking', 'Pay Only for Verified Vulnerabilities'],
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

export const CLIMAX = {
  eyebrow: 'PRIVATE MVP COHORT',
  headline: 'Protect AI Agents, and everything they touch.',
  body: [
    'At Wayfarers Security, our autonomous offensive agents walk into your perimeter—exposing every hidden path today so you can launch with confidence, while forging the intelligence for tomorrow’s defensive operations to protect agents, and everything they touch.',
    'We are onboarding a select group of AI-native startup founders and security leaders into our private MVP program. Apply now for priority outside-in offensive pentesting, direct architectural input and locked-in results-based pricing.',
  ],
  manifesto: 'Protect the world from Agents, and Agents from the world.',
};

export const FOOTER = {
  legal: '© 2026 Wayfarers Security · Autonomous Outside-In AI Red Teaming',
};

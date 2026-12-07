import React, { useEffect, useRef, useState } from 'react';
import { GlassCard } from './components/GlassCard';
import { CinematicCubeCanvas } from './components/CinematicCubeCanvas';
import { useDeviceProfile } from './hooks/useDeviceProfile';
import { useSmoothScrollSwipe } from './hooks/useSmoothScrollSwipe';

const ORBIT_CARDS = [
  {
    "id": "tokens",
    "badge": "01",
    "title": "Leaked Non-Human Tokens",
    "body": "One forgotten OAuth key or API secret in a client bundle gives attackers an instant doorway into your customer data."
  },
  {
    "id": "shadow-ai",
    "badge": "02",
    "title": "Shadow AI Endpoints",
    "body": "Fast beta pushes leave unmonitored inference endpoints exposed on the open internet before anyone notices."
  },
  {
    "id": "mcp-hijack",
    "badge": "03",
    "title": "Agentic & MCP Hijacking",
    "body": "One hidden prompt injection turns your helpful agent into an insider threat abusing its own tool permissions."
  },
  {
    "id": "sandbox-escape",
    "badge": "04",
    "title": "Autonomous Sandbox Escaping",
    "body": "An isolated agent task breaks its boundary and pivots across multi-tenant records before an alert ever fires."
  }
];
const VALUE_CARDS = [
  {
    "id": "probe",
    "eyebrow": "01 / 04",
    "title": "Probe Continuously",
    "body": "Launch autonomous adversaries against your live AI agents, MCP and infrastructure, from the outside—the way a human attacker would."
  },
  {
    "id": "pii",
    "eyebrow": "02 / 04",
    "title": "Mask PII in Real-Time",
    "body": "Protect your sensitive data, even from our own adversaries; every payload encountered during testing is redacted in memory at runtime."
  },
  {
    "id": "adapt",
    "eyebrow": "03 / 04",
    "title": "Adapt Dynamically",
    "body": "Replace blind, static checklists with live target modeling, planning exploit hypotheses and adapting mid-run to catch hidden vulnerabilities."
  },
  {
    "id": "verified",
    "eyebrow": "04 / 04",
    "title": "Pay Only for Verified Vulnerabilities",
    "body": "Stop burning cash upfront on security retainers; findings are validated with reproducible proof of concept, including cross-service attack chains."
  }
];

export default function App() {
  const device = useDeviceProfile();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState(0);
  const [cubeHovered, setCubeHovered] = useState(false);
  const [focusedOrbit, setFocusedOrbit] = useState(0);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const section2Ref = useRef<HTMLElement | null>(null);

  const { runwayRef, trackRef, activeIndex } = useSmoothScrollSwipe(VALUE_CARDS.length, device);
  const orbitRadiusX = Math.min(410, Math.max(220, device.width * 0.28));
  const orbitRadiusZ = Math.min(200, Math.max(110, device.width * 0.14));

  useEffect(() => {
    const onScroll = () => {
      const vh = window.visualViewport?.height || window.innerHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
      if (runwayRef.current) {
        const rect = runwayRef.current.getBoundingClientRect();
        if (rect.bottom < vh * 0.45) setActiveSection(3);
        else if (rect.top <= vh * 0.35) setActiveSection(2);
        else if (section2Ref.current && section2Ref.current.getBoundingClientRect().top <= vh * 0.45) setActiveSection(1);
        else setActiveSection(0);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [runwayRef]);

  return (
    <div>
      <CinematicCubeCanvas
        scrollProgress={scrollProgress}
        activeSection={activeSection}
        cubeHovered={cubeHovered}
        isMobile={device.isMobile}
        onHoverChange={setCubeHovered}
      />
      <header className="wayfarers-nav">
        <span className="wayfarers-wordmark">Wayfarers</span>
        <a href="#waitlist" className="wayfarers-pill-cta">Join the Founders Waitlist</a>
      </header>
      <main className="wayfarers-table">
        <section className="wf-section">
          <div className="wf-col-cap-60">
            <div>PRIVATE MVP COHORT NOW OPEN — Accepting AI-Native Startup Founders</div>
            <h1>AI Red Team, for AI Founders.</h1>
            <p>Close your next deal with confidence. Your AI Agents won’t go rogue.</p>
            <a href="#waitlist">Join the Founders Waitlist</a>
            <div>No Code Changes • In-Memory PII Masking • Pay Only for Verified Vulnerabilities</div>
          </div>
        </section>
        <section ref={section2Ref} className="wf-section">
          <div className="wf-col-cap-60">
            <div>THE REALITY OF DELIVERY AT AI SPEED</div>
            <h2>One AI Agent is compromised. Your entire business is exposed.</h2>
            <p>Confidence without adversarial proof is a liability.</p>
          </div>
          {device.isMobile ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: device.isLandscapeMobile ? 8 : 12, marginTop: 16 }}>
              {ORBIT_CARDS.map((item) => (
                <GlassCard
                  key={item.id}
                  id={item.id}
                  eyebrow={item.badge}
                  title={item.title}
                  body={item.body}
                  mobileVertical
                  compactLandscape={device.isLandscapeMobile}
                />
              ))}
            </div>
          ) : (
            <div style={{ position: 'relative', height: 380, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 1400, marginTop: 20 }}>
              {ORBIT_CARDS.map((item, idx) => {
                const rad = (((idx - focusedOrbit + 4) % 4) * 90 * Math.PI) / 180;
                const x = Math.sin(rad) * orbitRadiusX;
                const z = Math.cos(rad) * orbitRadiusZ;
                return (
                  <GlassCard
                    key={item.id}
                    id={item.id}
                    title={item.title}
                    body={item.body}
                    variant="orbit"
                    isActive={focusedOrbit === idx}
                    isRear={z < -20}
                    style={{ position: 'absolute', transform: `translate3d(${x}px, 0, ${z}px)` }}
                    onSelect={() => setFocusedOrbit(idx)}
                  />
                );
              })}
            </div>
          )}
        </section>
        <section ref={runwayRef} className="wf-swipe-runway">
          <div className="wf-swipe-sticky">
            <div className="wf-col-cap-60">
              <div>WE HELP YOUR BUSINESS SHIP AT AI SPEED</div>
              <h2>Prove every way in is secured, before walking into your next deal.</h2>
              <p>Enterprise-grade attack chains without upfront security retainers—powered by autonomous outside-in adversaries.</p>
            </div>
            <div ref={trackRef} className="wf-swipe-track">
              {VALUE_CARDS.map((card, i) => (
                <GlassCard key={card.id} id={card.id} eyebrow={card.eyebrow} title={card.title} body={card.body} variant="swipe" isActive={activeIndex === i} />
              ))}
            </div>
          </div>
        </section>
        <section id="waitlist" className="wf-section">
          <GlassCard id="climax" variant="section">
            <div className="wf-col-cap-60">
              <div>PRIVATE MVP COHORT</div>
              <h2>Protect AI Agents, and everything they touch.</h2>
              <p>At The Wayfarers, our autonomous offensive agents walk into your perimeter—exposing every hidden path today so you can launch with confidence, while forging the intelligence for tomorrow’s defensive operations to protect agents, and everything they touch.</p>
              <p>We are onboarding a select group of AI-native startup founders and security leaders into our private MVP program. Apply now for priority outside-in offensive pentesting, direct architectural input and locked-in results-based pricing.</p>
              <p><strong>Protect the world from Agents, and Agents from the world.</strong></p>
              {submitted ? (
                <div>Confirmed for {email}</div>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); if (email) setSubmitted(true); }}>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="founder@company.com" />
                  <button type="submit">Join the Founders Waitlist</button>
                </form>
              )}
            </div>
          </GlassCard>
        </section>
      </main>
    </div>
  );
}
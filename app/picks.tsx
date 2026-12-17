'use client';

/* Projects as security advisories: what the threat was, what I built, and the proof.
   The order follows whoever logged in at the gate. */

type Clearance = 'recruiter' | 'manager' | 'engineer';

type Proj = { number: string; title: string; live?: string; repo?: string };

type Adv = { area: 'ai' | 'cloud' | 'detect' | 'identity'; threat: string; fix: string; proof: string };
const adv: Record<string, Adv> = {
  'PromptDefense-Gateway': { area: 'ai', threat: 'Prompt injection and data leaks in LLM apps (OWASP LLM01, LLM02)', fix: 'OpenAI-compatible gateway that screens every prompt and every response', proof: '79% of held-out injections caught · 0% false positives' },
  'KubeShield Enterprise': { area: 'cloud', threat: 'Misconfigured, over-privileged Kubernetes workloads', fix: 'Hardened workload, Terraform EKS design and a five-scanner CI pipeline', proof: '0 HIGH/CRITICAL in Trivy · 125 Checkov checks pass' },
  'Cyber Incident Classification': { area: 'detect', threat: 'Analysts buried in alerts, most of them false positives', fix: 'Model that grades incidents the way an analyst would, so real attacks rise first', proof: 'Macro-F1 0.671 vs 0.219 baseline · 404K real Defender XDR incidents' },
  'ZeroTrust-AuthGuard': { area: 'identity', threat: 'Stolen credentials and account takeover', fix: 'Keycloak SSO, WebAuthn/FIDO2, JWT + RBAC gateway and an ML risk engine', proof: '25 automated tests · 7/7 live authentication checks' },
  'Adversarial Nexus': { area: 'detect', threat: 'Attacks that slip under static alert thresholds', fix: 'ATT&CK and ATLAS rules plus ML anomaly detection, with LangGraph agents', proof: '94.7% F1 vs 42.9% static thresholds · 0 false positives' },
  'AgentTrust-Gateway': { area: 'ai', threat: 'Hijacked AI agents misusing their tools', fix: 'Policy check before every tool call, approvals and a tamper-evident audit log', proof: '34/34 hijacked calls blocked · 0/16 normal calls blocked' },
  'SupplyChain-Sentinel': { area: 'cloud', threat: 'Tampered builds and unsigned images reaching production', fix: 'One release gate, keyless signing, SBOM, SLSA provenance and admission control', proof: 'Caught a real HIGH CVE on its first run · 0 stored signing keys' },
  'RedForge X': { area: 'detect', threat: 'Scanner noise that hides what to fix first', fix: 'Correlates Trivy, Nuclei, Nessus and Nmap into one ranked fix-first list', proof: 'CISA KEV alerts · verified auto-fixes' },
  'AWS Cloud Security & Infrastructure': { area: 'cloud', threat: 'Suspicious activity going unnoticed in cloud logs', fix: 'Event-driven S3 → SQS → Lambda detection with least-privilege IAM, in Terraform', proof: 'Encrypted end to end · dead-letter alarms on every failure' },
  'CloudAttack-Chain': { area: 'ai', threat: 'One chatbot prompt pivoting to cloud credentials (SSRF → IMDS)', fix: 'Built the full chain, then its detections and a one-switch fix', proof: '5-stage chain · 24 attack and defense tests' },
};
const areaName = { ai: 'AI security', cloud: 'Cloud & DevSecOps', detect: 'Detection', identity: 'Identity' };

const order: Record<Clearance | 'guest', string[]> = {
  recruiter: ['PromptDefense-Gateway', 'KubeShield Enterprise', 'Cyber Incident Classification', 'ZeroTrust-AuthGuard', 'Adversarial Nexus'],
  manager: ['Adversarial Nexus', 'AgentTrust-Gateway', 'SupplyChain-Sentinel', 'RedForge X', 'AWS Cloud Security & Infrastructure'],
  engineer: ['AgentTrust-Gateway', 'SupplyChain-Sentinel', 'CloudAttack-Chain', 'PromptDefense-Gateway', 'Adversarial Nexus'],
  guest: ['PromptDefense-Gateway', 'Adversarial Nexus', 'KubeShield Enterprise', 'Cyber Incident Classification', 'AgentTrust-Gateway'],
};
const forWho: Record<Clearance | 'guest', string> = { recruiter: 'recruiters', manager: 'hiring managers', engineer: 'engineers', guest: 'first-time visitors' };

export function Advisories({ clearance, projects, onOpen }: { clearance: Clearance | null; projects: Proj[]; onOpen: (i: number) => void }) {
  const who = clearance ?? 'guest';
  const list = order[who].map(t => projects.findIndex(p => p.title === t)).filter(i => i >= 0 && adv[projects[i].title]);
  return (
    <div className="adv reveal">
      <div className="adv-h">
        <span className="adv-feed"><i />Advisory feed</span>
        <h3>Priority for {forWho[who]}</h3>
        <span className="adv-count">{list.length} of {projects.length} · all fixed</span>
      </div>
      <div className="adv-grid">
        {list.map((i, k) => {
          const p = projects[i], a = adv[p.title];
          return (
            <article key={p.title} className={'adv-card a-' + a.area + (k === 0 ? ' lead' : '')}>
              <header>
                <span className="adv-id">SM-2026-{p.number.padStart(3, '0')}</span>
                <span className="adv-area">{areaName[a.area]}</span>
                <span className="adv-st">FIXED</span>
              </header>
              <h4>{p.title}</h4>
              <dl>
                <div><dt>Threat</dt><dd>{a.threat}</dd></div>
                <div><dt>Fix</dt><dd>{a.fix}</dd></div>
                {k !== 0 && <div className="pf"><dt>Proof</dt><dd>{a.proof}</dd></div>}
              </dl>
              {k === 0 && (
                <div className="adv-big">
                  <small>Proof</small>
                  <b>{a.proof.split(' · ')[0]}</b>
                  {a.proof.includes(' · ') && <span>{a.proof.split(' · ').slice(1).join(' · ')}</span>}
                </div>
              )}
              <div className="adv-f">
                <button onClick={() => onOpen(i)}>Read case file →</button>
                {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer">Live ↗</a>}
                {p.repo && <a href={p.repo} target="_blank" rel="noopener noreferrer">Code</a>}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

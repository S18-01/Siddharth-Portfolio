'use client';
/* Animated architecture flow for each case study.
   Every stage comes from what the project actually does (see the project points in page.tsx). */

type Stage = { t: string; d: string };

const flows: Record<string, Stage[]> = {
  'KubeShield Enterprise': [
    { t: 'Code push', d: 'GitHub Actions' },
    { t: 'CI security gates', d: 'Trivy · Bandit · Checkov · pip-audit' },
    { t: 'Hardened cluster', d: '3 replicas · RBAC · NetworkPolicies · non-root' },
    { t: 'Monitoring', d: 'Prometheus · Grafana' },
    { t: 'Security dashboard', d: '5 scanners · scoring · remediation reports' },
  ],
  'RedForge X': [
    { t: 'Recon', d: 'Kali Linux · Nmap · Burp Suite' },
    { t: 'Target lab', d: 'Dockerized Flask app' },
    { t: 'Exploit & PoC', d: 'SQLi · XSS · IDOR · SSTI · command injection' },
    { t: 'Risk scoring', d: 'CVSS · dashboards' },
    { t: 'Report & retest', d: 'PDF report · pytest regression' },
  ],
  'AWS Cloud Security & Infrastructure': [
    { t: 'Security logs', d: 'EC2 workloads' },
    { t: 'Ingest & queue', d: 'S3 · SQS' },
    { t: 'Threat detection', d: 'AWS Lambda' },
    { t: 'Findings', d: 'DynamoDB' },
    { t: 'Hardened deploys', d: 'EKS · ECS · Fargate · CodeDeploy blue-green' },
  ],
  'ZeroTrust-AuthGuard': [
    { t: 'Authentication', d: 'Local Keycloak · OIDC PKCE · MFA / WebAuthn' },
    { t: 'API authorization', d: 'JWT validation · five RBAC roles' },
    { t: 'Evidence & fraud', d: 'Synthetic signals · Isolation Forest' },
    { t: 'Risk decision', d: 'Policy adjudication · advisory investigation' },
    { t: 'Analytics', d: 'Local PostgreSQL · Next.js · isolated public demo' },
  ],
  'Adversarial Nexus': [
    { t: 'Lab logs', d: 'auth.log · Windows · CloudTrail · LLM gateway' },
    { t: 'Agents', d: 'LangGraph research · emulation · detection' },
    { t: 'Rules', d: '7 MITRE ATT&CK / ATLAS-mapped detections' },
    { t: 'Corroborate', d: 'Isolation Forest · LLM analyst summary' },
    { t: 'Results', d: '94.7% F1 vs 42.9% static · 0 FP' },
  ],
  'SupplyChain-Sentinel': [
    { t: 'Scan', d: 'Semgrep · gitleaks · Checkov · Trivy' },
    { t: 'Gate', d: 'One policy · expiring exceptions' },
    { t: 'Sign', d: 'cosign keyless · SBOM · SLSA' },
    { t: 'Admit', d: 'Kyverno: signed by this pipeline only' },
    { t: 'Measure', d: 'DORA metrics every deploy' },
  ],
  'AgentTrust-Gateway': [
    { t: 'Build', d: 'CI scans agent configs · SARIF' },
    { t: 'Agent', d: 'Wants to call a tool' },
    { t: 'Gateway', d: 'Policy · SSRF · egress · scope' },
    { t: 'Decision', d: 'Allow · block · human approval' },
    { t: 'Watch', d: 'Hash-chained audit · AWS posture' },
  ],
  'PromptDefense-Gateway': [
    { t: 'App request', d: 'OpenAI-compatible API' },
    { t: 'Input checks', d: 'Injection · secrets · size limits' },
    { t: 'Model', d: 'Any OpenAI-compatible LLM' },
    { t: 'Output checks', d: 'Leaks · PII · unsafe HTML · tool policy' },
    { t: 'Audit log', d: 'OWASP LLM Top 10 tagged' },
  ],
  'CloudAttack-Chain': [
    { t: 'Prompt injection', d: 'Hidden instruction in a help doc' },
    { t: 'SSRF', d: 'AI agent fetches 169.254.169.254' },
    { t: 'Stolen credentials', d: 'IMDSv1 · EC2 IAM role' },
    { t: 'Privilege escalation', d: 'sts:AssumeRole into the ops role' },
    { t: 'Detect & fix', d: 'CloudTrail · IMDSv2 · least privilege' },
  ],
  'Cyber Incident Classification': [
    { t: 'GUIDE evidence', d: '3.75M Defender XDR rows' },
    { t: 'Incidents', d: 'Grouped whole · never split' },
    { t: '85 features', d: 'Alerts · MITRE · entities · time' },
    { t: 'Four models', d: 'Baseline · LR · tree · boosting' },
    { t: 'Triage grade', d: 'TP · BP · FP · macro-F1 0.671' },
  ],
};

export function ArchFlow({ title }: { title: string }) {
  const stages = flows[title];
  if (!stages) return null;
  return (
    <div className="arch" style={{ ['--n' as string]: stages.length }} aria-label={`${title} architecture`}>
      <h4>How it works</h4>
      <ol className="arch-row">
        {stages.map((s, i) => (
          <li key={s.t} className="arch-node" style={{ ['--i' as string]: i }}>
            <span className="arch-k">{String(i + 1).padStart(2, '0')}</span>
            <b>{s.t}</b>
            <span className="arch-d">{s.d}</span>
            {i < stages.length - 1 && <i className="arch-link" aria-hidden="true"><em /></i>}
          </li>
        ))}
      </ol>
    </div>
  );
}

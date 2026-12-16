'use client';
// SupplyChain-Sentinel, played in the browser: push a change and watch it go through every
// gate of the pipeline in github.com/S18-01/SupplyChain-Sentinel. Gate logic mirrors
// sentinel/gate.py and policy/gate.yaml. Everything here is simulated.
import { useEffect, useMemo, useState } from 'react';

const REPO = 'https://github.com/S18-01/SupplyChain-Sentinel';
type St = 'pass' | 'fail' | 'warn' | 'skip';
type Stage = { k: string; t: string; tool: string; st: St; d: string };
type Change = { name: string; diff: string; via?: 'registry'; stages: Partial<Record<string, [St, string]>>; blocking?: [string, string, string][] };

const STAGES: [string, string, string][] = [
  ['test', 'Tests', 'pytest'],
  ['sast', 'Code scan', 'Semgrep'],
  ['secrets', 'Secret scan', 'gitleaks'],
  ['iac', 'Config scan', 'Checkov'],
  ['image', 'Image scan', 'Trivy'],
  ['gate', 'Release gate', 'policy/gate.yaml'],
  ['sign', 'Sign + SBOM + provenance', 'cosign · Syft · SLSA'],
  ['admit', 'Admission', 'Kyverno'],
  ['run', 'Running', 'Kubernetes'],
];

const OK: Record<string, string> = {
  test: '24 passed',
  sast: '0 findings at HIGH or above',
  secrets: 'no secrets found',
  iac: '1 finding, accepted until 2027-06-30 (CKV_DOCKER_7, owner: siddharth)',
  image: '0 fixable HIGH/CRITICAL vulnerabilities',
  gate: 'PASS',
  sign: 'signed keylessly by pipeline.yml@main · SBOM attached · provenance recorded',
  admit: 'signature verified: issuer GitHub OIDC, subject S18-01/SupplyChain-Sentinel pipeline.yml@main',
  run: '2/2 pods ready · /healthz ok',
};

const CHANGES: Change[] = [
  { name: 'Clean change', diff: `+ @app.get("/api/notes/count")\n+ def count_notes():\n+     return jsonify(count=len(NOTES))`, stages: {} },
  {
    name: 'Leaked AWS key', diff: `  # app/config.py\n+ AWS_ACCESS_KEY_ID = "AKIA…REDACTED…"\n+ AWS_SECRET_ACCESS_KEY = "wJal…REDACTED…"`,
    stages: { secrets: ['fail', '1 secret: aws-access-token at app/config.py:7'] },
    blocking: [['Secrets', 'aws-access-token', 'app/config.py:7 · a committed secret counts as already leaked']],
  },
  {
    name: 'Vulnerable package', diff: `  # requirements.txt\n- flask==3.1.1\n+ flask==2.2.2`,
    stages: { image: ['fail', '1 HIGH with a fix: CVE-2023-30861 flask 2.2.2 → 2.2.5'] },
    blocking: [['Vulnerabilities', 'CVE-2023-30861', 'flask 2.2.2, fixed in 2.2.5 / 2.3.2 (HIGH)']],
  },
  {
    name: 'Command injection', diff: `+ @app.post("/api/export")\n+ def export():\n+     name = request.json["file"]\n+     subprocess.run(f"tar czf {name} data/", shell=True)`,
    stages: { sast: ['fail', '1 HIGH: subprocess with shell=True at app/main.py:58'] },
    blocking: [['Code (SAST)', 'subprocess-shell-true', 'app/main.py:58 · user input reaches a shell command']],
  },
  {
    name: 'Privileged container', diff: `  securityContext:\n-   runAsNonRoot: true\n-   allowPrivilegeEscalation: false\n+   privileged: true\n+   runAsUser: 0`,
    stages: { iac: ['fail', '3 failed checks: CKV_K8S_16, CKV_K8S_20, CKV_K8S_23'] },
    blocking: [['Infrastructure config', 'CKV_K8S_16', 'container should not be privileged'], ['Infrastructure config', 'CKV_K8S_20', 'no privilege escalation'], ['Infrastructure config', 'CKV_K8S_23', 'do not run as root']],
  },
  {
    name: 'Expired exception', diff: `  # policy/gate.yaml (the date is now 2027-07-01)\n  - id: CKV_DOCKER_7\n    owner: siddharth\n    expires: 2027-06-30`,
    stages: { iac: ['fail', 'CKV_DOCKER_7 is no longer covered: its exception expired 2027-06-30'] },
    blocking: [['Gate policy', 'exception:CKV_DOCKER_7', 'expired on 2027-06-30 · renew it with a reason, or fix the base image tag'], ['Infrastructure config', 'CKV_DOCKER_7', 'base image uses :latest']],
  },
  { name: 'Image pushed around CI', via: 'registry', diff: `$ docker push ghcr.io/s18-01/supplychain-sentinel:hotfix\n  # built on a laptop, never went through the pipeline\n$ kubectl set image deploy/sentinel api=…@sha256:9f2c…`, stages: {} },
];

function runChange(c: Change): Stage[] {
  const out: Stage[] = [];
  let blocked = false;
  for (const [k, t, tool] of STAGES) {
    if (c.via === 'registry' && k !== 'admit' && k !== 'run') {
      out.push({ k, t, tool, st: 'skip', d: 'never ran: the image went straight to the registry' });
      continue;
    }
    if (c.via === 'registry' && k === 'admit') {
      out.push({ k, t, tool, st: 'fail', d: 'REFUSED: no signature from S18-01/SupplyChain-Sentinel pipeline.yml@main (policy verify-sentinel-signature)' });
      blocked = true;
      continue;
    }
    if (blocked) { out.push({ k, t, tool, st: 'skip', d: 'not reached' }); continue; }
    if (k === 'gate') {
      const n = c.blocking?.length ?? 0;
      out.push({ k, t, tool, st: n ? 'fail' : 'pass', d: n ? `BLOCK: ${n} blocking finding${n > 1 ? 's' : ''}` : 'PASS' });
      if (n) blocked = true;
      continue;
    }
    const s = c.stages[k];
    // scanners only report; the gate is what stops the pipeline
    out.push({ k, t, tool, st: s ? (s[0] === 'fail' ? 'warn' : s[0]) : 'pass', d: s ? s[1] : OK[k] });
  }
  return out;
}

const DORA = [
  ['Deploys per day', '1.96', 'Elite'],
  ['Lead time', '1.0 h', 'Elite'],
  ['Change failure rate', '9.5%', 'High'],
  ['Time to restore', '29 min', 'Elite'],
];

export function TollgateLab() {
  const [pick, setPick] = useState(0);
  const [shown, setShown] = useState(-1);
  const change = CHANGES[pick];
  const stages = useMemo(() => runChange(change), [change]);
  const running = shown >= 0 && shown < stages.length;
  const done = shown >= stages.length;

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setShown(s => s + 1), stages[shown]?.st === 'skip' ? 140 : 480);
    return () => clearTimeout(id);
  }, [shown, running, stages]);

  const shipped = stages[stages.length - 1].st === 'pass';
  const stopAt = stages.find(s => s.st === 'fail');

  return (
    <div className="gl bl tg">
      <p className="lab-lead">This is <b>SupplyChain-Sentinel</b>, my secure software supply chain, running in your browser. <b>Pick a change, push it, and watch every gate</b>: tests, code, secret, config and image scans, one release decision, signing, then Kubernetes admission control. Only code that clears every gate ships.</p>

      <div className="bl-h"><span>1 · Pick a change</span><small>each one breaks a different rule</small></div>
      <div className="gl-ex">{CHANGES.map((c, k) => <button key={c.name} className={pick === k ? 'on' : ''} onClick={() => { setPick(k); setShown(-1); }}>{c.name}</button>)}</div>
      <pre className="tg-diff">{change.diff.split('\n').map((l, i) => <span key={i} className={l.startsWith('+') ? 'add' : l.startsWith('-') ? 'del' : ''}>{l}{'\n'}</span>)}</pre>
      <button className="bl-run ks-run" onClick={running ? undefined : () => setShown(0)} disabled={running}>{running ? 'Pipeline running…' : done ? 'Push again' : change.via ? 'Deploy it' : 'Push to main'} <span aria-hidden>▸</span></button>

      <ol className="tg-pipe" aria-live="polite">
        {stages.map((s, k) => {
          const st = k < shown || done ? s.st : k === shown ? 'run' : 'idle';
          return (
            <li key={s.k} className={'tg-st ' + (st === 'skip' ? 'skipped' : st)}>
              <i className="dot" aria-hidden>{st === 'pass' ? '✓' : st === 'fail' ? '✕' : st === 'warn' ? '!' : st === 'skip' ? '–' : ''}</i>
              <div><b>{s.t}</b><em>{s.tool}</em>{(k < shown || done) && <small>{s.d}</small>}</div>
            </li>
          );
        })}
      </ol>

      {done && (
        <div className={'bl-verdict ' + (shipped ? 'good' : 'bad')}>
          <b>{shipped ? 'Shipped: signed, attested and running' : stopAt?.k === 'admit' ? 'Refused at the cluster door' : 'Blocked before it could ship'}</b>
          <span>{shipped ? 'Every gate passed. The image running in Kubernetes is byte-for-byte the one that was scanned, and anyone can verify its signature and SBOM.' : stopAt?.k === 'admit' ? 'The image skipped CI, so it has no signature from this pipeline. Kubernetes will not run it, even though it sits in the right registry.' : 'The scanners only report. The release gate applied one policy to all of them and stopped the change. Nothing was pushed, signed or deployed.'}</span>
        </div>
      )}
      {done && change.blocking && (
        <div className="bl-tbl tg-rep" role="table">
          <div className="r hd" role="row"><span>Check</span><span>ID</span><span>What must be fixed</span></div>
          {change.blocking.map(b => <div className="r" role="row" key={b[1]}><span>{b[0]}</span><span className="ip">{b[1]}</span><span>{b[2]}</span></div>)}
        </div>
      )}

      <div className="tg-dora">
        <div className="bl-h"><span>DORA metrics</span><small>synthetic 30-day log; the real pipeline reports its own after each deploy</small></div>
        <div className="tg-tiles">{DORA.map(([n, v, b]) => <div key={n} className={'tg-tile ' + b.toLowerCase()}><small>{n}</small><b>{v}</b><em>{b}</em></div>)}</div>
      </div>

      <p className="gl-note">The real pipeline runs every one of these gates in GitHub Actions, signs with Sigstore keyless signing, and on each deploy starts a Kubernetes cluster to prove an unsigned image and a tag-based deploy are both refused. <a href={REPO} target="_blank" rel="noreferrer">See the pipeline ↗</a></p>
    </div>
  );
}

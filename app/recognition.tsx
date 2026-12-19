'use client';
import type { CSSProperties } from 'react';

type Ach = { title: string; detail: string; date: string };
type Cert = { title: string; status: string };

const MEDAL = [
  { c1: '#e7a96b', c2: '#9a5b2c', label: '3rd' },
  { c1: '#ffe08a', c2: '#c98d12', label: '1st' },
  { c1: '#cfe2ff', c2: '#6f8fc4', label: '★' },
];
const ISSUER: Record<string, string> = {
  'Certified Professional Penetration Tester (eCPPT)': 'INE Security',
  'Google Cybersecurity Professional Certificate': 'Google · Coursera',
  'CompTIA Security+': 'CompTIA',
  'AWS Certified Security – Specialty': 'Amazon Web Services',
};
const SHORT: Record<string, string> = {
  'Certified Professional Penetration Tester (eCPPT)': 'eCPPT',
  'Google Cybersecurity Professional Certificate': 'Google',
  'CompTIA Security+': 'Sec+',
  'AWS Certified Security – Specialty': 'AWS',
};
const CERT_COL = ['#fb7185', '#60a5fa', '#f87171', '#fbbf24'];

export function RecWall({ achievements, certifications }: { achievements: Ach[]; certifications: Cert[] }) {
  return (
    <div className="rw">
      <div className="rw-col">
        <div className="rw-h"><span className="rw-k">Trophy shelf</span><b>Achievements</b></div>
        <div className="rw-trophies">
          {achievements.map((a, i) => {
            const m = MEDAL[i % MEDAL.length];
            const [head, org] = a.title.split(' · ');
            return (
              <article key={a.title} className="rw-t" style={{ '--m1': m.c1, '--m2': m.c2, '--i': i } as CSSProperties}>
                <div className="rw-medal" aria-hidden="true">
                  <span className="rw-ribbon"><i /><i /></span>
                  <span className="rw-disc"><b>{m.label}</b></span>
                </div>
                <div className="rw-tx">
                  <span className="rw-date">{a.date}</span>
                  <h3>{head}</h3>
                  {org && <span className="rw-org">{org}</span>}
                  <p>{a.detail}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <div className="rw-col">
        <div className="rw-h"><span className="rw-k">Credential wallet</span><b>Certifications</b></div>
        <div className="rw-certs">
          {certifications.map((c, i) => {
            const done = !/progress/i.test(c.status);
            return (
              <article key={c.title} className={'rw-c' + (done ? ' rw-done' : ' rw-prog')} style={{ '--cc': CERT_COL[i % CERT_COL.length], '--i': i } as CSSProperties}>
                <div className="rw-badge" aria-hidden="true">
                  <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" className="bg" /><circle cx="32" cy="32" r="28" className="arc" /></svg>
                  <b>{SHORT[c.title] || c.title.slice(0, 4)}</b>
                </div>
                <div className="rw-ctx">
                  <h3>{c.title}</h3>
                  <span className="rw-iss">{ISSUER[c.title] || c.status}</span>
                </div>
                <span className={'rw-st' + (done ? ' ok' : '')}>{done ? <><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>Earned</> : <><i />In progress</>}</span>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

type Edu = { school: string; degree: string; note: string; date: string; now?: boolean };
export function EduLine({ items }: { items: Edu[] }) {
  return (
    <div className="el" id="education">
      <div className="rw-h"><span className="rw-k">Education</span><b>Degrees</b></div>
      <div className="el-track">
        <span className="el-line" aria-hidden="true"><i /></span>
        {items.map((e, i) => (
          <article key={e.school} className={'el-n' + (e.now ? ' now' : '')} style={{ '--i': i } as CSSProperties}>
            <span className="el-dot" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 9l10-5 10 5-10 5L2 9z" /><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" /><path d="M22 9v6" /></svg></span>
            <span className="el-date">{e.date}</span>
            <h3>{e.school}</h3>
            <p>{e.degree}</p>
            <span className="el-note">{e.note}</span>
          </article>
        ))}
      </div>
    </div>
  );
}

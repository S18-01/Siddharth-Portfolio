'use client';

import { Fragment, isValidElement, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { Globe3D, NetMap } from './three';
import { SkillSphere } from './skillSphere';
import { FirewallMessage, KubeHarden, SiteAudit, TriageChallenge } from './labs';
import { AttackChain, BreachSim, BrowserKnows, HoloBadge, ParticlePortrait, PasswordVault } from './labs2';
import { HackSandbox, RecruiterMode } from './labs3';
import { PhishAnalyzer, SigmaLab } from './labs4';
import { LiveHoneypot } from './honeypot';
import { ArchFlow } from './arch';
import { GuardrailLab } from './labsAI';
import { BreachLab } from './labsBreach';
import { KestrelLab } from './labsKestrel';
import { TollgateLab } from './labsTollgate';
import { Scene3D } from './scene3d';
import { projectScenes } from './projScenes';
import { SkillCard } from './skillCards';
import { FocusDeck } from './focusDeck';
import { LabConsole, LabHive, LabModal } from './labGrid';
import { EduLine, RecWall } from './recognition';
import { IntroVideo } from './intro';

// the two strongest points shown on each project card (the case study keeps all of them)
const keyPoints: Record<string, number[]> = { 'Cyber Incident Classification': [0, 2], 'ZeroTrust-AuthGuard': [0, 2] };
import {
  Award, Briefcase, Bug, CalendarDays, Check, Clock, Cloud, Contrast, Copy, Download, ExternalLink, FileText, GitBranch,
  ArrowUp, ArrowRight, ChevronLeft, Layers, Music, ChevronRight, CornerDownLeft, Globe, Search, GraduationCap, MapPin, Menu, MessageCircle, Moon, Pause, Phone, Plane, Radar, RotateCcw, ScanSearch, Send, ShieldCheck, Star, Sun, Target, Terminal as TerminalIcon, User, Video, X, ZoomIn, ZoomOut,
} from 'lucide-react';

/* ================= your details ================= */
const fullName = 'Siddharth Muragundla';
const githubUrl = 'https://github.com/S18-01';
const linkedinUrl = 'https://www.linkedin.com/in/siddhum';
const email = 'siddharthroy1435@gmail.com';
// Bump resumeVersion whenever you replace the resume, so browsers never show a cached old copy
const resumeVersion = '2026-11-26';
const resume = `/SiddharthMuragundla_Resume.pdf?v=${resumeVersion}`;
const resumePages = [`/resume/page-1.svg?v=${resumeVersion}`, `/resume/page-2.svg?v=${resumeVersion}`]; // vector pages straight from the PDF, so every line renders exactly as in the resume
const resumeLinks: { href: string; l: number; t: number; w: number; h: number }[][] = [[{"href": "tel:+12403501236", "l": 27.68, "t": 6.7, "w": 12.89, "h": 2.4}, {"href": "mailto:" + email, "l": 41.32, "t": 6.7, "w": 21.3, "h": 2.4}, {"href": "https://www.linkedin.com/in/siddhum", "l": 63.41, "t": 6.7, "w": 6.5, "h": 2.4}, {"href": "https://github.com/S18-01", "l": 70.68, "t": 6.7, "w": 5.53, "h": 2.4}, {"href": "https://siddharth-muragundla.vercel.app/", "l": 76.99, "t": 6.7, "w": 6.71, "h": 2.4}], [{"href": "https://github.com/S18-01/KubeShield-Enterprise", "l": 48.95, "t": 17.9, "w": 5.53, "h": 2.4}, {"href": "https://kube-shield-enterprise.vercel.app/", "l": 55.26, "t": 17.9, "w": 7.85, "h": 2.4}, {"href": "https://github.com/S18-01/RedForge-X", "l": 50.98, "t": 28.55, "w": 5.53, "h": 2.4}, {"href": "https://github.com/S18-01/AWS-Cloud-Security-Infrastructure", "l": 51.19, "t": 39.2, "w": 5.53, "h": 2.4}]]; // clickable areas from the PDF's own links
const portrait = '/images/siddharth-portrait.png';
const portraitFront = '/images/portrait-front.webp';
const portraitBack = '/images/portrait-tone.webp';
const newPhoto = '/images/hero-front.webp'; // lightly muted, navy-toned to match the background
const baseLocation = 'Maryland, USA';
// Roles from the resume that I'm open to
const openRoles = ['Security Engineer', 'Penetration Tester', 'SOC Analyst', 'Cloud Security Engineer', 'DevSecOps Engineer', 'Application Security', 'Vulnerability Management', 'Incident Response'];
const homeTimeZone = 'America/New_York';
// Optional: paste your free Calendly or Cal.com link here (e.g. 'https://cal.com/siddharth/30min').
// When set, "Book a call" opens it. When empty, recruiters pick a slot and it emails you the request.
const calendlyUrl = '';
// Web3Forms access key: bookings, chat questions and ratings are emailed to you automatically.
// It can only send emails to your own inbox, so it is safe to keep in the code.
const notifyKey = '74cae2f4-e697-444f-b579-c57ace5ba1ac';
// Optional: drop a short video of you turning around at public/hero/turnaround.mp4
const turnaroundVideo = '/hero/turnaround.mp4';

const navigation = ['About', 'Edge', 'Focus', 'Skills', 'Projects', 'Lab', 'Experience', 'Recognition', 'Contact'];
const marquee = ['Splunk', 'Elastic Stack', 'Burp Suite', 'Metasploit', 'Nessus', 'Nmap', 'Wireshark', 'MITRE ATT&CK', 'AWS', 'Kubernetes', 'Docker', 'Terraform', 'GitHub Actions', 'Trivy', 'Python', 'PowerShell', 'Kali Linux', 'AWS Lambda'];

const roles = [
  { a: 'Security', b: 'Engineer', short: 'Security Engineer', p: 'Hardening enterprise systems, reviewing security controls and shrinking attack surfaces.' },
  { a: 'Penetration', b: 'Tester', short: 'Pentest Engineer', p: 'OWASP Top 10, Burp Suite, Metasploit and controlled exploitation with proof-of-concept validation.' },
  { a: 'SOC', b: 'Analyst', short: 'SOC Analyst', p: 'Splunk and ELK alert triage, log correlation, IOC analysis and MITRE ATT&CK mapping.' },
  { a: 'Cloud', b: 'Security', short: 'Cloud Security', p: 'AWS IAM, EKS, Kubernetes and Docker locked down with least privilege.' },
  { a: 'DevSecOps', b: 'Engineer', short: 'DevSecOps', p: 'Security built into CI/CD with Trivy, Bandit, Checkov and GitHub Actions.' },
  { a: 'Vulnerability', b: 'Management', short: 'Vuln Management', p: 'Assessments across 80+ enterprise assets, CVSS-based prioritization and verified remediation.' },
];

const focus = [
  { icon: Bug, title: 'Penetration Testing', description: 'Controlled exploitation of OWASP Top 10 flaws such as SQL injection, XSS, IDOR, SSTI and command injection, backed by proof-of-concept validation.', tags: ['Burp Suite', 'Metasploit', 'Nmap', 'Kali Linux', 'OWASP Top 10'] },
  { icon: ScanSearch, title: 'Vulnerability Management', description: 'Nmap and Nessus scanning, CVE-level reporting and CVSS-based prioritization, then verifying every fix with follow-up scans.', tags: ['Nessus', 'Nmap', 'CVSS', 'CVE Analysis', 'Remediation'] },
  { icon: Radar, title: 'Security Operations (SOC)', description: 'SIEM monitoring, alert triage, log correlation and IOC analysis, with findings mapped to MITRE ATT&CK and escalated cleanly.', tags: ['Splunk', 'Elastic Stack (ELK)', 'SIEM', 'MITRE ATT&CK', 'Threat Intelligence'] },
  { icon: Cloud, title: 'Cloud Security', description: 'Reviewing AWS IAM, security groups and network controls; hardening Kubernetes workloads with RBAC, NetworkPolicies and non-root containers.', tags: ['AWS', 'AWS EKS', 'IAM', 'Kubernetes', 'RBAC'] },
  { icon: GitBranch, title: 'DevSecOps & Automation', description: 'Shifting security left with automated scanning in CI/CD pipelines, infrastructure-as-code checks and container security.', tags: ['GitHub Actions', 'Trivy', 'Bandit', 'Checkov', 'Terraform', 'Docker'] },
  { icon: TerminalIcon, title: 'Security Automation', description: 'Python and PowerShell scripts that automate vulnerability assessments, log analysis and security reporting, cutting manual effort.', tags: ['Python', 'PowerShell', 'Bash', 'Security Automation', 'Reporting'] },
];

const skillTabs = ['All', 'Offense', 'Defense', 'AI Security', 'Cloud & DevSecOps', 'Data & Code', 'Tools'];
// project areas
const COMBINED = 'AI · Cloud · OffSec · AppSec';
const projTabs = ['All', 'AI Security', 'AppSec', 'Cloud Security', 'Offensive Security', 'DevSecOps', COMBINED];
// Proof lab demos and the areas each one shows
const labDemos: { t: string; d: string[]; c?: boolean }[] = [
  { t: 'Scan this site', d: ['AppSec'] },
  { t: 'SOC triage challenge', d: ['Defense & SOC'] },
  { t: 'KubeShield hardening', d: ['Cloud Security', 'DevSecOps'] },
  { t: 'RedForge attack chain', d: ['Offensive Security', 'AppSec'] },
  { t: 'Breach simulation', d: ['Defense & SOC'] },
  { t: 'Password vault', d: ['Offensive Security', 'AppSec'] },
  { t: 'What sites know', d: ['AppSec'] },
  { t: 'Try the hack', d: ['Offensive Security', 'AppSec'] },
  { t: 'Phishing analyzer', d: ['Defense & SOC'] },
  { t: 'Sigma rules', d: ['Defense & SOC'] },
  { t: 'Threat Twin', d: ['Offensive Security', 'Cloud Security', 'AppSec'] },
  { t: 'PromptDefense-Gateway', d: ['AI Security', 'AppSec'] },
  { t: 'CloudAttack-Chain', d: ['AI Security', 'Cloud Security', 'Offensive Security', 'AppSec'], c: true },
  { t: 'AgentTrust-Gateway', d: ['AI Security', 'Cloud Security', 'Offensive Security', 'AppSec', 'DevSecOps'], c: true },
  { t: 'SupplyChain-Sentinel', d: ['DevSecOps', 'AppSec', 'Cloud Security'] },
];
const labHints = [
  'Run a live check of the security headers this site sends',
  'Five alerts hit the queue: triage them in order',
  'Switch on controls and lock down a Kubernetes cluster',
  'Walk through a pentest end to end, stage by stage',
  'Watch a 7-second incident: spot, isolate, fix',
  'See how long a GPU rig needs to crack a password',
  'See the fingerprint any site can read from your browser',
  'Bypass a fake login, then switch on the fix',
  'Paste email headers and check them like a SOC analyst',
  'Run my Sigma detection rules against sample logs',
  'Apply defenses and watch attack paths to the vault close',
  'Test prompt injections against my LLM guardrail engine',
  'Play an AI-to-cloud attack and see where it gets stopped',
  'Watch my control plane catch tricked AI agent calls',
  'Stop an unsafe build before it reaches the cluster',
];
const labAreaTabs = ['All', 'AI Security', 'AppSec', 'Cloud Security', 'Offensive Security', 'DevSecOps', 'Defense & SOC', COMBINED];
// the combined tab lists only projects built to span every area (c = true)
const inProjTab = (d: string[], t: string, c?: boolean) => t === 'All' || (t === COMBINED ? !!c : d.includes(t));
const skills = [
  { name: 'AI & Agentic Security', dom: 'AI Security', items: ['AI Red Teaming', 'Adversarial AI', 'LLM Security Evaluation', 'Agentic Workflows', 'Multi-Agent Orchestration', 'LangGraph', 'LangChain', 'Ollama', 'Llama 3.2', 'MITRE ATLAS', 'Adversarial Emulation', 'Automated Security Validation'] },
  { name: 'Security Operations', dom: 'Defense', items: ['Splunk', 'Elastic Stack (ELK)', 'SIEM', 'SOC Monitoring', 'Incident Response', 'Alert Triage', 'Log Analysis', 'Log Correlation', 'IOC Analysis', 'Threat Intelligence', 'MITRE ATT&CK', 'Detection Tuning', 'Detection Engineering', 'Vulnerability Management', 'Security Monitoring'] },
  { name: 'Security Testing', dom: 'Offense', items: ['Application Security', 'Network Security', 'Access Control', 'Burp Suite', 'Metasploit', 'Nmap', 'Nessus', 'Wireshark', 'OWASP Top 10', 'Vulnerability Assessment', 'Penetration Testing', 'CVE', 'CVSS', 'Risk Assessment', 'Security Remediation'] },
  { name: 'Cloud & Infrastructure', dom: 'Cloud & DevSecOps', items: ['AWS', 'EC2', 'Lambda', 'S3', 'SQS', 'DynamoDB', 'IAM', 'EKS', 'ECS', 'Fargate', 'CloudWatch', 'CodeDeploy', 'Kubernetes', 'Docker', 'Linux (Ubuntu/Kali)', 'Git', 'AWS CLI', 'TCP/IP', 'DNS', 'HTTP/HTTPS', 'RBAC', 'Cloud Security', 'VPC', 'Least Privilege'] },
  { name: 'DevSecOps & Automation', dom: 'Cloud & DevSecOps', items: ['GitHub Actions', 'CI/CD Security', 'Trivy', 'Bandit', 'Checkov', 'pip-audit', 'Security Automation', 'Container Security', 'Terraform', 'Infrastructure as Code (IaC)', 'Security Hardening'] },
  { name: 'Programming & Scripting', dom: 'Data & Code', items: ['Python', 'Bash', 'PowerShell', 'Java', 'C', 'SQL', 'SQLite', 'FastAPI', 'REST APIs', 'Scikit-learn', 'Isolation Forest', 'ML Anomaly Detection', 'Security Telemetry'] },
  { name: 'Platforms & Tools', dom: 'Tools', items: ['Prometheus', 'Grafana', 'Next.js', 'TypeScript', 'Flask', 'Supabase', 'pytest'] },
];

const projects = [
  { number: '01', domains: ['Cloud Security', 'AppSec', 'DevSecOps'], tag: 'Kubernetes security / DevSecOps', title: 'KubeShield Enterprise', points: ['Deployed and hardened a three-replica Kubernetes app with RBAC, NetworkPolicies, non-root containers and least-privilege controls, monitored with Prometheus and Grafana.', 'Built a Next.js security dashboard with five scanners (Kubernetes, Docker, Terraform, AWS IAM, dependencies), security scoring, remediation reports and Supabase auth.', 'Automated CI/CD security checks with GitHub Actions, Trivy, Bandit, Checkov and pip-audit.'], stack: ['Kubernetes', 'Docker', 'AWS', 'Terraform', 'Next.js', 'Trivy', 'GitHub Actions'], live: 'https://kube-shield-enterprise.vercel.app', repo: 'https://github.com/S18-01/KubeShield-Enterprise',
    overview: 'An end-to-end Kubernetes security platform: a hardened workload running in the cluster, plus a dashboard that scans infrastructure and code for risk and tells you exactly what to fix.',
    highlights: [['3', 'replica hardened deployment'], ['5', 'security scanners'], ['5', 'CI security checks']],
    security: ['RBAC & least privilege', 'NetworkPolicies', 'Non-root containers', 'Security scoring', 'Remediation reports', 'Prometheus + Grafana'] },
  { number: '02', domains: ['Offensive Security', 'AppSec'], tag: 'Pen testing / Vuln assessment', title: 'RedForge X', points: ['Built a Dockerized pentest lab (Python, Flask, Kali Linux, Nmap, Burp Suite) for attack surface analysis and controlled exploitation of SQLi, XSS, IDOR, SSTI and command injection.', 'Created an automated assessment platform with CVSS risk scoring, PoC validation, security dashboards and PDF pentest reports.', 'Added remediation verification and regression testing with pytest, Docker and GitHub Actions.'], stack: ['Python', 'Flask', 'Next.js', 'TypeScript', 'Kali Linux', 'Burp Suite', 'CVSS'], live: 'https://redforge-x.vercel.app', repo: 'https://github.com/S18-01/RedForge-X', demo: '/threat-twin.html',
    overview: 'A penetration testing lab and an assessment platform in one: attack a deliberately vulnerable app in a safe, Dockerized environment, then score, report and verify the fixes.',
    highlights: [['5', 'vulnerability classes exploited'], ['CVSS', 'risk scoring'], ['PDF', 'pentest reports']],
    security: ['SQL injection', 'XSS', 'IDOR', 'SSTI', 'Command injection', 'PoC validation', 'Regression testing'] },
  { number: '03', domains: ['Cloud Security', 'DevSecOps'], tag: 'Cloud security / AWS · UMD', title: 'AWS Cloud Security & Infrastructure', points: ['Engineered an event-driven security monitoring pipeline with AWS EC2, Lambda, S3, SQS and DynamoDB that automates security log ingestion, threat detection and findings management.', 'Implemented cloud security controls and containerized deployments on EKS, ECS and Fargate with least-privilege IAM, CloudWatch monitoring and blue-green deployments through CodeDeploy and ALB.'], stack: ['AWS Lambda', 'EC2', 'S3', 'SQS', 'DynamoDB', 'EKS', 'ECS / Fargate', 'CloudWatch', 'CodeDeploy'], live: 'https://aws-detection-pipeline.vercel.app', repo: 'https://github.com/S18-01/AWS-Cloud-Security-Infrastructure',
    overview: 'Security monitoring built the cloud-native way: logs flow in automatically, threats are detected and findings are tracked, while workloads run on hardened EKS, ECS and Fargate with least-privilege IAM.',
    highlights: [['5', 'AWS services in the event pipeline'], ['3', 'container platforms: EKS, ECS, Fargate'], ['Blue-green', 'deployments via CodeDeploy']],
    security: ['Least-privilege IAM', 'Security log ingestion', 'Threat detection', 'Findings management', 'CloudWatch monitoring', 'Blue-green deploys'] },
  { number: '04', domains: ['AI Security'], tag: 'Machine learning / Security operations', title: 'Cyber Incident Classification', points: ['Built an ML triage model on Microsoft\'s GUIDE dataset (404,858 real Defender XDR incidents) that predicts the analyst\'s grade, true positive, benign positive or false positive, reaching macro-F1 0.671 against a 0.219 baseline.', 'Engineered 85 incident-level features from 3.75M evidence rows (alerts, detectors, MITRE techniques, entities, timing) with leakage controls: incidents never split, post-grading SOC action columns excluded.', 'Caught 68% of real attacks across 121,310 unseen incidents, with only 8% mistaken for false positives, and exported an explainable decision tree that runs in the browser with 100% agreement with scikit-learn.'], stack: ['Python', 'Scikit-learn', 'Pandas', 'Gradient boosting', 'MITRE ATT&CK', 'pytest'], live: 'https://cyber-incident-classification.vercel.app', repo: 'https://github.com/S18-01/Cyber-Incident-Classification',
    overview: 'Machine learning for SOC triage: trained on real Microsoft Defender XDR incidents graded by analysts, the model ranks a queue so real attacks are opened first, and every decision of the explainable model can be read rule by rule.',
    highlights: [['0.671', 'macro-F1 vs 0.219 baseline'], ['68%', 'real attacks caught'], ['404K', 'real incidents']],
    security: ['SOC alert triage', 'Feature engineering', 'Leakage controls', 'Explainable ML', 'MITRE ATT&CK context'] },
  { number: '05', domains: ['AppSec', 'Cloud Security'], tag: 'Identity security / Zero Trust', title: 'ZeroTrust-AuthGuard', points: ['Engineered a local enterprise identity security lab integrating SSO, MFA, FIDO2/WebAuthn, OAuth 2.0 PKCE, OIDC and JWT-based RBAC across five roles.', 'Developed an Isolation Forest fraud detection engine using 2,000 synthetic training samples and eight behavioral features; evaluated 257 synthetic security assessments.', 'Passed 25 automated tests, 7/7 live Keycloak checks and clean Bandit, pip-audit and npm audit scans; shipped a public site that runs the real risk engine and trained Isolation Forest in the browser, matching scikit-learn on 600/600 test points.'], stack: ['Keycloak', 'FastAPI', 'Python', 'Next.js', 'PostgreSQL', 'Scikit-learn', 'Docker', 'Terraform', 'Kubernetes'], live: 'https://authguard-zerotrust.vercel.app', repo: 'https://github.com/S18-01/ZeroTrust-AuthGuard',
    overview: 'An enterprise identity security lab combining adaptive authentication, synthetic identity assurance, fraud detection and advisory risk decisions. The public site runs the real risk engine and trained Isolation Forest in the browser; live Keycloak authentication runs locally.',
    highlights: [['257', 'synthetic assessments'], ['2,000', 'synthetic ML training samples'], ['25', 'automated tests passed'], ['7/7', 'live authentication checks']],
    security: ['IAM & SSO', 'MFA & WebAuthn', 'OAuth 2.0 PKCE / OIDC', 'JWT validation & RBAC', 'Synthetic identity assurance', 'Behavioral anomaly detection', 'Advisory risk adjudication'] },
  { number: '06', domains: ['AI Security', 'Offensive Security'], tag: 'Detection engineering / AI security', title: 'Adversarial Nexus', points: ['Built a detection-engineering lab that replays real-format Linux auth.log, Windows Security, AWS CloudTrail and LLM gateway logs through a LangGraph workflow of research, emulation and detection agents, with 7 MITRE ATT&CK and ATLAS-mapped rules corroborated by an Isolation Forest.', 'Reached 94.7% F1 with 0 false positives on 16 labelled log cases versus 42.9% for static thresholds, using sliding windows, distinct-account counting and median + MAD per-principal baselines; detected all 4 lab attacks across 520 replayed log records.', 'Added LLM analyst summaries (Llama 3.2 via Ollama, 6/6 policy tests) that treat log content as untrusted data; 37 automated tests and Bandit run on every push, and the public site replays each attack live.'], stack: ['Python', 'FastAPI', 'LangGraph', 'Scikit-learn', 'Ollama', 'Llama 3.2', 'SQLite', 'MITRE ATT&CK', 'MITRE ATLAS'], live: 'https://adversarial-nexus.vercel.app', repo: 'https://github.com/S18-01/Adversarial-Nexus',
    overview: 'A detection-engineering lab that asks, before an incident: if this technique showed up in my logs, would a rule fire, for the right reason? It replays realistic logs with normal activity mixed in, so rules are tested for false positives as well as hits. The public site replays each attack from the real engine output.',
    highlights: [['94.7%', 'F1 vs 42.9% static thresholds'], ['0', 'false positives'], ['4/4', 'lab attacks detected'], ['37', 'automated tests']],
    security: ['Detection engineering', 'MITRE ATT&CK / ATLAS', 'Log parsing & normalisation', 'Robust baselines (median + MAD)', 'Isolation Forest', 'LLM analyst with untrusted-input handling', 'False-positive testing'] },
  { number: '07', domains: ['AI Security', 'AppSec'], tag: 'LLM security gateway / OWASP LLM Top 10', title: 'PromptDefense-Gateway', points: ['Built an OpenAI-compatible security gateway that screens every LLM request and response, covering 6 OWASP LLM Top 10 risks: prompt injection, sensitive data disclosure, unsafe output, excessive agency, system prompt leakage and unbounded consumption.', 'Caught 79% of English prompt-injection attacks on a held-out set with 0 false positives (0/34), at under 0.1 ms per check, after decoding obfuscation such as base64, look-alike letters, invisible characters and Unicode tag smuggling.', 'Added output-side defenses that still hold when an attack slips past the input checks: a secret canary in the system prompt that blocks prompt leaks, removal of scripts, event handlers, javascript: links, iframes and data-stealing markdown images, per-caller rate limits and an OWASP-tagged audit log that stores hashes instead of full prompts; 21 automated tests run in CI.'], stack: ['Python', 'Flask', 'OpenAI API', 'OWASP LLM Top 10', 'Docker', 'GitHub Actions', 'pytest'], live: 'https://promptdefense-gateway.vercel.app', repo: 'https://github.com/S18-01/PromptDefense-Gateway',
    overview: 'A drop-in security layer for AI apps: change one line to route model calls through the gateway, and every message is checked for prompt injection, secrets, system prompt leaks, unsafe output and risky tool calls.',
    highlights: [['79%', 'English injections caught (held-out set)'], ['0%', 'false positives on normal prompts'], ['6', 'OWASP LLM Top 10 risks covered']],
    security: ['Prompt injection detection', 'Indirect (RAG) injection', 'Secret & PII redaction', 'System prompt canary', 'Tool-call policy', 'OWASP-tagged audit log'] },
  { number: '08', domains: ['AI Security', 'Cloud Security', 'Offensive Security', 'AppSec'], tag: 'AI-to-cloud attack lab / AWS', combo: true, title: 'CloudAttack-Chain', points: ['Built a deliberately vulnerable AI chatbot on AWS with Terraform and exploited it end to end: an indirect prompt injection made the AI agent fetch EC2 instance metadata (SSRF), leaking IAM credentials that escalated through an over-trusted role to a private S3 bucket.', 'Detected the breach from CloudTrail with a hunting script and a Sigma rule, then fixed every step (IMDSv2, least-privilege IAM, MFA-only role trust, SSRF guard, output redaction); 24 automated tests prove the attack works in lab mode and fails in secure mode.', 'Made the lab safe and cheap to run: Terraform locks access to the owner\'s IP, stores the model API key in SSM Parameter Store, auto-stops the instance and sets a cost budget, and the whole attack chain also runs offline in Docker Compose against a mock metadata service, so anyone can reproduce it without an AWS account.'], stack: ['AWS EC2', 'IAM', 'S3', 'CloudTrail', 'Terraform', 'Python', 'LLM agents', 'Sigma'], live: 'https://cloudattack-chain.vercel.app', repo: 'https://github.com/S18-01/CloudAttack-Chain',
    overview: 'One attack story from a chatbot prompt to a cloud data breach, then detected and fixed: AI security, AppSec, cloud and offensive work in a single lab.',
    highlights: [['5', 'stage attack chain, prompt to data'], ['24', 'automated attack and defense tests'], ['1', 'switch that applies every fix']],
    security: ['Prompt injection', 'SSRF', 'IMDSv1 to IMDSv2', 'IAM role chaining', 'CloudTrail detection', 'Terraform remediation'] },
  { number: '09', domains: ['AI Security', 'Cloud Security', 'Offensive Security', 'AppSec', 'DevSecOps'], combo: true, tag: 'Agent security control plane / AWS', title: 'AgentTrust-Gateway', points: ['Built a security control plane for AI agents: a policy gateway that checks every agent tool call before it runs, blocking internal-URL access (metadata service, private IPs, decimal/hex/IPv6-mapped tricks), secret and PII egress, out-of-scope data access, writable SQL and self-escalation, with single-use human approvals bound to the exact call.', 'Blocked 34/34 hijacked-agent tool calls with 0/16 normal calls wrongly blocked on a 50-case assessment suite, mapped to OWASP LLM Top 10 and MITRE ATLAS; every decision is written to a SHA-256 hash-chained audit log that detects edits and deletions.', 'Added an AWS posture scanner that scores each agent workload (admin roles, privilege escalation, public endpoints, IMDSv1, secrets in env vars, missing guardrails) through a read-only GitHub OIDC role, and a CI scanner that fails pull requests shipping unsafe agent configs, with SARIF output; 75 automated tests.'], stack: ['Python', 'Flask', 'AWS IAM', 'Terraform', 'GitHub OIDC', 'SARIF', 'OWASP LLM Top 10', 'MITRE ATLAS', 'pytest'], live: 'https://agenttrust-gateway.vercel.app', repo: 'https://github.com/S18-01/AgentTrust-Gateway',
    overview: 'AI agents now call real tools: databases, storage, Slack, EC2. When an agent is tricked by a poisoned document, it uses those tools against you. AgentTrust-Gateway puts a policy the agent cannot talk its way past between the agent and its tools, watches how agents are deployed in AWS, and stops unsafe agent configs before they merge.',
    highlights: [['34/34', 'hijacked calls blocked'], ['0/16', 'normal calls wrongly blocked'], ['75', 'automated tests'], ['3', 'layers: build, run, watch']],
    security: ['Policy-as-code tool gating', 'SSRF and metadata protection', 'Secret / PII egress control', 'Human-in-the-loop approvals', 'Hash-chained audit log', 'AWS agent posture scoring', 'CI config scanning + SARIF', 'GitHub OIDC, no stored keys'] },
  { number: '10', domains: ['DevSecOps', 'AppSec', 'Cloud Security'], tag: 'DevSecOps / Software supply chain', title: 'SupplyChain-Sentinel', points: ['Built a secure software supply chain in GitHub Actions: tests, Semgrep, gitleaks, Checkov and Trivy feed one policy-as-code release gate with owned, time-limited exceptions that block the pipeline when they expire; on its first run the gate blocked a real HIGH CVE in its own image (CVE-2025-47273, setuptools) until it was fixed.', 'Shipped only the exact image that was scanned, signed keylessly with Sigstore cosign through GitHub OIDC, with an SPDX SBOM attestation and SLSA build provenance; no signing keys exist to steal.', 'Enforced it in Kubernetes with Kyverno admission control that admits only images signed by this pipeline on main, by digest, under Pod Security restricted; every deploy spins up a cluster and proves an unsigned image and a tag-based deploy are refused, and reports DORA metrics.'], stack: ['GitHub Actions', 'Docker', 'Kubernetes', 'Kyverno', 'Sigstore cosign', 'SLSA', 'Semgrep', 'Trivy', 'Checkov', 'gitleaks', 'Python'], live: 'https://supplychain-sentinel-liart.vercel.app', repo: 'https://github.com/S18-01/SupplyChain-Sentinel',
    overview: 'Most breaches through the software supply chain come from something reaching production that nobody checked: a leaked key, a vulnerable package, an image built on a laptop. SupplyChain-Sentinel gives every change one road to production with a gate at each step, and makes Kubernetes refuse anything that did not take that road.',
    highlights: [['9', 'gates from commit to cluster'], ['1', 'real HIGH CVE caught on first run'], ['2', 'attacks proven refused on every deploy'], ['0', 'signing keys (keyless OIDC)']],
    security: ['Policy-as-code release gate', 'SAST, secrets, IaC, image scanning', 'Expiring risk exceptions', 'Keyless image signing', 'SBOM + SLSA provenance', 'Kyverno admission control', 'Pod Security restricted', 'DORA metrics'] },
];

const experience = [
  {
    role: 'Security Engineer', org: 'Cognizant', mark: 'C', place: 'Hyderabad, India', date: 'Jan 2023 – Dec 2024', length: '2 yrs', kind: 'Full-time', featured: true,
    points: [
      <>Strengthened enterprise <b>security posture</b> by reviewing access permissions, system configurations and network exposure, supporting <b>security controls</b> that <b>reduce attack surfaces</b>.</>,
      <>Ran vulnerability assessments across <b>80+ enterprise assets</b> with <b>Nmap and Nessus</b>, finding exposed services, vulnerable software and misconfigurations, and reporting <b>CVE details</b>.</>,
      <>Prioritized critical and high-risk vulnerabilities by <b>CVSS score, exploitability and business impact</b>, coordinating remediation with cross-functional teams.</>,
      <>Investigated security alerts in <b>Splunk and Elastic Stack (ELK)</b>, correlating event logs, network traffic and IOCs with <b>MITRE ATT&amp;CK</b> techniques to support threat detection and incident response.</>,
      <>Validated security fixes through <b>targeted rescans and configuration reviews</b>, tracking remediation <b>to closure</b> and documenting residual risk.</>,
      <>Engineered <b>Python and PowerShell scripts</b> that automate vulnerability assessments, log analysis and security reporting, <b>reducing manual effort</b>.</>,
    ],
    tools: ['Splunk', 'ELK', 'Nessus', 'Nmap', 'CVSS', 'MITRE ATT&CK', 'Python', 'PowerShell'],
  },
  {
    role: 'Cybersecurity Intern', org: 'Nestack Technologies', mark: 'NT', place: 'Hyderabad, India', date: 'May 2022 – Nov 2022', length: '7 mos', kind: 'Cloud & Network Security',
    points: [
      <>Reviewed <b>AWS IAM permissions, security groups and network access controls</b>, identifying <b>10+ security misconfigurations</b> and supporting least-privilege access.</>,
      <>Ran <b>Nmap network reconnaissance</b> to find exposed ports, unauthorized services and infrastructure weaknesses, supporting attack surface reduction.</>,
      <>Analyzed traffic in <b>Wireshark</b>, examining TCP/IP, DNS and HTTP/HTTPS communications to detect suspicious activity and network weaknesses.</>,
      <>Assessed <b>EC2 instances, S3 bucket permissions and VPC configurations</b> against cloud security best practices, flagging excessive privileges and public exposure.</>,
    ],
    tools: ['AWS IAM', 'EC2', 'S3', 'VPC', 'Nmap', 'Wireshark'],
  },
  {
    role: 'Cybersecurity Research Assistant', org: 'Guru Nanak Institutions Technical Campus', mark: 'GN', place: 'Hyderabad, India', date: 'Jun 2020 – Mar 2022', length: '1 yr 10 mos', kind: 'Security Research',
    points: [
      <>Examined <b>web application vulnerabilities and network security weaknesses</b> with Burp Suite, Nessus, Nmap and Wireshark in controlled research environments.</>,
      <>Ran security experiments on <b>OWASP Top 10</b> vulnerabilities, authentication weaknesses, insecure configurations and <b>access control</b> mechanisms.</>,
      <>Automated vulnerability scanning, network reconnaissance and security testing with <b>Python and Bash</b> scripts.</>,
      <>Documented research findings, vulnerability assessments, <b>risk classifications and recommended mitigations</b> in technical reports.</>,
    ],
    tools: ['Burp Suite', 'Nessus', 'Nmap', 'Wireshark', 'Python', 'Bash'],
  },
];

const strengths = [
  { icon: ShieldCheck, title: 'Offense and defense', text: 'I test like an attacker and respond like a defender: OWASP Top 10 exploitation with Burp Suite and Metasploit on one side, Splunk and ELK investigations mapped to MITRE ATT&CK on the other.', proof: 'Pentest labs · SOC alert triage' },
  { icon: Award, title: 'Enterprise-proven', text: 'At Cognizant I secured enterprise systems end to end: assessing 80+ assets with Nmap and Nessus, prioritizing by CVSS and business impact, coordinating remediation and verifying every fix.', proof: 'Security Engineer · 2 yrs full-time' },
  { icon: Cloud, title: 'Cloud and automation first', text: 'I harden Kubernetes and AWS with least privilege, build security into CI/CD so problems are caught before they ship, and script the repetitive work in Python and PowerShell.', proof: 'KubeShield Enterprise · AWS Cloud Security' },
  { icon: MessageCircle, title: 'Clear communicator', text: 'I write assessment reports engineers can act on, and as a research assistant I documented findings, risk classifications and mitigations in technical reports.', proof: 'Assessment reports · Research reports' },
];

const roleFit = [
  { role: 'Security Engineer', fit: [
    'Assessed 80+ enterprise assets with Nmap and Nessus at Cognizant, reported CVE details and validated fixes with targeted rescans',
    'Prioritized critical and high-risk findings by CVSS score, exploitability and business impact, then coordinated fixes with cross-functional teams',
    'Reduced attack surface across enterprise systems by reviewing access permissions, system configurations and network exposure',
    'Hardened cloud and infrastructure: found 10+ AWS IAM and network misconfigurations at Nestack; RBAC, NetworkPolicies and non-root containers in Kubernetes',
    'Built security into delivery with automated CI/CD scanning (Trivy, Bandit, Checkov, pip-audit), and recognized as Best Team Lead at Cognizant',
  ], tools: ['Nessus', 'Nmap', 'Burp Suite', 'Splunk', 'Elastic Stack (ELK)', 'Wireshark', 'AWS IAM', 'Kubernetes', 'Terraform', 'Python', 'Bash', 'Linux'], work: ['KubeShield Enterprise', 'RedForge X', 'AgentTrust-Gateway', 'CloudAttack-Chain'] },
  { role: 'Penetration Tester', fit: [
    'Runs full assessments end to end: reconnaissance, attack surface analysis, controlled exploitation and a clear remediation plan',
    'Exploited SQL injection, XSS, IDOR, SSTI and command injection in a Dockerized pentest lab, backed by proof-of-concept validation',
    'Scores every finding with CVSS and delivers PDF pentest reports that engineers can act on immediately',
    'Researched OWASP Top 10, authentication and access control weaknesses with Burp Suite, Nessus, Nmap and Wireshark as a research assistant',
    'Placed 3rd in a cybersecurity Capture the Flag (CTF) competition and hold the eCPPT penetration testing certification',
  ], tools: ['Burp Suite', 'Metasploit', 'Nmap', 'Kali Linux', 'Wireshark', 'OWASP Top 10', 'Python'], work: ['RedForge X', 'Adversarial Nexus', 'CloudAttack-Chain'] },
  { role: 'SOC Analyst', fit: [
    'Monitored and triaged security alerts in Splunk and Elastic Stack (ELK) at Cognizant, separating real threats from noise',
    'Investigated suspicious activity by correlating logs, network traffic and indicators of compromise (IOCs) to confirm scope and impact',
    'Mapped attacker behavior to MITRE ATT&CK techniques to guide response and improve detections',
    'Analyzed TCP/IP, DNS and HTTP/HTTPS traffic in Wireshark to detect suspicious activity and network weaknesses',
    'Built an event-driven AWS pipeline that automates security log ingestion, threat detection and findings management, and scripted log analysis in Python and PowerShell',
  ], tools: ['Splunk', 'Elastic Stack (ELK)', 'Wireshark', 'MITRE ATT&CK', 'Python', 'PowerShell', 'AWS Lambda'], work: ['AWS Cloud Security & Infrastructure', 'Adversarial Nexus', 'CloudAttack-Chain'] },
  { role: 'Cloud Security', fit: [
    'Found 10+ misconfigurations in AWS IAM permissions, security groups and network controls at Nestack, and assessed EC2, S3 and VPC setups',
    'Hardened a three-replica Kubernetes deployment with RBAC, NetworkPolicies, non-root containers and least-privilege controls',
    'Built scanners that catch misconfigurations across Kubernetes, Docker, Terraform and AWS IAM, with security scoring and remediation reports',
    'Shifted cloud security left by scanning Terraform and container images in CI/CD with Checkov and Trivy before anything deploys',
    'Built an event-driven AWS security monitoring pipeline (EC2, Lambda, S3, SQS, DynamoDB) and least-privilege deployments on EKS, ECS and Fargate',
  ], tools: ['AWS', 'Lambda', 'IAM', 'EKS', 'ECS', 'Fargate', 'CloudWatch', 'Kubernetes', 'Terraform'], work: ['KubeShield Enterprise', 'AWS Cloud Security & Infrastructure', 'AgentTrust-Gateway', 'ZeroTrust-AuthGuard', 'CloudAttack-Chain'] },
  { role: 'DevSecOps Engineer', fit: [
    'Automated CI/CD security checks with GitHub Actions, Trivy, Bandit, Checkov and pip-audit so vulnerabilities are caught before release',
    'Added remediation verification and regression testing to pipelines with pytest and Docker, so fixed issues stay fixed',
    'Scanned infrastructure-as-code (Terraform) and container images as part of every build',
    'Built a Next.js security dashboard with security scoring, remediation reports and Supabase authentication',
    'Deployed hardened Kubernetes workloads with RBAC, NetworkPolicies and non-root containers, monitored with Prometheus and Grafana',
  ], tools: ['GitHub Actions', 'Trivy', 'Bandit', 'Checkov', 'pip-audit', 'Terraform', 'Docker', 'Kubernetes'], work: ['SupplyChain-Sentinel', 'KubeShield Enterprise', 'AgentTrust-Gateway', 'RedForge X'] },
  { role: 'Application Security', fit: [
    'Deep OWASP Top 10 knowledge, tested hands-on with Burp Suite against real vulnerable applications',
    'Exploited and documented SQL injection, XSS, IDOR, SSTI and command injection with proof-of-concept validation',
    'Built an automated assessment platform with CVSS risk scoring, remediation tracking and regression tests that confirm fixes',
    'Integrated code and dependency scanning (Bandit, pip-audit) into CI/CD pipelines',
    'Researched authentication weaknesses, insecure configurations and access control flaws, documenting risk and mitigations in technical reports',
  ], tools: ['Burp Suite', 'OWASP Top 10', 'Bandit', 'pip-audit', 'Python', 'Flask', 'Next.js'], work: ['RedForge X', 'ZeroTrust-AuthGuard', 'PromptDefense-Gateway', 'AgentTrust-Gateway'] },
];

const achievements = [
  { title: '3rd Place · Cybersecurity CTF', detail: 'Applied penetration testing and vulnerability exploitation skills.', date: 'April 2022' },
  { title: '1st Place · Best Academic Project', detail: 'Recognized for technical innovation and project implementation.', date: 'December 2022' },
  { title: 'Best Team Lead · Cognizant', detail: 'Recognized for coordinating security operations and team performance.', date: 'Recognition' },
];

const certifications = [
  { title: 'Certified Professional Penetration Tester (eCPPT)', status: 'Certification' },
  { title: 'Google Cybersecurity Professional Certificate', status: 'Coursera' },
  { title: 'CompTIA Security+', status: 'In progress' },
  { title: 'AWS Certified Security – Specialty', status: 'In progress' },
];

const termLines: [string, string][] = [
  ['$ whoami', ''],
  ['siddharth muragundla — security & pentest engineer', 'b'],
  ['$ cat focus.txt', ''],
  ['> penetration testing · vulnerability management', ''],
  ['> soc operations · threat detection', ''],
  ['> cloud security · devsecops', ''],
  ['> security automation · python & powershell', ''],
  ['$ location --relocate', ''],
  ['maryland, usa · open to relocation', 'b'],
  ['$ status --availability', ''],
  ['✓ open to: security eng · pentest · soc · cloud sec · devsecops · appsec', 'g'],
];

/* ================= helpers ================= */
// Anti-abuse for everything that emails me (contact, bookings, chat, ratings):
// one send per 15 s, 5 per 10 min and 12 per day from a browser, with cleaned, length-capped fields.
const SEND_KEY = 'sm-sends';
function sendAllowed(): boolean {
  const now = Date.now();
  let log: number[] = [];
  try { log = JSON.parse(localStorage.getItem(SEND_KEY) || '[]').filter((t: unknown) => typeof t === 'number' && now - t < 864e5); } catch { /* storage blocked */ }
  if (log.some(t => now - t < 15e3) || log.filter(t => now - t < 6e5).length >= 5 || log.length >= 12) return false;
  log.push(now);
  try { localStorage.setItem(SEND_KEY, JSON.stringify(log)); } catch { /* storage blocked */ }
  return true;
}
const clean = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, max);
const EMAIL_OK = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9.-]{1,253}\.[a-z]{2,24}$/i;

async function notify(subject: string, fields: Record<string, string>, replyTo?: string) {
  if (!sendAllowed()) return false;
  subject = clean(subject, 140).replace(/[\r\n]+/g, ' ');
  const safe: Record<string, string> = {};
  for (const [k, v] of Object.entries(fields).slice(0, 20)) safe[clean(k, 60)] = clean(v, 4000);
  fields = safe;
  replyTo = replyTo && EMAIL_OK.test(replyTo.trim()) ? replyTo.trim() : undefined;
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: notifyKey, subject, from_name: 'Portfolio · siddharth-muragundla.vercel.app', ...(replyTo ? { email: replyTo } : {}), ...fields, 'Sent at': new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }) + ' ET' }),
    });
    const j = await res.json().catch(() => ({}));
    return res.ok && j.success !== false;
  } catch { return false; }
}
function bookingFields(b: Booking) {
  const l = bookingLinks(b);
  return { 'Meeting': `${l.t.label} (${l.t.len} min) · ${b.format === 'phone' ? 'Phone' : 'Video'}`, 'When': l.whenET, 'Name': b.name, 'Email': b.email, 'Company': b.company || '-', 'Role': b.role || '-', 'Phone': b.phone || '-', 'Notes': b.notes || '-', 'Add to my calendar': l.gcal.replace(`&add=${encodeURIComponent(email)}`, `&add=${encodeURIComponent(b.email)}`) };
}
const mailto = (subject: string, body: string) => `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  return now;
}
function homeTime(d: Date, seconds = false) {
  return d.toLocaleTimeString('en-US', { timeZone: homeTimeZone, hour: 'numeric', minute: '2-digit', ...(seconds ? { second: '2-digit' } : {}) });
}
function homeHour(d: Date) {
  return Number(new Intl.DateTimeFormat('en-US', { timeZone: homeTimeZone, hour: 'numeric', hourCycle: 'h23' }).format(d));
}
function replyStatus(d: Date) {
  const h = homeHour(d);
  return h >= 8 && h < 22 ? 'Online · usually replies within a few hours' : 'Away · replies next morning';
}
// Convert a wall-clock time in the home time zone to a real Date
function homeToDate(y: number, m: number, day: number, h: number, min: number) {
  const guess = Date.UTC(y, m, day, h, min);
  const asHome = new Date(new Date(guess).toLocaleString('en-US', { timeZone: homeTimeZone })).getTime();
  const asUtc = new Date(new Date(guess).toLocaleString('en-US', { timeZone: 'UTC' })).getTime();
  return new Date(guess - (asHome - asUtc));
}

/* ================= brand icons ================= */
const paths = {
  github: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  gmail: 'M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z',
};
function Brand({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return <svg className="bi" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={paths[name]} /></svg>;
}
function Social({ className = '' }: { className?: string }) {
  return (
    <div className={'social ' + className}>
      <a className="ml" href={`mailto:${email}`} aria-label="Email" title="Email"><Brand name="gmail" /></a>
      <a className="li" href={linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><Brand name="linkedin" /></a>
      <a className="gh" href={githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"><Brand name="github" /></a>
    </div>
  );
}

/* ================= pieces ================= */
function Terminal() {
  const ref = useRef<HTMLPreElement>(null);
  const [done, setDone] = useState<[string, string][]>([]);
  const [partial, setPartial] = useState<[string, string] | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout>;
    let li = 0, ci = 0;
    const type = () => {
      if (li >= termLines.length) { setPartial(null); return; }
      const [txt, c] = termLines[li];
      ci++;
      if (ci >= txt.length) { setDone(d => [...d, [txt, c]]); setPartial(null); li++; ci = 0; timer = setTimeout(type, 240); }
      else { setPartial([txt.slice(0, ci), c]); timer = setTimeout(type, 22); }
    };
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); type(); } });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer); };
  }, []);
  return (
    <pre ref={ref}>
      {done.map(([t, c], i) => <span key={i} className={c || undefined}>{t}{'\n'}</span>)}
      {partial && <span className={partial[1] || undefined}>{partial[0]}</span>}
      <span className="cursor" />
    </pre>
  );
}

function HireButton({ onClick, big }: { onClick: () => void; big?: boolean }) {
  return (
    <button className={'hire' + (big ? ' big' : '')} onClick={onClick} aria-haspopup="dialog">
      <span className="in"><span className="dot" />Hire me<span className="arr">→</span></span>
    </button>
  );
}

function splitWords(node: ReactNode, c: { i: number }): ReactNode {
  if (typeof node === 'string') return node.split(/(\s+)/).map((w, k) => (!w || /^\s+$/.test(w)) ? w : <span className="w" style={{ ['--i' as string]: c.i++ }} key={k}>{w}</span>);
  if (Array.isArray(node)) return node.map((x, k) => <Fragment key={k}>{splitWords(x, c)}</Fragment>);
  if (isValidElement(node)) return <span className="w" style={{ ['--i' as string]: c.i++ }}>{node}</span>;
  return node;
}

function SectionHead({ n, label, children, sub }: { n: string; label: string; children: ReactNode; sub?: string }) {
  return (
    <div className="sh reveal">
      <div className="sh-tag"><span className="sh-n">{n}</span>{label}</div>
      <h2>{splitWords(children, { i: 0 })}</h2>
      {sub && <p>{sub}</p>}
      <div className="sh-rule" />
    </div>
  );
}

function Spinner() {
  return (
    <div className="spin" role="img" aria-label={`Portrait of ${fullName}`}>
      <div className="burst" />
      <div className="face front"><img src="/images/hero-front.webp" alt="" draggable={false} /></div>
      <div className="face back"><img src="/images/hero-back.webp" alt="" draggable={false} /></div>
    </div>
  );
}

type Theme = 'dark' | 'light' | 'graphite';
function ThemeSwitch({ theme, setTheme }: { theme: Theme; setTheme: (t: Theme) => void }) {
  const opts: [Theme, ReactNode, string][] = [['dark', <Moon key="d" />, 'Midnight (dark)'], ['light', <Sun key="l" />, 'Light'], ['graphite', <Contrast key="g" />, 'Graphite']];
  return (
    <div className="themes" role="group" aria-label="Color theme">
      {opts.map(([t, icon, label]) => <button key={t} className={theme === t ? 'on' : ''} onClick={() => setTheme(t)} aria-label={label} aria-pressed={theme === t} title={label}>{icon}</button>)}
    </div>
  );
}

/* ---------- booking engine (shared by the scheduler and the chat) ---------- */
const callTypes = [
  { id: 'intro', label: 'Intro call', len: 15, desc: 'Quick hello and role overview' },
  { id: 'screen', label: 'Recruiter screen', len: 30, desc: 'Background, fit and next steps' },
  { id: 'tech', label: 'Technical interview', len: 45, desc: 'Deep dive into security skills' },
];
const formats = [
  { id: 'video', label: 'Video call', sub: 'Google Meet, Zoom or Teams' },
  { id: 'phone', label: 'Phone call', sub: 'Share your number and I\'ll call' },
];
type Day = { y: number; m: number; d: number; wd: string; key: string; label: string; short: string };
function bookableDays(n = 22): Day[] {
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: homeTimeZone, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' });
  const out: Day[] = [];
  let t = Date.now() + 864e5;
  while (out.length < n) {
    const p = Object.fromEntries(fmt.formatToParts(new Date(t)).map(x => [x.type, x.value]));
    if (p.weekday !== 'Sat' && p.weekday !== 'Sun') {
      const y = +p.year, m = +p.month - 1, d = +p.day, u = new Date(Date.UTC(y, m, d, 12));
      out.push({ y, m, d, wd: p.weekday, key: `${y}-${m}-${d}`, label: u.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }), short: u.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }) });
    }
    t += 864e5;
  }
  return out;
}
const slotTimes: [number, number][] = [];
for (let h = 10; h <= 16; h++) for (const mm of [0, 30]) if (!(h === 16 && mm === 30)) slotTimes.push([h, mm]);
const fmtTime = (d: Date, tz: string) => d.toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' });
const tzLabel = (tz: string) => tz.split('/').pop()!.replace(/_/g, ' ');
const getVisitorTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || homeTimeZone; } catch { return homeTimeZone; } };
type Booking = { type: string; format: string; day: Day; slot: number; name: string; email: string; company: string; role: string; phone: string; notes: string };
const enc = encodeURIComponent;
function bookingLinks(b: Booking) {
  const t = callTypes.find(c => c.id === b.type)!;
  const [h, mm] = slotTimes[b.slot];
  const start = homeToDate(b.day.y, b.day.m, b.day.d, h, mm);
  const end = new Date(start.getTime() + t.len * 60000);
  const z = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const whenET = `${b.day.label}, ${fmtTime(start, homeTimeZone)} ET`;
  const title = `${t.label}: ${b.name}${b.company ? ` (${b.company})` : ''} × ${fullName}`;
  const location = b.format === 'phone' ? (b.phone ? `Phone: ${b.phone}` : 'Phone call') : 'Video call (link to be shared)';
  const details = `${t.label} · ${t.len} min · ${b.format === 'phone' ? 'Phone call' : 'Video call'}\n\nWith: ${b.name}${b.role ? `, ${b.role}` : ''}${b.company ? ` at ${b.company}` : ''}\nEmail: ${b.email}${b.phone ? `\nPhone: ${b.phone}` : ''}${b.notes ? `\n\nNotes: ${b.notes}` : ''}\n\nBooked from ${fullName}'s portfolio.`;
  const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${enc(title)}&dates=${z(start)}/${z(end)}&details=${enc(details)}&location=${enc(location)}&add=${enc(email)}`;
  const outlook = `https://outlook.office.com/calendar/0/deeplink/compose?subject=${enc(title)}&startdt=${start.toISOString()}&enddt=${end.toISOString()}&body=${enc(details)}&location=${enc(location)}&to=${enc(email)}`;
  const mail = mailto(`Call request: ${t.label} · ${whenET}`, `Hi Siddharth,\n\nI'd like to book a ${t.len}-minute ${t.label.toLowerCase()}.\n\nWhen: ${whenET}\n${details}`);
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Siddharth Muragundla Portfolio//EN', 'METHOD:REQUEST', 'BEGIN:VEVENT', `UID:${start.getTime()}-${Math.random().toString(36).slice(2)}@portfolio`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(start)}`, `DTEND:${z(end)}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(details)}`, `LOCATION:${esc(location)}`, `ATTENDEE;CN=${fullName};RSVP=TRUE:mailto:${email}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return { t, start, end, whenET, gcal, outlook, mail, ics };
}
function downloadIcs(ics: string) {
  try {
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'call-with-siddharth.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  } catch { /* downloads blocked */ }
}
const validEmail = (s: string) => /^\S+@\S+\.\S+$/.test(s.trim());

/* ---------- schedule a call: 4-step wizard ---------- */
const stepNames = ['Meeting', 'Date & time', 'Your details', 'Confirm'];
function Schedule({ open, onClose }: { open: boolean; onClose: () => void }) {
  const days = useMemo(() => bookableDays(22), []);
  const months = useMemo(() => Array.from(new Set(days.map(d => `${d.y}-${d.m}`))).map(k => k.split('-').map(Number)), [days]);
  const [step, setStep] = useState(0);
  const [type, setType] = useState('screen');
  const [format, setFormat] = useState('video');
  const [dayKey, setDayKey] = useState(days[0].key);
  const [slot, setSlot] = useState<number | null>(null);
  const [mi, setMi] = useState(0);
  const [local, setLocal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', company: '', role: '', phone: '', notes: '' });
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [notified, setNotified] = useState<'idle' | 'sending' | 'ok' | 'fail'>('idle');
  const vtz = useMemo(getVisitorTz, []);
  const sameTz = vtz === homeTimeZone;
  const tz = local && !sameTz ? vtz : homeTimeZone;
  const day = days.find(d => d.key === dayKey) || days[0];
  const bookable = new Set(days.map(d => d.key));
  const [my, mm] = months[mi];
  const first = new Date(Date.UTC(my, mm, 1)).getUTCDay();
  const count = new Date(Date.UTC(my, mm + 1, 0)).getUTCDate();
  const slotDates = slotTimes.map(([h, m]) => homeToDate(day.y, day.m, day.d, h, m));
  const ct = callTypes.find(c => c.id === type)!;
  const booking: Booking | null = slot === null ? null : { type, format, day, slot, ...form };
  const links = booking && validEmail(form.email) && form.name.trim() ? bookingLinks(booking) : null;
  const reset = () => { setStep(0); setSlot(null); setDone(null); setErr(''); };
  const close = () => { onClose(); setTimeout(reset, 400); };
  const next = () => {
    if (step === 1 && slot === null) return setErr('Pick a time that works for you.');
    if (step === 2 && (!form.name.trim() || !validEmail(form.email))) return setErr('Add your name and a valid work email.');
    setErr('');
    if (step === 2 && booking) {
      const b = booking;
      setNotified('sending');
      notify(`📅 New call booking: ${b.name}${b.company ? ` (${b.company})` : ''}`, bookingFields(b), b.email).then(ok => setNotified(ok ? 'ok' : 'fail'));
    }
    setStep(s => Math.min(3, s + 1));
  };
  const act = (kind: string) => {
    if (!links) return;
    if (kind === 'ics') downloadIcs(links.ics);
    if (kind === 'mail') window.location.href = links.mail;
    setDone(kind);
  };
  return (
    <div className={'modal wiz' + (open ? ' on' : '')} role="dialog" aria-modal="true" aria-label="Schedule a call" aria-hidden={!open}>
      <div className="mh">
        <img src={portrait} alt="" />
        <div><b>Book a call with Siddharth</b><span>{ct.len} min · {format === 'phone' ? 'Phone' : 'Video'} · Eastern Time, {baseLocation}</span></div>
        <button className="hp-x" onClick={close} aria-label="Close"><X size={18} /></button>
      </div>
      <ol className="stepper">{stepNames.map((n, i) => <li key={n} className={i < step || done ? 'ok' : i === step ? 'cur' : ''}><i>{i < step || done ? <Check size={12} /> : i + 1}</i><span>{n}</span></li>)}</ol>
      {done ? (
        <div className="done">
          <div className="ok"><Check /></div>
          <h3>{done === 'gcal' || done === 'outlook' ? 'Almost there: save the event' : done === 'ics' ? 'Calendar invite downloaded' : 'Your request is ready to send'}</h3>
          <p>{done === 'gcal' || done === 'outlook' ? 'Your calendar opened in a new tab with me already invited. Hit Save and I\'ll get the invite instantly.' : done === 'ics' ? 'Open the file to add it to your calendar and send me the invite.' : 'Your email app should have opened with everything filled in. Just press send.'} I&apos;ll confirm by email. If anything doesn&apos;t open, write to <b>{email}</b>.</p>
          {links && <div className="sum-mini"><CalendarDays size={16} />{ct.label} · {links.whenET}</div>}
          <div className="row"><button className="btn ghost" onClick={() => setDone(null)}>Back to options</button><button className="btn light" onClick={close}>Done</button></div>
        </div>
      ) : (
        <>
          <div className="mb">
            {step === 0 && (<>
              <div><div className="lbl">What kind of call?</div>
                <div className="tcards">{callTypes.map(c => <button key={c.id} className={'tcard' + (type === c.id ? ' on' : '')} onClick={() => setType(c.id)}><b>{c.label}</b><span>{c.desc}</span><em><Clock size={13} />{c.len} min</em></button>)}</div>
              </div>
              <div><div className="lbl">How should we meet?</div>
                <div className="opts">{formats.map(f => <button key={f.id} className={'opt' + (format === f.id ? ' on' : '')} onClick={() => setFormat(f.id)}>{f.id === 'video' ? <Video size={15} /> : <Phone size={15} />} {f.label}<small>{f.sub}</small></button>)}</div>
              </div>
            </>)}
            {step === 1 && (
              <div className="pick">
                <div className="cal">
                  <div className="cal-h">
                    <button onClick={() => setMi(i => Math.max(0, i - 1))} disabled={mi === 0} aria-label="Previous month"><ChevronLeft size={16} /></button>
                    <b>{new Date(Date.UTC(my, mm, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</b>
                    <button onClick={() => setMi(i => Math.min(months.length - 1, i + 1))} disabled={mi === months.length - 1} aria-label="Next month"><ChevronRight size={16} /></button>
                  </div>
                  <div className="cal-g">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => <span key={i} className="wd">{w}</span>)}
                    {Array.from({ length: first }, (_, i) => <span key={'e' + i} />)}
                    {Array.from({ length: count }, (_, i) => { const k = `${my}-${mm}-${i + 1}`; const ok = bookable.has(k); return <button key={k} disabled={!ok} className={(ok ? 'av' : '') + (k === dayKey ? ' on' : '')} onClick={() => { setDayKey(k); setSlot(null); }}>{i + 1}</button>; })}
                  </div>
                  <div className="cal-f"><span className="dotav" />Available weekdays</div>
                </div>
                <div className="times">
                  <div className="lbl"><span>{day.label}</span>
                    {!sameTz && <span className="tzs"><button className={!local ? 'on' : ''} onClick={() => setLocal(false)}>ET</button><button className={local ? 'on' : ''} onClick={() => setLocal(true)}><Globe size={12} />{tzLabel(vtz)}</button></span>}
                  </div>
                  {[['Morning', (h: number) => h < 12], ['Afternoon', (h: number) => h >= 12]].map(([g, f]) => (
                    <div key={g as string}><div className="grp">{g as string}</div>
                      <div className="slots">{slotTimes.map(([h], i) => (f as (h: number) => boolean)(h) && <button key={i} className={'slot' + (slot === i ? ' on' : '')} onClick={() => setSlot(i)}>{fmtTime(slotDates[i], tz)}</button>)}</div>
                    </div>
                  ))}
                  <p className="tznote"><Globe size={12} />Times in {tz === homeTimeZone ? 'Eastern Time (ET)' : tzLabel(tz) + ' time'}{!sameTz && slot !== null && ` · ${fmtTime(slotDates[slot], tz === homeTimeZone ? vtz : homeTimeZone)} ${tz === homeTimeZone ? 'your time' : 'ET'}`}</p>
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="fields">
                <label className="fl"><span>Full name *</span><input className="inp" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoComplete="name" placeholder="Jane Smith" /></label>
                <label className="fl"><span>Work email *</span><input className="inp" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} autoComplete="email" placeholder="jane@company.com" /></label>
                <label className="fl"><span>Company</span><input className="inp" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} autoComplete="organization" placeholder="Company name" /></label>
                <label className="fl"><span>Your role</span><input className="inp" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="Technical Recruiter" /></label>
                {format === 'phone' && <label className="fl full"><span>Phone number</span><input className="inp" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} autoComplete="tel" placeholder="+1 (555) 000-0000" /></label>}
                <label className="fl full"><span>Role you&apos;re hiring for, or anything to prepare</span><textarea className="inp" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="e.g. Security Engineer II, AppSec team" /></label>
              </div>
            )}
            {step === 3 && links && (
              <div className="review">
                <div className="rv-card">
                  <div className="rc-row"><CalendarDays /><div><small>When</small><b>{links.whenET}</b>{!sameTz && <span>{fmtTime(links.start, vtz)} your time ({tzLabel(vtz)})</span>}</div></div>
                  <div className="rc-row"><Clock /><div><small>Meeting</small><b>{ct.label} · {ct.len} min</b><span>{format === 'phone' ? 'Phone call' : 'Video call: link shared in the invite'}</span></div></div>
                  <div className="rc-row"><User /><div><small>Booked by</small><b>{form.name}{form.company && ` · ${form.company}`}</b><span>{form.email}</span></div></div>
                  <div className="rc-row"><Send /><div><small>Invite goes to</small><b>{fullName}</b><span>{email}</span></div></div>
                </div>
                {notified === 'ok' && <div className="notified"><Check size={15} />Siddharth has been notified of your request. Adding it to your calendar sends the invite.</div>}
                <div className="lbl">Send the invite (pick one)</div>
                <div className="acts">
                  <a className="act pri" href={links.gcal} target="_blank" rel="noopener noreferrer" onClick={() => act('gcal')}><CalendarDays /><div><b>Add to Google Calendar</b><span>Invites me automatically · recommended</span></div></a>
                  <a className="act" href={links.outlook} target="_blank" rel="noopener noreferrer" onClick={() => act('outlook')}><CalendarDays /><div><b>Add to Outlook</b><span>Microsoft 365 calendar</span></div></a>
                  <button className="act" onClick={() => act('mail')}><Brand name="gmail" /><div><b>Send request by email</b><span>Opens your email app</span></div></button>
                  <button className="act" onClick={() => act('ics')}><Download /><div><b>Download invite (.ics)</b><span>Apple Calendar & others</span></div></button>
                </div>
              </div>
            )}
          </div>
          <div className="mf">
            <p>{err ? <span className="errt">{err}</span> : step === 1 && slot !== null ? <>{day.short} · <b>{fmtTime(slotDates[slot], homeTimeZone)} ET</b></> : step === 3 ? 'I\'ll confirm with a reply as soon as I see it.' : `Step ${step + 1} of 4`}</p>
            <div className="row">
              {step > 0 && <button className="btn ghost" onClick={() => { setErr(''); setStep(s => s - 1); }}><ChevronLeft size={16} />Back</button>}
              {step < 3 && <button className="btn light" onClick={next}>Continue<ChevronRight size={16} /></button>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- chat: smart assistant with in-chat booking ---------- */
type Chip = { label: string; action: string };
type CMsg = { id: number; from: 'bot' | 'me'; text?: string; card?: 'resume' | 'projects' | 'contact' | 'booking'; chips?: Chip[]; t: number; booking?: Booking };
type Mode = 'idle' | 'b-name' | 'b-email' | 'b-company';
const suggest: Chip[] = [
  { label: 'Book a call', action: 'book' }, { label: 'View resume', action: 'resume' }, { label: 'Skills', action: 'skills' },
  { label: 'Experience', action: 'experience' }, { label: 'Projects', action: 'projects' }, { label: 'Relocation', action: 'location' },
  { label: 'Availability', action: 'availability' }, { label: 'Certifications', action: 'certs' }, { label: 'Contact', action: 'contact' },
];
const intents: [RegExp, string][] = [
  [/\b(book|call|schedule|meet|meeting|interview|talk|chat live|zoom|phone)\b/i, 'book'],
  [/\b(resume|cv|pdf)\b/i, 'resume'],
  [/\b(visa|sponsor|sponsorship|authori[sz]ation|h-?1b|opt|cpt|green card|citizen)\b/i, 'auth'],
  [/\b(salary|pay|compensation|rate|ctc|expected)\b/i, 'salary'],
  [/\b(relocat|move|located|location|where|based|state|city)\w*/i, 'location'],
  [/\b(available|availability|start|join|notice|graduat|when can)\w*/i, 'availability'],
  [/\b(cert|ecppt|security\+|comptia|google)\w*/i, 'certs'],
  [/\b(project|github|built|build|kubeshield|redforge|zerotrust|authguard|nexus|promptwarden|guardrail|cirrus|kestrel|tollgate|promptdefense|cloudattack|agenttrust|supplychain|sentinel|devsecops|pipeline|portfolio work)\w*/i, 'projects'],
  [/\b(experience|work|job|cognizant|nestack|years|background|role)\w*/i, 'experience'],
  [/\b(skill|stack|tool|tech|know|splunk|aws|python|pentest|soc|cloud|ml|machine)\w*/i, 'skills'],
  [/\b(contact|email|mail|linkedin|reach)\b/i, 'contact'],
  [/\b(hiring|recruit|position|opening|opportunit|team)\w*/i, 'hiring'],
  [/\b(thank|thanks|thx|appreciate)\w*/i, 'thanks'],
  [/^(hi|hey|hello|yo|hola|good (morning|afternoon|evening))\b/i, 'greet'],
];
const answers: Record<string, { text: string; chips?: Chip[]; card?: CMsg['card'] }> = {
  hiring: { text: `Great to meet you! I'm open to full-time roles as a Security Engineer, Penetration Tester, SOC Analyst, Cloud Security Engineer or DevSecOps Engineer, as well as AppSec, vulnerability management and incident response.\n\n• 2 years full-time security engineering at Cognizant\n• M.Eng Cybersecurity, University of Maryland (Dec 2026)\n• Based in ${baseLocation}, open to relocation`, chips: [{ label: 'Book a call', action: 'book' }, { label: 'View resume', action: 'resume' }, { label: 'Skills', action: 'skills' }] },
  skills: { text: 'Here\'s my core toolkit:\n\n• Offense: Burp Suite, Metasploit, Nmap, Nessus, OWASP Top 10\n• Defense: Splunk, ELK, SIEM, MITRE ATT&CK, incident response\n• Cloud & DevSecOps: AWS, EKS, Kubernetes, Docker, Terraform, GitHub Actions, Trivy\n• Code & automation: Python, Bash, PowerShell, Java, C', chips: [{ label: 'Experience', action: 'experience' }, { label: 'Projects', action: 'projects' }, { label: 'Book a call', action: 'book' }] },
  experience: { text: '2 years of full-time security engineering, plus an internship and research:\n\n• Security Engineer, Cognizant (Jan 2023 – Dec 2024): assessed 80+ enterprise assets with Nessus/Nmap, Splunk & ELK investigations, MITRE ATT&CK mapping, Python & PowerShell automation\n• Cybersecurity Intern, Nestack (May – Nov 2022): found 10+ AWS IAM & network misconfigurations\n• Cybersecurity Research Assistant, GNITC (2020 – 2022): web app and network security research', chips: [{ label: 'Projects', action: 'projects' }, { label: 'View resume', action: 'resume' }, { label: 'Book a call', action: 'book' }] },
  projects: { text: 'A few things I\'ve built:', card: 'projects', chips: [{ label: 'Skills', action: 'skills' }, { label: 'Book a call', action: 'book' }] },
  location: { text: `I'm based in ${baseLocation} and open to relocating for the right role.`, chips: [{ label: 'Availability', action: 'availability' }, { label: 'Book a call', action: 'book' }] },
  availability: { text: 'I recently completed my M.Eng in Cybersecurity at UMD (December 2026) and I\'m open to full-time roles as a Security Engineer, Penetration Tester, SOC Analyst, Cloud Security or DevSecOps Engineer, plus AppSec, vulnerability management and incident response. Happy to talk through start dates on a call.', chips: [{ label: 'Book a call', action: 'book' }, { label: 'View resume', action: 'resume' }] },
  certs: { text: '• Certified Professional Penetration Tester (eCPPT)\n• Google Cybersecurity Professional Certificate\n• CompTIA Security+ (in progress)\n• AWS Certified Security – Specialty (in progress)', chips: [{ label: 'Skills', action: 'skills' }, { label: 'View resume', action: 'resume' }] },
  salary: { text: 'I\'d love to discuss compensation on a quick call so we can talk about the full role.', chips: [{ label: 'Book a call', action: 'book' }, { label: 'Email me', action: 'email' }] },
  auth: { text: 'Happy to go over work authorization details directly. A quick call or email is the fastest way.', chips: [{ label: 'Book a call', action: 'book' }, { label: 'Email me', action: 'email' }] },
  resume: { text: 'Here\'s my resume:', card: 'resume', chips: [{ label: 'Book a call', action: 'book' }, { label: 'Experience', action: 'experience' }] },
  contact: { text: 'You can reach me here:', card: 'contact', chips: [{ label: 'Book a call', action: 'book' }] },
  personal: { text: 'Nice to meet you! For personal messages, email or LinkedIn reach me fastest:', card: 'contact' },
  thanks: { text: 'Anytime! Anything else I can help with?', chips: suggest.slice(0, 4) },
  greet: { text: 'Hey! Ask me about my skills, experience or availability, or book a call.', chips: suggest.slice(0, 4) },
};

function Chat({ open, setOpen, onSchedule }: { open: boolean; setOpen: (o: boolean) => void; onSchedule: () => void }) {
  const now = useNow();
  const [msgs, setMsgs] = useState<CMsg[]>([]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const [mode, setMode] = useState<Mode>('idle');
  const [draft, setDraft] = useState<Partial<Booking>>({});
  const [pending, setPending] = useState('');
  const body = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const idRef = useRef(1);
  const days = useMemo(() => bookableDays(6), []);
  const vtz = useMemo(getVisitorTz, []);

  // restore this visit's conversation
  useEffect(() => {
    try { const s = sessionStorage.getItem('sm-chat'); if (s) { const m = JSON.parse(s) as CMsg[]; setMsgs(m); idRef.current = m.length + 1; } } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => { try { sessionStorage.setItem('sm-chat', JSON.stringify(msgs.map(m => ({ ...m, booking: undefined })))); } catch { /* */ } }, [msgs]);
  useEffect(() => { body.current?.scrollTo({ top: body.current.scrollHeight, behavior: 'smooth' }); }, [msgs, typing]);
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 350); }, [open]);

  const push = (m: Omit<CMsg, 'id' | 't'>) => setMsgs(list => [...list.map(x => ({ ...x, chips: undefined })), { ...m, id: idRef.current++, t: Date.now() }]);
  const bot = (items: Omit<CMsg, 'id' | 't' | 'from'>[]) => {
    setTyping(true);
    items.forEach((it, i) => setTimeout(() => { push({ from: 'bot', ...it }); if (i === items.length - 1) setTyping(false); }, 550 + i * 650));
  };
  useEffect(() => {
    if (open && msgs.length === 0) bot([
      { text: 'Hey, I\'m Siddharth 👋' },
      { text: `Security & pentest engineer based in ${baseLocation}, open to relocation. Ask me anything, or pick one:`, chips: [{ label: 'I\'m hiring', action: 'hiring' }, { label: 'Book a call', action: 'book' }, { label: 'View resume', action: 'resume' }, { label: 'Just saying hi', action: 'personal' }] },
    ]);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const startBooking = () => {
    if (calendlyUrl) { bot([{ text: 'Grab any open slot on my calendar:', chips: [{ label: 'Open booking page', action: 'calendly' }] }]); return; }
    setDraft({}); setMode('idle');
    bot([{ text: 'Let\'s find a time. What kind of call?', chips: callTypes.map(c => ({ label: `${c.label} · ${c.len} min`, action: 'bt:' + c.id })) }]);
  };
  const run = (action: string, label?: string) => {
    if (label) push({ from: 'me', text: label });
    if (action.startsWith('bt:')) { setDraft(d => ({ ...d, type: action.slice(3) })); bot([{ text: 'Video or phone?', chips: formats.map(f => ({ label: f.label, action: 'bf:' + f.id })) }]); return; }
    if (action.startsWith('bf:')) { setDraft(d => ({ ...d, format: action.slice(3) })); bot([{ text: 'Pick a day (Eastern Time):', chips: [...days.map(d => ({ label: d.short, action: 'bd:' + d.key })), { label: 'More dates…', action: 'wizard' }] }]); return; }
    if (action.startsWith('bd:')) {
      const day = days.find(d => d.key === action.slice(3))!;
      setDraft(d => ({ ...d, day }));
      bot([{ text: `What time on ${day.short}? (ET)`, chips: slotTimes.map(([h, m], i) => ({ label: fmtTime(homeToDate(day.y, day.m, day.d, h, m), homeTimeZone), action: 'bs:' + i })) }]);
      return;
    }
    if (action.startsWith('bs:')) { setDraft(d => ({ ...d, slot: +action.slice(3) })); setMode('b-name'); bot([{ text: 'Perfect. What\'s your name?' }]); return; }
    switch (action) {
      case 'book': return startBooking();
      case 'wizard': setOpen(false); onSchedule(); return;
      case 'calendly': window.open(calendlyUrl, '_blank', 'noopener'); return;
      case 'skip-company': return finishBooking('');
      case 'email': window.location.href = mailto('Hi Siddharth', 'Hi Siddharth,\n\n'); return;
      case 'send-pending': window.location.href = mailto('Message from your portfolio', pending); bot([{ text: 'Your email app should be open with your message. Press send and I\'ll get back to you soon!' }]); return;
      case 'transcript': return sendTranscript();
      case 'more': bot([{ text: 'What would you like to know?', chips: suggest }]); return;
      default: {
        const a = answers[action];
        if (a) bot([{ text: a.text, card: a.card, chips: a.chips }]);
      }
    }
  };
  const finishBooking = (company: string) => {
    const b = { ...draft, company, role: '', phone: '', notes: '' } as Booking;
    setDraft(b); setMode('idle');
    notify(`📅 New call booking (chat): ${b.name}${b.company ? ` (${b.company})` : ''}`, bookingFields(b), b.email);
    bot([{ text: 'Here\'s your call. I\'ve been notified, and adding it to your calendar sends me the invite:', card: 'booking', booking: b, chips: [{ label: 'Change time', action: 'book' }, { label: 'Ask something else', action: 'more' }] }]);
  };
  const send = () => {
    const t = text.trim();
    if (!t) return;
    setText('');
    push({ from: 'me', text: t });
    if (mode === 'b-name') { setDraft(d => ({ ...d, name: t })); setMode('b-email'); bot([{ text: `Thanks, ${t.split(' ')[0]}! What's your work email?` }]); return; }
    if (mode === 'b-email') {
      if (!validEmail(t)) { bot([{ text: 'Hmm, that doesn\'t look like an email. Could you check it?' }]); return; }
      setDraft(d => ({ ...d, email: t })); setMode('b-company'); bot([{ text: 'And your company? (optional)', chips: [{ label: 'Skip', action: 'skip-company' }] }]); return;
    }
    if (mode === 'b-company') return finishBooking(t);
    const hit = intents.find(([re]) => re.test(t));
    if (hit) return run(hit[1]);
    setPending(t);
    const who = draft.email ? `${draft.name || ''} <${draft.email}>` : 'Anonymous visitor';
    notify('💬 New question from your portfolio chat', { 'Question': t, 'From': who, 'Conversation': msgs.slice(-8).map(m => `${m.from === 'me' ? 'Visitor' : 'Bot'}: ${m.text || '[' + m.card + ']'}`).join('\n') }, draft.email);
    bot([{ text: 'Good question! I\'ve passed it to Siddharth. If you\'d like a reply, send it from your email too, or book a quick call:', chips: [{ label: 'Send to Siddharth', action: 'send-pending' }, { label: 'Book a call', action: 'book' }, { label: 'Ask something else', action: 'more' }] }]);
  };
  const sendTranscript = () => {
    const tr = msgs.map(m => `${m.from === 'me' ? 'Visitor' : 'Siddharth (auto)'} · ${new Date(m.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}: ${m.text || '[' + m.card + ']'}`).join('\n');
    window.location.href = mailto('Chat from your portfolio', tr);
  };
  const reset = () => { setMsgs([]); setMode('idle'); setDraft({}); try { sessionStorage.removeItem('sm-chat'); } catch { /* */ } setTimeout(() => bot([{ text: 'Fresh start! What can I help with?', chips: suggest.slice(0, 4) }]), 50); };

  const renderCard = (m: CMsg) => {
    if (m.card === 'resume') return <div className="ccard"><img className="thumb" src={resumePages[0]} alt="" /><div><b>{fullName} · Resume</b><span>2 pages · PDF</span><div className="crow"><a className="cbtn pri" href={resume}><FileText size={14} />View</a><a className="cbtn" href={resume} download="SiddharthMuragundla_Resume.pdf" data-raw><Download size={14} />Download</a></div></div></div>;
    if (m.card === 'projects') return <div className="ccard col">{projects.map(p => <a key={p.title} className="cproj" href={p.repo || p.live || '#projects'} target={p.repo || p.live ? '_blank' : undefined} rel="noopener noreferrer" onClick={() => { if (!p.repo && !p.live) setOpen(false); }}><b>{p.title}</b><span>{p.tag}</span></a>)}</div>;
    if (m.card === 'contact') return <div className="ccard col"><a className="cproj" href={`mailto:${email}`}><b><Brand name="gmail" size={14} /> Email</b><span>{email}</span></a><a className="cproj" href={linkedinUrl} target="_blank" rel="noopener noreferrer"><b><Brand name="linkedin" size={14} /> LinkedIn</b><span>linkedin.com/in/siddhum</span></a><a className="cproj" href={githubUrl} target="_blank" rel="noopener noreferrer"><b><Brand name="github" size={14} /> GitHub</b><span>github.com/S18-01</span></a></div>;
    if (m.card === 'booking') {
      const b = m.booking || (draft as Booking);
      if (!b || !b.day || b.slot === undefined || !b.email) return null;
      const l = bookingLinks(b);
      return (
        <div className="ccard col bk">
          <div className="bk-h"><CalendarDays size={16} /><div><b>{l.t.label} · {l.t.len} min</b><span>{l.whenET}{vtz !== homeTimeZone ? ` · ${fmtTime(l.start, vtz)} your time` : ''}</span></div></div>
          <div className="bk-w"><User size={14} />{b.name}{b.company ? ` · ${b.company}` : ''} · {b.format === 'phone' ? 'Phone' : 'Video'}</div>
          <a className="cbtn pri" href={l.gcal} target="_blank" rel="noopener noreferrer" onClick={() => bot([{ text: 'Your calendar opened with me invited. Hit Save and you\'re all set! 🙌' }])}><CalendarDays size={14} />Add to Google Calendar</a>
          <div className="crow">
            <a className="cbtn" href={l.outlook} target="_blank" rel="noopener noreferrer"><CalendarDays size={14} />Outlook</a>
            <button className="cbtn" onClick={() => { window.location.href = l.mail; }}><Brand name="gmail" size={14} />Email</button>
            <button className="cbtn" onClick={() => downloadIcs(l.ics)}><Download size={14} />.ics</button>
          </div>
        </div>
      );
    }
    return null;
  };
  const placeholder = mode === 'b-name' ? 'Your name…' : mode === 'b-email' ? 'you@company.com' : mode === 'b-company' ? 'Company name…' : 'Ask about skills, experience, availability…';
  const last = msgs[msgs.length - 1];
  // Click or tap anywhere outside the chat box to close it (but not inside popups the chat opened)
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t || boxRef.current?.contains(t) || t.closest('.chat-fab, .modal, .rv, .hp, .pal, .toast, .scrim')) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open, setOpen]);
  return (
    <>
      <button className={'chat-fab' + (open ? ' hide' : '')} onClick={() => setOpen(true)} aria-label="Open chat">
        <span className="av"><img src={portrait} alt="" /></span>
        <span className="t">Message me<small>{now ? `${homeTime(now)} ET · usually quick` : 'Usually replies quickly'}</small></span>
        <MessageCircle size={18} style={{ marginLeft: 2 }} />
      </button>
      <div ref={boxRef} className={'chat' + (open ? ' on' : '')} role="dialog" aria-label="Chat with Siddharth" aria-hidden={!open}>
        <div className="ch">
          <span className="cav"><img src={portrait} alt="" /></span>
          <div className="ch-id"><b>{fullName}</b><span className="st">{now ? `${replyStatus(now).split(' · ')[0]} · ${homeTime(now)} ET` : 'Online'}</span></div>
          <div className="ch-a">
            <button onClick={() => { setOpen(false); onSchedule(); }} aria-label="Book a call" title="Book a call"><CalendarDays size={16} /></button>
            <button onClick={sendTranscript} aria-label="Email this conversation" title="Email this conversation"><Send size={15} /></button>
            <button onClick={reset} aria-label="Restart chat" title="Restart chat"><RotateCcw size={15} /></button>
            <button onClick={() => setOpen(false)} aria-label="Close chat" title="Close"><X size={16} /></button>
          </div>
        </div>
        <div className="cb" ref={body}>
          <div className="cday">Today · replies are automated, I read everything you send</div>
          {msgs.map(m => (
            <div key={m.id} className={'mwrap ' + m.from}>
              {m.text && <div className={'msg ' + m.from}>{m.text}<time>{new Date(m.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}{m.from === 'me' && ' ✓✓'}</time></div>}
              {m.card && renderCard(m)}
              {m.chips && m === last && <div className="qr">{m.chips.map(c => <button key={c.action + c.label} onClick={() => run(c.action, c.label)}>{c.label}</button>)}</div>}
            </div>
          ))}
          {typing && <div className="typing"><i /><i /><i /></div>}
        </div>
        {mode === 'idle' && <div className="sug">{suggest.map(c => <button key={c.action} onClick={() => run(c.action, c.label)}>{c.label}</button>)}</div>}
        <form className="cf" onSubmit={e => { e.preventDefault(); send(); }}>
          <input ref={inputRef} className="inp" placeholder={placeholder} value={text} onChange={e => setText(e.target.value)} aria-label="Message" type={mode === 'b-email' ? 'email' : 'text'} />
          <button type="submit" aria-label="Send"><Send size={18} /></button>
        </form>
      </div>
    </>
  );
}

/* ---------- rating ---------- */
const rateLabels = ['', 'Needs work', 'Okay', 'Good', 'Great', 'Outstanding'];
function Rating() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(0);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  useEffect(() => {
    try { const s = localStorage.getItem('sm-rating'); if (s) { setScore(+s); setSent(true); } } catch { /* storage unavailable */ }
  }, []);
  const submit = () => {
    if (!score) return;
    try { localStorage.setItem('sm-rating', String(score)); } catch { /* storage unavailable */ }
    notify(`⭐ Portfolio rated ${score}/5`, { 'Rating': `${score}/5 (${rateLabels[score]})`, 'Comment': note || '-' });
    setSent(true);
  };
  const shown = hover || score;
  return (
    <div className="rate reveal">
      {sent ? (
        <div className="thanks">
          <div className="stars" aria-label={`You rated ${score} out of 5`}>{[1, 2, 3, 4, 5].map(i => <button key={i} className={i <= score ? 'on' : ''} disabled aria-hidden="true"><Star fill="currentColor" /></button>)}</div>
          <b>Thanks for rating!</b>
          <p>Your feedback means a lot. Want to tell me more? It goes straight to my inbox.</p>
          <div className="row">
            <a className="btn light" href={mailto(`Portfolio feedback: ${score}/5`, `Rating: ${score}/5 (${rateLabels[score]})\n\n${note}`)}><Send />Send feedback</a>
            <button className="btn ghost" onClick={() => { setSent(false); try { localStorage.removeItem('sm-rating'); } catch { /* */ } }}>Change rating</button>
          </div>
        </div>
      ) : (
        <>
          <h3>Rate this portfolio</h3>
          <p>How did it land? Your honest rating helps me improve.</p>
          <div className="stars" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map(i => <button key={i} role="radio" aria-checked={score === i} aria-label={`${i} star${i > 1 ? 's' : ''}`} className={i <= shown ? 'on' : ''} onMouseEnter={() => setHover(i)} onClick={() => setScore(i)}><Star fill="currentColor" /></button>)}
          </div>
          <div className="rlabel">{rateLabels[shown]}</div>
          <textarea className="inp" placeholder="What stood out, or what could be better? (optional)" value={note} onChange={e => setNote(e.target.value)} />
          <div className="row"><button className="btn light" onClick={submit} disabled={!score} style={{ opacity: score ? 1 : 0.5 }}><Star />Submit rating</button></div>
        </>
      )}
    </div>
  );
}

/* ---------- opening: secure access sequence (first visit of a session) ---------- */
const bootLog = ['Establishing encrypted TLS 1.3 session', `Verifying identity · ${fullName}`, 'Loading security profile & credentials', 'Access granted · welcome'];
function Boot({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState<'load' | 'granted' | 'reveal' | 'open'>('load');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const finished = useRef(false);
  const finish = (delay: number) => {
    if (finished.current) return;
    finished.current = true;
    setPhase('open');
    timers.current.push(setTimeout(onDone, delay));
  };
  useEffect(() => {
    if (document.documentElement.dataset.seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { onDone(); return; }
    let raf = 0;
    const start = performance.now(), dur = 1700;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      setPct(Math.round((1 - Math.pow(1 - k, 2.2)) * 100));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    timers.current.push(setTimeout(() => setPhase(p => (p === 'load' ? 'granted' : p)), 1800));
    timers.current.push(setTimeout(() => finish(800), 2500));
    return () => { cancelAnimationFrame(raf); timers.current.forEach(clearTimeout); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const C = 2 * Math.PI * 58;
  const granted = phase !== 'load';
  const stepAt = [0, 28, 60, 100];
  return (
    <div className={'boot' + (granted ? ' granted' : '') + (phase === 'open' ? ' boot-exit' : '')} onClick={() => finish(900)} aria-hidden="true">
      <div className="boot-grid" />
      <div className="boot-in">
        <div className="boot-load">
          <div className="core">
            <svg viewBox="0 0 150 150">
              <circle className="dash" cx="75" cy="75" r="72" />
              <circle className="ticks" cx="75" cy="75" r="66" />
              <circle className="trk" cx="75" cy="75" r="58" />
              <circle className="bar" cx="75" cy="75" r="58" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} />
            </svg>
            <div className="halo" />
            <div className="mono">{granted ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>}</div>
          </div>
          <div className="boot-who">{fullName}</div>
          <div className="pct">{granted ? 'ACCESS GRANTED' : `SECURING CONNECTION · ${String(pct).padStart(3, '0')}%`}</div>
          <ul className="log">
            {bootLog.map((l, i) => {
              const on = pct >= stepAt[i] || granted;
              const ok = i < 3 ? pct >= stepAt[i + 1] || granted : granted;
              return <li key={l} className={(on ? 'on' : '') + (ok ? ' ok' : '') + (i === 3 && granted ? ' final' : '')}><i>{ok ? '✓' : '·'}</i>{l}</li>;
            })}
          </ul>
        </div>
      </div>
      <div className="skip">Click anywhere to skip</div>
    </div>
  );
}

/* ---------- resume viewer ---------- */
function ResumeViewer({ open, onClose, onHire, onSchedule }: { open: boolean; onClose: () => void; onHire: () => void; onSchedule: () => void }) {
  const [zoom, setZoom] = useState(1);
  const [page, setPage] = useState(1);
  const pagesRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { setPage(1); pagesRef.current?.scrollTo({ top: 0 }); }
    return () => { document.body.style.overflow = ''; };
  }, [open]);
  const onScroll = () => {
    const el = pagesRef.current;
    if (!el) return;
    const kids = Array.from(el.querySelectorAll<HTMLElement>('.paper'));
    const mid = el.scrollTop + el.clientHeight * 0.35;
    let cur = 1;
    kids.forEach((k, i) => { if (k.offsetTop <= mid) cur = i + 1; });
    setPage(cur);
  };
  const z = (d: number) => setZoom(v => Math.min(1.6, Math.max(0.6, Math.round((v + d) * 10) / 10)));
  return (
    <div className={'rv' + (open ? ' on' : '')} role="dialog" aria-modal="true" aria-label="Resume" aria-hidden={!open} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="rv-top">
        <div className="rv-id"><img src={portrait} alt="" /><div><b>{fullName} · Resume</b><span>Security Engineer · Pentest · SOC · Cloud</span></div></div>
        <div className="rv-tools">
          <button onClick={() => z(-0.2)} aria-label="Zoom out"><ZoomOut /></button>
          <span>{Math.round(zoom * 100)}%</span>
          <button onClick={() => z(0.2)} aria-label="Zoom in"><ZoomIn /></button>
          <button onClick={() => setZoom(1)} aria-label="Fit to width">Fit</button>
          <span>Page {page}/{resumePages.length}</span>
        </div>
        <div className="rv-act">
          <a className="btn light" href={resume} download="SiddharthMuragundla_Resume.pdf" data-raw><Download /><span>Download PDF</span></a>
          <a className="btn ghost" href={resume} target="_blank" rel="noopener noreferrer" data-raw><ExternalLink /><span>Open</span></a>
          <button className="rv-x" onClick={onClose} aria-label="Close resume"><X size={18} /></button>
        </div>
      </div>
      <div className="rv-body">
        <aside className="rv-side">
          <div className="avail">Open to full-time roles</div>
          <div className="roles-mini">{openRoles.map(r => <span key={r}>{r}</span>)}</div>
          <div>
            <h4>At a glance</h4>
            <div className="rv-fact"><Award /><div><small>Experience</small><b>2 years full-time · Security Engineer</b></div></div>
            <div className="rv-fact"><GraduationCap /><div><small>Education</small><b>M.Eng Cybersecurity, UMD · Dec 2026</b><em className="rv-sub">B.Tech CS (Cybersecurity) · 2023</em></div></div>
            <div className="rv-fact"><MapPin /><div><small>Location</small><b>{baseLocation} · open to relocation</b></div></div>
            <div className="rv-fact"><ShieldCheck /><div><small>Certifications</small><b>eCPPT · Google Cybersecurity</b><em className="rv-sub">In progress: Security+ · AWS Security – Specialty</em></div></div>
          </div>
          <div>
            <h4>Core skills</h4>
            <div className="tags">{['Splunk', 'ELK', 'Burp Suite', 'Metasploit', 'Nessus', 'Nmap', 'MITRE ATT&CK', 'AWS', 'Kubernetes', 'Terraform', 'Python', 'PowerShell'].map(t => <span key={t}>{t}</span>)}</div>
          </div>
          <div className="btns">
            <HireButton onClick={() => { onClose(); onHire(); }} />
            <button className="btn call" onClick={() => { onClose(); onSchedule(); }}><CalendarDays />Book a call</button>
          </div>
        </aside>
        <div className="rv-pages" ref={pagesRef} onScroll={onScroll}>
          {resumePages.map((src, i) => (
            <div className="paper" key={src} style={{ width: `calc(min(100%, 820px) * ${zoom})` }}>
              <img src={src} alt={`Resume page ${i + 1}`} loading="eager" />
              {(resumeLinks[i] || []).map(k => (
                <a key={k.href} className="rv-link" href={k.href} onClick={k.href.includes('siddharth-muragundla.vercel.app') ? e => { e.preventDefault(); onClose(); window.scrollTo({ top: 0, behavior: 'smooth' }); } : undefined} target={k.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" data-raw aria-label={k.href.replace(/^(mailto:|tel:|https?:\/\/)/, '')} title={k.href.replace(/^(mailto:|tel:)/, '')} style={{ left: k.l + '%', top: k.t + '%', width: k.w + '%', height: k.h + '%' }} />
              ))}
              <span className="pn">{i + 1} / {resumePages.length}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- command palette (Ctrl/⌘ K) ---------- */
type Cmd = { group: string; label: string; hint?: string; icon: ReactNode; run: () => void };
function Palette({ open, onClose, cmds }: { open: boolean; onClose: () => void; cmds: Cmd[] }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) { setQ(''); setSel(0); setTimeout(() => inputRef.current?.focus(), 50); } }, [open]);
  const list = cmds.filter(c => (c.label + ' ' + c.group).toLowerCase().includes(q.toLowerCase()));
  const go = (c?: Cmd) => { if (!c) return; onClose(); setTimeout(c.run, 60); };
  let lastGroup = '';
  return (
    <div className={'pal-wrap' + (open ? ' on' : '')} onClick={e => { if (e.target === e.currentTarget) onClose(); }} aria-hidden={!open}>
      <div className="pal" role="dialog" aria-modal="true" aria-label="Quick actions">
        <div className="pal-in">
          <Search size={18} />
          <input ref={inputRef} value={q} placeholder="Jump to a section or action…" aria-label="Search actions"
            onChange={e => { setQ(e.target.value); setSel(0); }}
            onKeyDown={e => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel(i => Math.min(list.length - 1, i + 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel(i => Math.max(0, i - 1)); }
              if (e.key === 'Enter') { e.preventDefault(); go(list[sel]); }
              if (e.key === 'Escape') onClose();
            }} />
          <kbd>Esc</kbd>
        </div>
        <div className="pal-list">
          {list.length === 0 && <div className="pal-empty">No matches. Try “resume” or “call”.</div>}
          {list.map((c, i) => {
            const head = c.group !== lastGroup; lastGroup = c.group;
            return (
              <div key={c.group + c.label}>
                {head && <div className="pal-g">{c.group}</div>}
                <button className={'pal-i' + (i === sel ? ' on' : '')} onMouseEnter={() => setSel(i)} onClick={() => go(c)}>
                  <span className="pi">{c.icon}</span><span className="pl">{c.label}</span>{c.hint && <span className="ph">{c.hint}</span>}{i === sel && <CornerDownLeft size={14} className="pe" />}
                </button>
              </div>
            );
          })}
        </div>
        <div className="pal-f"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> select</span><span><kbd>Ctrl</kbd><kbd>K</kbd> toggle</span></div>
      </div>
    </div>
  );
}

/* ---------- music player: real music via Spotify embeds (never autoplays) ---------- */
// Swap these for your own Spotify playlists: open a playlist > Share > Copy link, and paste the ID after /playlist/
const playlists = [
  { name: 'Lo-fi focus', id: '37i9dQZF1DWWQRwui0ExPn' },
  { name: 'Deep focus', id: '37i9dQZF1DWZeKCadgRdKQ' },
  { name: 'Chill hits', id: '37i9dQZF1DX4WYpdgoIcn6' },
];
function MusicPlayer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [pi, setPi] = useState(0);
  useEffect(() => { if (open) setLoaded(true); }, [open]);
  return (
    <div className={'player' + (open ? ' on' : '')} role="dialog" aria-label="Music player" aria-hidden={!open}>
      <div className="player-h">
        <span className="pic"><Music size={18} /></span>
        <div><b>Listen while you browse</b><span>Real music via Spotify · nothing plays until you press play</span></div>
        <button onClick={onClose} aria-label="Close music player"><X size={16} /></button>
      </div>
      <div className="player-tabs">{playlists.map((p, i) => <button key={p.id} className={i === pi ? 'on' : ''} onClick={() => setPi(i)}>{p.name}</button>)}</div>
      {loaded && <iframe key={playlists[pi].id} title={`Spotify playlist: ${playlists[pi].name}`} src={`https://open.spotify.com/embed/playlist/${playlists[pi].id}?utm_source=generator&theme=0`} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />}
      <p>Log in to Spotify in this browser for full tracks; otherwise Spotify plays previews.</p>
    </div>
  );
}

function KeyHint() {
  const [mac, setMac] = useState(true);
  useEffect(() => { setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)); }, []);
  return <kbd>{mac ? '⌘K' : 'Ctrl K'}</kbd>;
}

/* ---------- RedForge X Threat Twin, shown inside the portfolio ---------- */
function TwinOverlay({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Esc closes only this layer, so an open case study underneath stays open
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); onClose(); } };
    const msg = (e: MessageEvent) => { if (e.origin === location.origin && e.data && e.data.source === 'redforge-threat-twin-v3' && e.data.close) onClose(); };
    window.addEventListener('keydown', key, true);
    window.addEventListener('message', msg);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', key, true); window.removeEventListener('message', msg); };
  }, [onClose]);
  return (
    <div className="twin-wrap" role="dialog" aria-modal="true" aria-label="RedForge X Threat Twin" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="twin-box">
        <div className="twin-bar"><span><Layers size={15} />RedForge X · Threat Twin<em>Simulation · sample data</em></span><button className="hp-x" onClick={onClose} aria-label="Close Threat Twin"><X size={18} /></button></div>
        <iframe src="/threat-twin.html" title="RedForge X Threat Twin, interactive simulation with sample data" />
      </div>
    </div>
  );
}

/* ---------- project case study ---------- */
type Project = (typeof projects)[number];
function CaseStudy({ idx, onClose, onNav, onSchedule, onTwin }: { idx: number | null; onClose: () => void; onNav: (i: number) => void; onSchedule: () => void; onTwin: () => void }) {
  const open = idx !== null;
  const p: Project = projects[idx ?? 0];
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);
  return (
    <div className={'cs-wrap' + (open ? ' on' : '')} onClick={e => { if (e.target === e.currentTarget) onClose(); }} aria-hidden={!open}>
      <article className="cs" role="dialog" aria-modal="true" aria-label={p.title + ' case study'} key={p.title}>
        <header className="cs-h">
          <div className="cs-tag"><Layers size={14} />Case study {p.number} · {p.tag}</div>
          <button className="hp-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
          <h3>{p.title}</h3>
          <p>{p.overview}</p>
          <div className="cs-links">
            {p.live && <a className="btn light" href={p.live} target="_blank" rel="noopener noreferrer"><ExternalLink />Live project</a>}
            {p.repo && <a className="btn ghost" href={p.repo} target="_blank" rel="noopener noreferrer"><Brand name="github" size={16} />Source code</a>}
            {'demo' in p && p.demo && <a className="btn call" href={p.demo} onClick={e => { e.preventDefault(); onTwin(); }}><Layers size={16} />Open the interactive Threat Twin</a>}
            {!p.live && !p.repo && !('demo' in p && p.demo) && <span className="chip">More details on request</span>}
          </div>
        </header>
        <div className="cs-stats">{p.highlights.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
        <ArchFlow title={p.title} />
        <div className="cs-body">
          <section><h4>What I built</h4><ul>{p.points.map((x, i) => <li key={i}>{x}</li>)}</ul></section>
          <section><h4>Security coverage</h4><div className="tags">{p.security.map(x => <span key={x}>{x}</span>)}</div>
            <h4 style={{ marginTop: 22 }}>Tech stack</h4><div className="pills">{p.stack.map(x => <span className="pill" key={x}>{x}</span>)}</div></section>
        </div>
        <footer className="cs-f">
          <button className="btn ghost" onClick={() => onNav(((idx ?? 0) + projects.length - 1) % projects.length)}><ChevronLeft size={16} />{projects[((idx ?? 0) + projects.length - 1) % projects.length].title}</button>
          <button className="btn call" onClick={() => { onClose(); onSchedule(); }}><CalendarDays />Discuss this project</button>
          <button className="btn ghost" onClick={() => onNav(((idx ?? 0) + 1) % projects.length)}>{projects[((idx ?? 0) + 1) % projects.length].title}<ChevronRight size={16} /></button>
        </footer>
      </article>
    </div>
  );
}

/* ---------- cursor glow (desktop only) ---------- */
function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY; if (ref.current) ref.current.style.opacity = '1'; };
    const loop = () => { cx += (x - cx) * 0.12; cy += (y - cy) * 0.12; if (ref.current) ref.current.style.transform = `translate(${cx - 300}px, ${cy - 300}px)`; raf = requestAnimationFrame(loop); };
    window.addEventListener('pointermove', move, { passive: true }); raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  return <div className="cglow" ref={ref} aria-hidden="true" />;
}

/* ---------- count-up numbers ---------- */
function CountUp({ to, decimals = 0, suffix = '' }: { to: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1200); setV(to * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{v.toFixed(decimals)}{suffix}</span>;
}

/* ---------- About: pop-out portrait (head breaks out of a lit glass arch; gentle mouse parallax) ---------- */
function ProfileVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: ReactPointerEvent) => {
    const el = ref.current; if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--mx', x.toFixed(3)); el.style.setProperty('--my', y.toFixed(3));
  };
  const leave = () => { ref.current?.style.setProperty('--mx', '0'); ref.current?.style.setProperty('--my', '0'); };
  return (
    <div className="pv">
      <div className="pv-stage2" ref={ref} onPointerMove={move} onPointerLeave={leave}>
        <div className="pv-arch">
          <div className="pv-spot" />
          <div className="pv-grid" />
          <div className="pv-floor" />
          <span className="pv-ver">SEC · ENG</span>
        </div>
        <img className="pv-pop" src={newPhoto} alt={fullName} draggable={false} />
        <div className="pv-beam" />
      </div>
      <div className="pv-meta">
        <div className="pv-name"><b>Siddharth Muragundla</b><span>Security Engineer · Maryland, USA</span></div>
        <div className="pv-status"><span className="sd" />Open to work · Relocation ✓</div>
      </div>
    </div>
  );
}

/* ---------- role fit: recruiters pick a role, see the matching evidence ---------- */
function RoleFit({ onCase, onSchedule }: { onCase: (title: string) => void; onSchedule: () => void }) {
  const [i, setI] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const r = roleFit[i];
  // show every point; no inner scroll box, so the page always scrolls freely
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const size = () => { el.style.maxHeight = ''; setAtEnd(true); };
    size();
    const ro = new ResizeObserver(size); ro.observe(el);
    return () => ro.disconnect();
  }, [i]);
  return (
    <div className="fit reveal">
      <div className="fit-h">
        <div><span className="fit-k"><i />Role match</span><b>Hiring for Security, Pentest, SOC, Cloud or DevSecOps?</b><span>Pick the role and see exactly how my experience matches, then book a time to talk.</span></div>
        <div className="fit-acts"><a className="btn ghost" href={resume}><FileText />View resume</a></div>
      </div>
      <div className="fit-tabs" role="tablist" aria-label="Role">{roleFit.map((x, k) => <button key={x.role} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => setI(k)}>{x.role}</button>)}</div>
      <div className="fit-body" key={r.role}>
        <div className="fit-main">
          <div className="fit-t"><Target size={18} />Why I fit: {r.role}</div>
          <div className={'fit-scroll' + (atEnd ? ' end' : '')} ref={listRef} onScroll={e => { const el = e.currentTarget; setAtEnd(el.scrollTop + el.clientHeight >= el.scrollHeight - 6); }}>
            <ul>{r.fit.map(f => <li key={f}><Check size={15} />{f}</li>)}</ul>
          </div>
          {!atEnd && <div className="fit-more">Scroll for more ↓</div>}
        </div>
        <div className="fit-side">
          <small>Tools for this role</small>
          <div className="tags">{r.tools.map(t => <span key={t}>{t}</span>)}</div>
          <small>Related work</small>
          <div className="fit-work">{r.work.map(w => <button key={w} onClick={() => onCase(w)}><Layers size={14} />{w}<ArrowRight size={14} /></button>)}</div>
          <button className="fit-talk" onClick={onSchedule}><CalendarDays size={15} />Talk about the {r.role} role<ArrowRight size={14} /></button>
        </div>
      </div>
    </div>
  );
}

/* ---------- save contact (vCard) + share ---------- */
function saveContact() {
  const v = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${fullName}`, 'N:Muragundla;Siddharth;;;', 'TITLE:Security Engineer · Pentest · SOC · Cloud', `EMAIL;TYPE=INTERNET:${email}`, 'ADR;TYPE=HOME:;;;;Maryland;;USA', `URL:${linkedinUrl}`, `X-SOCIALPROFILE;TYPE=github:${githubUrl}`, 'NOTE:Open to full-time roles · Open to relocation', 'END:VCARD'].join('\r\n');
  try {
    const url = URL.createObjectURL(new Blob([v], { type: 'text/vcard' }));
    const a = document.createElement('a'); a.href = url; a.download = 'Siddharth-Muragundla.vcf';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  } catch { /* downloads blocked */ }
}
async function sharePortfolio(toast: (m: string) => void) {
  const data = { title: `${fullName} · Security Engineer`, text: 'Security Engineer · Pentest · SOC · Cloud · DevSecOps', url: window.location.href };
  try {
    if (navigator.share) { await navigator.share(data); return; }
    await navigator.clipboard.writeText(data.url); toast('Portfolio link copied');
  } catch { /* cancelled or blocked */ }
}

/* ================= page ================= */
export default function Home() {
  const now = useNow();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hireOpen, setHireOpen] = useState(false);
  const [schedOpen, setSchedOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [palOpen, setPalOpen] = useState(false);
  const [introOn, setIntroOn] = useState(true);
  const [introReplay, setIntroReplay] = useState(false);
  const [pillOn, setPillOn] = useState(true);
  const [pillTop, setPillTop] = useState(110);
  useEffect(() => {
    const upd = () => {
      const nav = document.querySelector('header.nav'); if (nav) setPillTop(Math.round(nav.getBoundingClientRect().bottom + 14));
      setPillOn(window.scrollY < window.innerHeight * 0.6);
    };
    upd(); window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
    return () => { window.removeEventListener('scroll', upd); window.removeEventListener('resize', upd); };
  }, []);
  const [booted, setBooted] = useState(false);
  const [caseIdx, setCaseIdx] = useState<number | null>(null);
  const [skillTab, setSkillTab] = useState('All');
  const [projTab, setProjTab] = useState('All');
  const [labTab, setLabTab] = useState(0);
  const [labOpen, setLabOpen] = useState(false);
  const [labArea, setLabArea] = useState('All');
  const [recOpen, setRecOpen] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle('rec-open', recOpen); }, [recOpen]);
  const [aboutMode, setAboutMode] = useState<'photo' | 'badge' | 'particles'>('photo');
  const [toastMsg, setToastMsg] = useState('');
  const [musicOpen, setMusicOpen] = useState(false);
  const toastT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toast = (m: string) => { setToastMsg(m); if (toastT.current) clearTimeout(toastT.current); toastT.current = setTimeout(() => setToastMsg(''), 2200); };
  const [showTop, setShowTop] = useState(false);
  const [twinOpen, setTwinOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState(0);
  const [fading, setFading] = useState(false);
  const [videoOk, setVideoOk] = useState(false);
  const [deg, setDeg] = useState(0);
  const [spinAuto, setSpinAuto] = useState(false);
  const spinAutoRef = useRef(false);
  useEffect(() => { spinAutoRef.current = spinAuto; }, [spinAuto]);
  const [theme, setThemeState] = useState<Theme>('dark');
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const linksRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState('home');
  const [ind, setInd] = useState({ x: 0, w: 0, on: false });

  // Ctrl/⌘ K opens quick actions; back-to-top appears after the hero
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalOpen(o => !o); } };
    const onScroll = () => setShowTop(window.scrollY > (heroRef.current?.offsetHeight || 1200));
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { document.removeEventListener('keydown', onKey); window.removeEventListener('scroll', onScroll); };
  }, []);

  // After the opening, greet visitors once per session with a small bubble (never covers the hero)
  // Returning visitors this session skip the opening (marked before paint by the layout script, so nothing flashes)
  useEffect(() => { if (document.documentElement.dataset.seen) setBooted(true); }, []);

  useEffect(() => {
    if (!booted) return;
    const t = setTimeout(() => {
      try { if (sessionStorage.getItem('sm-greeted')) return; sessionStorage.setItem('sm-greeted', '1'); } catch { /* storage unavailable */ }
      // wait until the visitor scrolls past the hero, so the hero and its buttons stay fully visible
      const onScroll = () => {
        const hero = heroRef.current;
        if (hero && window.scrollY > hero.offsetHeight - window.innerHeight * 0.6) { setTeaser(true); window.removeEventListener('scroll', onScroll); }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
    }, 1600);
    return () => clearTimeout(t);
  }, [booted]);

  // Every resume link opens the viewer (links marked data-raw open the PDF itself)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.(`a[href="${resume}"]`);
      if (!a || a.hasAttribute('data-raw')) return;
      e.preventDefault();
      setHireOpen(false);
      setResumeOpen(true);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Theme: restore saved choice, apply to <html>
  useEffect(() => {
    const cur = document.documentElement.dataset.theme as Theme | undefined;
    if (cur === 'light' || cur === 'graphite' || cur === 'dark') setThemeState(cur);
  }, []);
  const setTheme = (t: Theme) => {
    setThemeState(t);
    toast(`${t === 'dark' ? 'Midnight' : t === 'light' ? 'Light' : 'Graphite'} theme`);
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('sm-theme', t); } catch { /* storage unavailable */ }
  };

  // Scrollspy + page progress
  useEffect(() => {
    const ids = ['home', ...navigation.map(n => n.toLowerCase())];
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      navRef.current?.style.setProperty('--sp', (h > 0 ? (window.scrollY / h) * 100 : 0).toFixed(2) + '%');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, []);
  useEffect(() => {
    const place = () => {
      const a = linksRef.current?.querySelector<HTMLAnchorElement>(`a[href="#${active}"]`);
      setInd(a ? { x: a.offsetLeft, w: a.offsetWidth, on: true } : i => ({ ...i, on: false }));
    };
    place();
    // re-measure when fonts finish loading or the menu changes size, so the highlight always fits the text
    const ro = new ResizeObserver(place);
    if (linksRef.current) { ro.observe(linksRef.current); linksRef.current.querySelectorAll('a').forEach(el => ro.observe(el)); }
    document.fonts?.ready.then(place).catch(() => {});
    window.addEventListener('resize', place);
    return () => { ro.disconnect(); window.removeEventListener('resize', place); };
  }, [active]);

  // Menu fit: if the links don't fit beside the logo and buttons (wide fonts, zoom, small laptops),
  // first hide the name under the logo, then switch to the menu button. Measured with the real fonts.
  useEffect(() => {
    const links = linksRef.current; if (!links) return;
    const bar = links.parentElement; if (!bar) return;
    const root = document.documentElement;
    const need = { links: 0, logo: 0 };
    const fit = () => {
      const logo = bar.querySelector<HTMLElement>('.logo'), mk = bar.querySelector<HTMLElement>('.logo .mk'), navR = bar.querySelector<HTMLElement>('.nav-r'), menu = bar.querySelector<HTMLElement>('.menu');
      if (!logo || !navR || !mk) return;
      if (getComputedStyle(links).display !== 'none') need.links = links.scrollWidth;
      const nm = bar.querySelector<HTMLElement>('.logo .nm');
      if (nm && getComputedStyle(nm).display !== 'none') need.logo = logo.getBoundingClientRect().width;
      if (window.innerWidth <= 1060) { root.classList.remove('nav-compact', 'nav-tight'); return; }
      const menuW = menu && getComputedStyle(menu).display !== 'none' ? menu.getBoundingClientRect().width + 10 : 0;
      const right = navR.getBoundingClientRect().left + menuW, left = logo.getBoundingClientRect().left;
      const avail = (logoW: number) => right - (left + logoW) - 40;
      const full = need.logo || logo.getBoundingClientRect().width, small = mk.getBoundingClientRect().width;
      // hysteresis: once switched, only switch back with a clear margin, so the bar never flips back and forth (shaking)
      const pad = 28, wasTight = root.classList.contains('nav-tight'), wasCompact = root.classList.contains('nav-compact');
      const tight = wasTight ? need.links > avail(small) - pad : need.links > avail(small);
      const compact = !tight && (wasCompact ? need.links > avail(full) - pad : need.links > avail(full));
      root.classList.toggle('nav-compact', compact);
      root.classList.toggle('nav-tight', tight);
    };
    fit();
    const ro = new ResizeObserver(() => requestAnimationFrame(fit)); ro.observe(bar); ro.observe(links);
    document.fonts?.ready.then(fit).catch(() => {});
    window.addEventListener('resize', fit);
    return () => { ro.disconnect(); window.removeEventListener('resize', fit); root.classList.remove('nav-compact', 'nav-tight'); };
  }, []);

  // Hero: scroll turns the portrait and pops roles in one by one
  useEffect(() => {
    // smoothed: the turn eases toward the scroll position so touch/trackpad flicks glide instead of jumping
    let cur = -1, target = 0, raf = 0, autoRaf = 0, last = performance.now(), wasAuto = false, phase = 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { spinAutoRef.current = false; setSpinAuto(false); }
    const apply = (p: number) => {
      const turnP = Math.min(1, Math.max(0, (p - 0.04) / 0.9));
      render(360 * turnP, turnP, p); // steady speed, same feel as Auto-turn
    };
    const render = (angle: number, turnP: number, p: number, soft = false) => {
      const stage = stageRef.current;
      if (!stage) return;
      const total = angle;
      const c = Math.abs(Math.cos((total * Math.PI) / 180));
      stage.style.setProperty('--ry', total.toFixed(2) + 'deg');
      stage.style.setProperty('--bl', (Math.pow(1 - c, 2) * (soft ? 7 : 18)).toFixed(2) + 'px');
      stage.style.setProperty('--op', ((soft ? 0.4 : 0.12) + (soft ? 0.6 : 0.88) * Math.pow(c, 0.7)).toFixed(3));
      stage.style.setProperty('--bb', (1 + (1 - c) * 0.7).toFixed(3));
      stage.style.setProperty('--bu', Math.pow(1 - c, 2.2).toFixed(3));
      stage.style.setProperty('--sc', (0.94 + 0.06 * c).toFixed(3));
      stage.style.setProperty('--sx', (50 + Math.sin((total * Math.PI) / 180) * 16).toFixed(1) + '%');
      stage.style.setProperty('--sa', (0.24 + Math.sin(turnP * Math.PI) * 0.18).toFixed(3));
      barRef.current?.style.setProperty('--p', (p * 100).toFixed(1) + '%');
      setDeg(Math.round(angle));
      setStep(Math.min(roles.length - 1, Math.floor(turnP * roles.length * 0.999)));
      const v = videoRef.current;
      if (v && v.duration) v.currentTime = turnP * (v.duration - 0.05);
    };
    const tick = () => {
      const d = target - cur;
      cur = Math.abs(d) < 0.0004 ? target : cur + d * 0.055; // glides behind the scroll for a slow, steady turn
      apply(cur);
      raf = cur === target ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => {
      const hero = heroRef.current;
      if (!hero) return;
      const max = hero.offsetHeight - window.innerHeight;
      target = Math.min(1, Math.max(0, window.scrollY / max));
      if (cur < 0) { cur = target; apply(cur); return; }
      if (spinAutoRef.current) { spinAutoRef.current = false; setSpinAuto(false); } // visitor took over: hand control back to scroll
      if (!raf) raf = requestAnimationFrame(tick);
    };
    // Auto-turn (off until the visitor presses it): plays the same sequence as scrolling,
    // so the portrait turns slowly and the positions change one by one, then loops.
    const auto = (t: number) => {
      const dt = Math.min(48, t - last); last = t;
      const hero = heroRef.current;
      const inView = hero ? window.scrollY < hero.offsetHeight - window.innerHeight * 0.5 : false;
      if (spinAutoRef.current && inView && !document.hidden) {
        if (!wasAuto) { cancelAnimationFrame(raf); raf = 0; phase = Math.max(0, Math.min(0.999, (cur - 0.04) / 0.9)); wasAuto = true; }
        // steady, continuous turn: one full 360° every 15 s, positions change at the same pace (2.5 s each)
        phase = (phase + dt / 15000) % 1;
        cur = 0.04 + phase * 0.9;
        render(phase * 360, phase, phase, true);
      } else if (!spinAutoRef.current) wasAuto = false;
      autoRaf = requestAnimationFrame(auto);
    };
    autoRaf = requestAnimationFrame(auto);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); cancelAnimationFrame(autoRaf); };
  }, []);

  useEffect(() => {
    if (step === shown) return;
    setFading(true);
    const t = setTimeout(() => { setShown(step); setFading(false); }, 280);
    return () => clearTimeout(t);
  }, [step, shown]);

  // Magnetic pull on the main call-to-action buttons (mouse only)
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('.cta .hire, .cta .btn, .about-cta .btn, .why-cta .btn'));
    const mv = (e: PointerEvent) => { const el = e.currentTarget as HTMLElement, r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`; };
    const out = (e: PointerEvent) => { (e.currentTarget as HTMLElement).style.transform = ''; };
    els.forEach(el => { el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', out); });
    return () => els.forEach(el => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', out); });
  }, []);

  // Reveal on scroll + card glow
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    const boxes = Array.from(document.querySelectorAll<HTMLElement>('.box, .whys>.wcard'));
    const tilt = window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (tilt) document.documentElement.classList.add('tilt-on');
    const move = (e: PointerEvent) => {
      const c = e.currentTarget as HTMLElement, r = c.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px');
      c.style.setProperty('--my', y + 'px');
      if (tilt && c.matches('.g3>.box, .whys>.wcard')) {
        c.style.setProperty('--ry', ((x / r.width - 0.5) * 6).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((0.5 - y / r.height) * 5).toFixed(2) + 'deg');
      }
    };
    const leave = (e: PointerEvent) => { const c = e.currentTarget as HTMLElement; c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); };
    boxes.forEach(b => { b.addEventListener('pointermove', move); b.addEventListener('pointerleave', leave); });
    return () => { io.disconnect(); boxes.forEach(b => { b.removeEventListener('pointermove', move); b.removeEventListener('pointerleave', leave); }); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setHireOpen(false); setSchedOpen(false); setChatOpen(false); setResumeOpen(false); setMusicOpen(false); setCaseIdx(null); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const openHire = () => { setMenuOpen(false); setHireOpen(true); };
  const openSchedule = () => {
    setHireOpen(false); setMenuOpen(false);
    if (calendlyUrl) { window.open(calendlyUrl, '_blank', 'noopener'); return; }
    setSchedOpen(true);
  };
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(email); setCopied(true); toast('Email copied to clipboard'); setTimeout(() => setCopied(false), 1800); } catch { toast(email); }
  };
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const cmds: Cmd[] = [
    { group: 'Actions', label: 'Book a call', hint: '15–45 min', icon: <CalendarDays size={16} />, run: openSchedule },
    { group: 'Actions', label: 'View resume', hint: 'PDF', icon: <FileText size={16} />, run: () => setResumeOpen(true) },
    { group: 'Actions', label: 'Message me', icon: <MessageCircle size={16} />, run: () => setChatOpen(true) },
    { group: 'Actions', label: 'Watch my video intro', icon: <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>, run: () => { setIntroReplay(true); setIntroOn(true); } },
    { group: 'Actions', label: 'Hire me: contact options', icon: <Send size={16} />, run: openHire },
    { group: 'Actions', label: 'Copy email address', hint: email, icon: <Copy size={16} />, run: copyEmail },
    { group: 'Actions', label: 'Save contact card', hint: '.vcf', icon: <User size={16} />, run: () => { saveContact(); toast('Contact card downloaded'); } },
    { group: 'Actions', label: 'Share this portfolio', icon: <Send size={16} />, run: () => sharePortfolio(toast) },
    ...['Home', ...navigation].map(n => ({ group: 'Go to', label: n, icon: <ChevronRight size={16} />, run: () => jump(n.toLowerCase()) })),
    { group: 'Actions', label: 'Open music player', hint: 'Spotify', icon: <Music size={16} />, run: () => { setChatOpen(false); setMusicOpen(true); } },
    { group: 'Theme', label: 'Midnight (dark)', icon: <Moon size={16} />, run: () => setTheme('dark') },
    { group: 'Theme', label: 'Light', icon: <Sun size={16} />, run: () => setTheme('light') },
    { group: 'Theme', label: 'Graphite', icon: <Contrast size={16} />, run: () => setTheme('graphite') },
    { group: 'Links', label: 'LinkedIn', icon: <Brand name="linkedin" size={16} />, run: () => window.open(linkedinUrl, '_blank', 'noopener') },
    { group: 'Links', label: 'GitHub', icon: <Brand name="github" size={16} />, run: () => window.open(githubUrl, '_blank', 'noopener') },
  ];
  const r = roles[shown];
  const timeStr = now ? homeTime(now) : '--:--';
  const navLinks = (close?: boolean) => navigation.map(n => <a key={n} href={'#' + n.toLowerCase()} className={active === n.toLowerCase() ? 'act' : undefined} onClick={close ? () => setMenuOpen(false) : undefined}>{n}</a>);

  return (
    <main>


      {introOn && <IntroVideo start={booted} replay={introReplay} onDone={() => setIntroOn(false)} />}
      {!booted && <Boot onDone={() => { setBooted(true); try { sessionStorage.setItem('sm-booted', '1'); } catch { /* */ } document.documentElement.dataset.seen = '1'; }} />}
      <a className="skip-link" href="#about">Skip to content</a>
      <Palette open={palOpen} onClose={() => setPalOpen(false)} cmds={cmds} />
      <CaseStudy idx={caseIdx} onClose={() => setCaseIdx(null)} onNav={setCaseIdx} onSchedule={openSchedule} onTwin={() => setTwinOpen(true)} />
      {twinOpen && <TwinOverlay onClose={() => setTwinOpen(false)} />}
      <CursorGlow />
      <nav className="dots" aria-label="Section progress">
        {[['home', 'Intro'], ['about', 'About'], ['edge', 'My edge'], ['focus', 'Focus'], ['skills', 'Skills'], ['projects', 'Projects'], ['lab', 'Proof lab'], ['honeypot', 'Threat feed'], ['experience', 'Experience'], ['recognition', 'Recognition'], ['contact', 'Contact']].map(([id, label]) => (
          <a key={id} href={'#' + id} className={active === id ? 'on' : ''} aria-label={label}><span>{label}</span></a>
        ))}
      </nav>
      <MusicPlayer open={musicOpen} onClose={() => setMusicOpen(false)} />
      <div className={'toast' + (toastMsg ? ' on' : '')} role="status" aria-live="polite"><Check size={15} />{toastMsg}</div>
      <button className={'totop' + (showTop ? ' on' : '')} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"><ArrowUp size={18} /></button>

      <header className="nav" ref={navRef}>
        <div className="nav-in">
          <a href="#home" className="logo" aria-label={`${fullName} home`}><span className="mk">SM</span><span className="nm">{fullName}<small>Security Engineer · {baseLocation}</small></span><span className="nm-m">Siddharth Muragundla<small><i />Security Engineer</small></span></a>
          <nav className="links" ref={linksRef} aria-label="Main navigation">
            <span className="ind" aria-hidden="true" style={{ transform: `translateX(${ind.x}px)`, width: ind.w, opacity: ind.on ? 1 : 0 }} />
            {navLinks()}
          </nav>
          <div className="nav-r">
            <button className="kbtn" onClick={() => setPalOpen(true)} aria-label="Quick actions (Ctrl K)" title="Quick actions (Ctrl K)"><Search size={15} /><KeyHint /></button>
            <button className={'kbtn mus' + (musicOpen ? ' on' : '')} onClick={() => { setChatOpen(false); setMusicOpen(o => !o); }} aria-label="Music player" aria-expanded={musicOpen} title="Music"><Music size={15} /></button>
            <ThemeSwitch theme={theme} setTheme={setTheme} />
            <HireButton onClick={openHire} />
            <button className="menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>
        <nav className={'mob' + (menuOpen ? ' on' : '')} aria-label="Mobile navigation">
          {navLinks(true)}
          <div className="mob-extra"><ThemeSwitch theme={theme} setTheme={setTheme} /><button className="kbtn intro-btn show" onClick={() => { setMenuOpen(false); setMusicOpen(false); setChatOpen(false); setIntroReplay(true); setIntroOn(true); }} aria-label="Watch my video intro"><svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg><span>Watch intro</span></button><button className="kbtn mus show" onClick={() => { setMenuOpen(false); setMusicOpen(true); }} aria-label="Music player"><Music size={15} /><span>Music</span></button></div>
        </nav>
        <span className="prog" aria-hidden="true" />
      </header>

      {/* hire panel */}
      <div className={'scrim' + (hireOpen || schedOpen ? ' on' : '')} onClick={() => { setHireOpen(false); setSchedOpen(false); }} />
      <div className={'hp' + (hireOpen ? ' on' : '')} role="dialog" aria-modal="true" aria-label="Contact Siddharth" aria-hidden={!hireOpen}>
        <button className="hp-x" onClick={() => setHireOpen(false)} aria-label="Close"><X size={18} /></button>
        <div className="hp-top"><img src={portrait} alt="" /><div><b>{fullName}</b><span>Security · Pentest · SOC · Cloud · DevSecOps</span></div></div>
        <div className="avail">Open to full-time roles</div>
        <div className="roles-mini">{openRoles.slice(0, 6).map(r => <span key={r}>{r}</span>)}</div>
        <div className="meta-row">
          <span className="chip"><MapPin />Based in {baseLocation}</span>
          <span className="chip now"><Plane />Open to relocation</span>
          <span className="chip"><Clock />{timeStr} ET</span>
        </div>
        <button className="hp-row pri" onClick={openSchedule}><CalendarDays /><span className="t">Schedule a call</span><em>15–45 min</em></button>
        <a className="hp-row" href={`mailto:${email}`}><Brand name="gmail" /><span className="t">{email}</span><em>Email</em></a>
        <button className="hp-row" onClick={copyEmail}>{copied ? <Check /> : <Copy />}<span className="t">{copied ? 'Copied to clipboard' : 'Copy email address'}</span></button>
        <a className="hp-row" href={linkedinUrl} target="_blank" rel="noopener noreferrer"><Brand name="linkedin" /><span className="t">Connect on LinkedIn</span><em>↗</em></a>
        <a className="hp-row" href={resume} onClick={() => setHireOpen(false)}><FileText /><span className="t">View resume</span><em>PDF</em></a>
        <a className="hp-row" href={githubUrl} target="_blank" rel="noopener noreferrer"><Brand name="github" /><span className="t">GitHub projects</span><em>↗</em></a>
        <div className="hp-two">
          <button className="hp-row" onClick={() => { saveContact(); toast('Contact card downloaded'); }}><User /><span className="t">Save contact</span></button>
          <button className="hp-row" onClick={() => sharePortfolio(toast)}><Send /><span className="t">Share portfolio</span></button>
        </div>
      </div>

      <Schedule open={schedOpen} onClose={() => setSchedOpen(false)} />
      <Chat open={chatOpen} setOpen={o => { setChatOpen(o); setTeaser(false); }} onSchedule={openSchedule} />
      {teaser && !chatOpen && showTop && (
        <div className="teaser" onClick={() => { setTeaser(false); setChatOpen(true); }} role="button" tabIndex={0}>
          <button onClick={e => { e.stopPropagation(); setTeaser(false); }} aria-label="Dismiss"><X size={14} /></button>
          <b>Hi, I&apos;m Siddharth 👋</b>
          <span>Hiring for Security, Pentest, SOC, Cloud or DevSecOps? Tap to chat or book a quick call.</span>
        </div>
      )}
      <ResumeViewer open={resumeOpen} onClose={() => setResumeOpen(false)} onHire={openHire} onSchedule={openSchedule} />

      <button className={'intro-pill' + (pillOn ? ' on' : '')} style={{ top: pillTop }} onClick={() => { setMenuOpen(false); setMusicOpen(false); setChatOpen(false); setIntroReplay(true); setIntroOn(true); }} aria-label="Watch my video intro" tabIndex={pillOn ? 0 : -1}>
        <span className="ip-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>Watch intro<em>0:30</em>
      </button>
      <section className="hero" id="home" ref={heroRef}>
        <div className="stage" ref={stageRef}>
          <div className="grid-bg" aria-hidden="true" />
          <div className="spot" aria-hidden="true" />
          <div className="ring" aria-hidden="true" />
          <div className="floor" aria-hidden="true" />
          <video ref={videoRef} className="vid" src={turnaroundVideo} muted playsInline preload="auto"
            onLoadedData={() => setVideoOk(true)} onError={() => setVideoOk(false)}
            style={{ display: videoOk ? 'block' : 'none' }} aria-hidden="true" />
          {!videoOk && <Spinner />}
          <div className="shade" aria-hidden="true" />

          <div className="hi">
            <div className="loc"><span><MapPin />Based in {baseLocation}</span><span className="g"><Plane />Open to relocation</span></div>
            <small>HI, I&apos;M <b>SIDDHARTH MURAGUNDLA</b></small>
            <h1 className={'title' + (fading ? ' out' : '')}><span className="take">{r.a}</span><span className="take">{r.b}</span></h1>
            <p className={fading ? 'out' : ''}>{r.p}</p>
          </div>

          <div className="roles" aria-label="Roles">
            <div className="rq-wrap">
              <button className="rec-quick" onClick={() => setRecOpen(true)} aria-label="Hiring? Open the 30-second recruiter summary"><span className="rq-ic"><FileText size={16} /><i className="rq-dot" /></span><span className="rq-t"><b>Hiring? See everything</b><small>Resume · skills · availability</small></span><span className="rq-go"><ArrowRight size={14} /></span></button>
              <div className="rq-peek" aria-hidden="true">
                <div className="rq-ph"><i />Open to work<span>M.Eng graduate · Dec 2026</span></div>
                <dl>
                  <div><dt>Roles</dt><dd>Security Eng · Pentest · SOC · Cloud · DevSecOps</dd></div>
                  <div><dt>Experience</dt><dd>2 yrs full-time · Security Engineer at Cognizant</dd></div>
                  <div><dt>Education</dt><dd>M.Eng Cybersecurity, UMD</dd></div>
                  <div><dt>Certs</dt><dd>eCPPT · Google Cybersecurity · Security+ &amp; AWS Security (in progress)</dd></div>
                  <div><dt>Location</dt><dd>Maryland, USA · open to relocation</dd></div>
                </dl>
                <div className="rq-pf">Click for the full summary, resume and booking</div>
              </div>
            </div>
            <h4>Positions</h4>
            {roles.map((x, i) => (
              <div key={x.short} className={'role' + (i <= step ? ' on' : '') + (i === step ? ' cur' : '')}>
                <i>{i <= step ? '✓' : i + 1}</i>{x.short}
              </div>
            ))}
          </div>

          <div className="cta"><HireButton onClick={openHire} big /><button className="btn call" onClick={openSchedule}><CalendarDays />Book a call</button></div>
          <div className="scrub"><span>Scroll to turn</span><div className="bar"><i ref={barRef} /></div><span className="deg">{deg}°</span><button className={'skipb autob' + (spinAuto ? ' on' : '')} onClick={() => setSpinAuto(a => !a)} aria-pressed={spinAuto} title={spinAuto ? 'Pause auto-turn' : 'Turn the portrait automatically'}>{spinAuto ? <Pause size={12} /> : <RotateCcw size={12} />}{spinAuto ? 'Pause' : 'Auto-turn'}</button><button className="skipb" onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })} aria-label="Skip to profile">Skip ↓</button></div>
        </div>
      </section>

      <section className="snap" aria-label="Recruiter snapshot">
        <div className="wrap">
          <div className="snap-in reveal">
            <div><small><ShieldCheck />Target roles</small><b>Security Eng · Pentest · SOC · Cloud · DevSecOps</b></div>
            <div><small><Award />Experience</small><b>2 years full-time security engineering</b></div>
            <div><small><FileText />Education</small><b>M.Eng Cybersecurity, UMD<em>Graduated Dec 2026</em></b></div>
            <div><small><MapPin />Location</small><b>{baseLocation}<em>Open to relocation</em></b></div>
            <div className="clock"><small><Clock />My local time</small><b>{now ? homeTime(now, true) : '--:--'} ET<em>{now ? replyStatus(now).split(' · ')[0] : ''}</em></b></div>
            <div className="snap-act">
              <a className="btn ghost" href={resume}><FileText />View resume</a>
              <button className="btn ghost" onClick={copyEmail}>{copied ? <Check /> : <Copy />}{copied ? 'Copied' : 'Copy email'}</button>
              <a className="btn ghost" href={linkedinUrl} target="_blank" rel="noopener noreferrer"><Brand name="linkedin" size={15} />LinkedIn</a>
            </div>
          </div>
        </div>
        <div className="mq" aria-hidden="true"><div className="mq-t">{[...marquee, ...marquee].map((m, i) => <span key={i}>{m}</span>)}</div></div>
      </section>

      <section className="band alt" id="about">
        <div className="wrap about">
          <div className="pv-modes-wrap reveal">
            {aboutMode === 'photo' && <ProfileVisual />}
            {aboutMode === 'badge' && <HoloBadge img={newPhoto} name={fullName} li={linkedinUrl} />}
            {aboutMode === 'particles' && <div className="pv-part"><ParticlePortrait img={newPhoto} /><span className="g3d-hint">Move your mouse over me</span></div>}
            <div className="pv-modes" role="tablist" aria-label="Portrait style">{(['photo', 'badge', 'particles'] as const).map(m => <button key={m} role="tab" aria-selected={aboutMode === m} className={aboutMode === m ? 'on' : ''} onClick={() => setAboutMode(m)}>{m === 'photo' ? 'Photo' : m === 'badge' ? 'ID badge' : 'Particles'}</button>)}</div>
          </div>
          <div className="reveal">
            <div className="sh-tag"><span className="sh-n">01</span>About me</div>
            <h2>Hello, I&apos;m<br /><em>{fullName}</em></h2>
            <div className="now-line"><span className="pd" />M.Eng in Cybersecurity from UMD (Dec 2026), now working toward CompTIA Security+ and AWS Certified Security – Specialty</div>
            <p className="big">A security and penetration testing engineer who breaks systems to make them stronger.</p>
            <p>I started on the offensive side as a research assistant: <b>web application and network security research, OWASP Top 10 testing and reconnaissance</b> with Burp Suite, Nessus, Nmap and Wireshark. At Cognizant I added the defensive side, <b>investigating Splunk and ELK alerts in SOC workflows</b>, analyzing IOCs and network traffic, and mapping activity to MITRE ATT&amp;CK.</p>
            <p>Today I bring that together with <b>cloud security</b> across AWS, EKS and Kubernetes, <b>DevSecOps automation</b> in CI/CD, and <b>security automation</b> in Python and PowerShell, including an event-driven security monitoring pipeline on AWS. I&apos;m based in <b>{baseLocation}</b> and <b>open to relocation</b>.</p>
            <div className="facts">
              <div className="fact"><div className="ico"><MapPin /></div><div><small>Location</small><b>{baseLocation}</b></div></div>
              <div className="fact"><div className="ico"><Plane /></div><div><small>Relocation</small><b>Open to relocating across the US</b></div></div>
              <div className="fact"><div className="ico"><GraduationCap /></div><div><small>Education</small><b>M.Eng Cybersecurity, UMD · Dec 2026</b></div></div>
              <div className="fact"><div className="ico"><Target /></div><div><small>Target roles</small><b>Security Eng · Pentest · SOC · Cloud · DevSecOps · AppSec</b></div></div>
            </div>
            <div className="stats">
              <div className="stat"><div className="ico"><Award /></div><div><b><CountUp to={2} suffix=" yrs" /></b><span>Full-time at Cognizant</span></div></div>
              <div className="stat"><div className="ico"><ShieldCheck /></div><div><b>Red + Blue</b><span>Pentest &amp; SOC</span></div></div>
              <div className="stat"><div className="ico"><ScanSearch /></div><div><b><CountUp to={80} suffix="+" /></b><span>Enterprise assets assessed</span></div></div>
            </div>
            <div className="about-cta">
              <a className="btn light" href={resume}><FileText />View resume</a>
              <button className="btn call" onClick={openSchedule}><CalendarDays />Book a call</button>
            </div>
          </div>
        </div>
      </section>

      <section className="band why has-net" id="edge">
        <NetMap />
        <div className="wrap">
          <SectionHead n="02" label="My edge" sub="Four reasons I add value to a security team from the first week.">What sets me <em>apart</em></SectionHead>
          <div className="edge-strip reveal">
            <div><b>2 yrs</b><span>Full-time security engineering at Cognizant</span></div>
            <div><b>80+</b><span>Enterprise assets assessed for vulnerabilities</span></div>
            <div><b>M.Eng</b><span>Cybersecurity · University of Maryland</span></div>
            <div><b>6 roles</b><span>Security · Pentest · SOC · Cloud · DevSecOps · AppSec</span></div>
          </div>
          <div className="whys">
            {strengths.map((x, i) => { const Icon = x.icon; return (
              <article className={'wcard reveal' + (i === 0 ? ' lead' : '')} key={x.title}>
                <div className="wtop"><div className="ico"><Icon strokeWidth={1.7} /></div><span className="wn">EDGE · 0{i + 1}</span></div>
                <h3>{x.title}</h3>
                <p>{x.text}</p>
                <div className="proof"><Check size={14} />{x.proof}</div>
              </article>
            ); })}
          </div>
          <RoleFit onCase={t => setCaseIdx(projects.findIndex(p => p.title === t))} onSchedule={openSchedule} />
        </div>
      </section>

      <section className="band alt" id="focus">
        <div className="wrap">
          <SectionHead n="03" label="Core focus" sub="Offense, defense, cloud and automation: one security-first approach.">Areas of <em>focus</em></SectionHead>
          <FocusDeck items={focus} />
        </div>
      </section>

      <section className="band" id="skills">
        <div className="wrap">
          <SectionHead n="04" label="Technical stack">Technologies I <em>work with</em></SectionHead>
          <div className="stabs reveal" role="tablist" aria-label="Filter skills">{skillTabs.map(t => <button key={t} role="tab" aria-selected={skillTab === t} className={skillTab === t ? 'on' : ''} onClick={() => setSkillTab(t)}>{t}{t !== 'All' && <span>{skills.filter(g => g.dom === t).reduce((n, g) => n + g.items.length, 0)}</span>}</button>)}</div>
          <div className="orbit-wrap ss-wrap reveal"><SkillSphere groups={skills} active={skillTab} /><span className="g3d-hint">Drag to spin · pick a tab to light up those skills</span></div>
          <div className={'sk skx-grid' + (skillTab === 'All' ? ' all' : '')} key={skillTab}>
            {skills.filter(g => skillTab === 'All' || g.dom === skillTab).map((g, i) => (
              <SkillCard g={g} i={skills.indexOf(g)} key={g.name} />
            ))}
          </div>
        </div>
      </section>

      <section className="band alt" id="projects">
        <div className="wrap">
          <SectionHead n="05" label="Selected work" sub="AI security, identity, cloud, offensive and application security projects, each with code you can check.">Built. Tested. <em>Verified.</em></SectionHead>
          <div className="stabs ptabs reveal" role="tablist" aria-label="Filter projects by area">{projTabs.map(t => <button key={t} role="tab" aria-selected={projTab === t} className={projTab === t ? 'on' : ''} onClick={() => setProjTab(t)}>{t}<span>{projects.filter(p => inProjTab(p.domains, t, p.combo)).length}</span></button>)}</div>
          <div className="g3">
            {projects.map(p => (
              <article className={'box pc2 reveal'} data-hide={inProjTab(p.domains, projTab, p.combo) ? undefined : ''} key={p.title} style={{ '--pa': projectScenes[p.title]?.accent || 'var(--accent)' } as CSSProperties}>
                <div className="pc2-vis">
                  {projectScenes[p.title] && <Scene3D def={projectScenes[p.title].def} accent={projectScenes[p.title].accent} />}
                  <span className="pc2-num">{p.number}</span>
                  <div className="pc2-doms">{p.domains.map(d => <span key={d}>{d}</span>)}</div>
                  <span className="pc2-hint">drag to rotate</span>
                </div>
                <div className="pc2-body">
                  <span className="pc2-tag">{p.tag}</span>
                  <h3>{p.title}</h3>
                  <ul>{(keyPoints[p.title] || [0, 1]).map(k => p.points[k]).filter(Boolean).map((pt, i) => <li key={i}>{pt}</li>)}</ul>
                  <div className="pills pc2-pills">{p.stack.map(s => <span className="pill" key={s}>{s}</span>)}</div>
                  <div className="pc2-links">
                    <button className="pc2-cs" onClick={() => setCaseIdx(projects.indexOf(p))}>Case study<ArrowRight size={15} /></button>
                    {p.live && <a className="pc2-ic" href={p.live} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} live demo`}>Live ↗</a>}
                    {p.repo && <a className="pc2-ic" href={p.repo} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} code on GitHub`}><Brand name="github" size={14} />Code</a>}
                    {'demo' in p && p.demo && <a className="pc2-ic" href={p.demo} onClick={e => { e.preventDefault(); setTwinOpen(true); }}>Demo</a>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band" id="lab">
        <div className="wrap">
          <SectionHead n="06" label="Proof lab" sub="Don't take my word for it. Run a real scan, triage live-style alerts, or harden a cluster yourself.">Try my work <em>yourself</em></SectionHead>
          <div className="le reveal">
            <div className="le-bg" aria-hidden="true"><i className="le-floor" /><i className="le-beam" /></div>
            <LabConsole count={labDemos.length} />
            <div className="lx-areas lg-areas" role="tablist" aria-label="Filter demos by area">{labAreaTabs.filter(a => labDemos.some(x => inProjTab(x.d, a, x.c))).map(a => <button key={a} role="tab" aria-selected={labArea === a} className={labArea === a ? 'on' : ''} onClick={() => { setLabArea(a); if (!inProjTab(labDemos[labTab].d, a, labDemos[labTab].c)) setLabTab(labDemos.findIndex(x => inProjTab(x.d, a, x.c))); }}>{a}<span>{labDemos.filter(x => inProjTab(x.d, a, x.c)).length}</span></button>)}</div>
            <LabHive demos={labDemos} hints={labHints} visible={labDemos.map((_, k) => k).filter(k => inProjTab(labDemos[k].d, labArea, labDemos[k].c))} onOpen={k => { setLabTab(k); setLabOpen(true); }} />
            <div className="le-audit">
              <div className="le-audit-h"><span className="le-k">Independent audit</span><b>Verify my security yourself</b><span>Graders run live against this site. Nothing here is self-reported.</span></div>
              <div className="le-seals">
                {[
                ['Mozilla Observatory', 'HTTP security headers', 'https://developer.mozilla.org/en-US/observatory/analyze?host=siddharth-muragundla.vercel.app'],
                ['securityheaders.com', 'Header grade', 'https://securityheaders.com/?q=siddharth-muragundla.vercel.app&followRedirects=on'],
                ['SSL Labs', 'TLS configuration', 'https://www.ssllabs.com/ssltest/analyze.html?d=siddharth-muragundla.vercel.app'],
                ['Security pipeline', 'CodeQL · gitleaks · npm audit', `${githubUrl}/Siddharth-Portfolio/actions/workflows/security.yml`],
                ['MITRE ATT&CK', 'My detection coverage', 'https://mitre-attack.github.io/attack-navigator/#layerURL=https%3A%2F%2Fsiddharth-muragundla.vercel.app%2Fattack-layer.json'],
              ].map(([n, d, h], i) => (
                  <a key={n} className="le-seal" href={h} target="_blank" rel="noopener noreferrer" style={{ '--i': i } as CSSProperties}>
                    <span className="le-ring" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" /><circle cx="24" cy="24" r="21" className="arc" /></svg><svg viewBox="0 0 24 24" className="ck" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></svg></span>
                    <b>{n}</b><span>{d}</span><i>Run audit ↗</i>
                  </a>
                ))}
              </div>
            </div>
          </div>
          <LabModal open={labOpen} k={labTab} demos={labDemos} hints={labHints} onClose={() => setLabOpen(false)}
            onPrev={() => { const v = labDemos.map((_, k) => k).filter(k => inProjTab(labDemos[k].d, labArea, labDemos[k].c)); const i = v.indexOf(labTab); setLabTab(v[(i - 1 + v.length) % v.length]); }}
            onNext={() => { const v = labDemos.map((_, k) => k).filter(k => inProjTab(labDemos[k].d, labArea, labDemos[k].c)); const i = v.indexOf(labTab); setLabTab(v[(i + 1) % v.length]); }}>
            <div className="lab-panel" key={labTab}>
              {labTab === 0 && <SiteAudit />}
              {labTab === 1 && <TriageChallenge />}
              {labTab === 2 && <KubeHarden />}
              {labTab === 3 && <AttackChain />}
              {labTab === 4 && <BreachSim onBook={openSchedule} />}
              {labTab === 5 && <PasswordVault />}
              {labTab === 6 && <BrowserKnows />}
              {labTab === 7 && <HackSandbox />}
              {labTab === 8 && <PhishAnalyzer />}
              {labTab === 9 && <SigmaLab />}
              {labTab === 11 && <GuardrailLab />}
              {labTab === 12 && <BreachLab />}
              {labTab === 13 && <KestrelLab />}
              {labTab === 14 && <TollgateLab />}
              {labTab === 10 && (
                <div className="lab-twin">
                  <p className="lab-lead">From my <b>RedForge X</b> project: an attack-path model of a sample network. <b>Apply a defense and watch which routes to the vault close</b>, and how the exposure score drops.</p>
                  <iframe src="/threat-twin.html" title="RedForge X Threat Twin, interactive simulation with sample data" loading="lazy" />
                  <button className="btn ghost" onClick={() => setTwinOpen(true)}><Layers size={16} />Open full screen</button>
                </div>
              )}
            </div>
          </LabModal>
        </div>
      </section>

      <section className="band alt" id="honeypot">
        <div className="wrap">
          <SectionHead n="07" label="Live threat feed" sub="A decoy server I run to study real attackers. Every arc is a login attempt; every command is what they tried next.">This is happening <em>right now.</em></SectionHead>
          <div className="reveal"><LiveHoneypot /></div>
          <a className="attack-link reveal" href="https://mitre-attack.github.io/attack-navigator/#layerURL=https%3A%2F%2Fsiddharth-muragundla.vercel.app%2Fattack-layer.json" target="_blank" rel="noopener noreferrer"><span>Every technique above, plus the ones my detection rules catch, mapped on the official MITRE ATT&amp;CK matrix.</span><b>Open my coverage in ATT&amp;CK Navigator ↗</b></a>
        </div>
      </section>

      <section className="band" id="experience">
        <div className="wrap">
          <SectionHead n="08" label="Professional experience" sub="Enterprise security engineering, cloud and network security, and security research.">Experience in <em>practice</em></SectionHead>
          <div className="xsum reveal">
            <div><b><CountUp to={2} suffix=" yrs" /></b><span>Full-time at Cognizant</span></div>
            <div><b><CountUp to={80} suffix="+" /></b><span>Enterprise assets assessed</span></div>
            <div><b>Red + Blue</b><span>Pentest &amp; SOC experience</span></div>
            <div><b>CTF</b><span>3rd place finish</span></div>
          </div>
          <div className="xp">
            {experience.map(e => (
              <article className={'job reveal' + (e.featured ? ' feat' : '')} key={e.role}>
                <div className="jl">
                  <div className="logo-sq">{e.mark}</div>
                  <h3>{e.role}</h3>
                  <strong>{e.org}</strong>
                  <div className="meta">
                    <span className="chip k">{e.date}</span>
                    <span className="chip">{e.length}</span>
                    <span className="chip"><MapPin />{e.place}</span>
                    <span className={'chip' + (e.featured ? ' now' : '')}>{e.kind}</span>
                  </div>
                </div>
                <div className="jr">
                  <ul>{e.points.map((pt, i) => <li key={i}>{pt}</li>)}</ul>
                  <div className="tags">{e.tools.map(t => <span key={t}>{t}</span>)}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band alt" id="recognition">
        <div className="wrap">
          <SectionHead n="09" label="Recognition">Milestones &amp; <em>credentials</em></SectionHead>
          <div className="reveal"><RecWall achievements={achievements} certifications={certifications} /></div>
          <div className="reveal"><EduLine items={[
            { school: 'Guru Nanak Institutions Technical Campus', degree: 'Bachelor of Technology · Computer Science (Cybersecurity)', note: 'Hyderabad, India', date: 'May 2023' },
            { school: 'University of Maryland, College Park', degree: 'Master of Engineering · Cybersecurity', note: 'Coursework and projects in penetration testing, Linux administration, cloud infrastructure and digital forensics.', date: 'Graduated December 2026', now: true },
          ]} /></div>
        </div>
      </section>

      <section className="band" id="contact">
        <div className="wrap">
          <SectionHead n="10" label="Let's connect" sub="Open to Security Engineer, Penetration Tester, SOC Analyst, Cloud Security, DevSecOps and AppSec roles, and open to relocation.">Let&apos;s build something <em>secure</em></SectionHead>
          <div className="cx reveal">
            <div className="cx-chan" aria-hidden="true">
              <div className="cx-node me"><span className="cx-av"><img src={newPhoto} alt="" /></span><b>Siddharth</b><em><i />Available now</em></div>
              <div className="cx-wire">
                <span className="cx-label">Secure channel · ready</span>
                <span className="cx-line"><i /><i /><i /><i /></span>
                <span className="cx-lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg></span>
                <span className="cx-sub">TLS 1.3 · straight to my inbox</span>
              </div>
              <div className="cx-node you"><span className="cx-av"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg></span><b>You</b><em>Recruiter · hiring team</em></div>
            </div>
            <h3 className="cx-h">Graduated, available and ready to start. <em>Pick how you&apos;d like to connect.</em></h3>
            <div className="cx-ctas">
              <button className="cx-btn pri" onClick={openSchedule}><CalendarDays /><b>Book a call</b><em>Pick a time that suits you</em><span className="cx-go">&rarr;</span></button>
              <button className="cx-btn" onClick={() => setChatOpen(true)}><MessageCircle /><b>Message me</b><em>Quick chat, right here</em><span className="cx-go">&rarr;</span></button>
              <a className="cx-btn" href={resume}><FileText /><b>Download resume</b><em>One page, PDF</em><span className="cx-go">&rarr;</span></a>
            </div>
            <div className="cx-mailrow">
              <a className="ct-mail" href={`mailto:${email}`}><Brand name="gmail" size={16} />{email}</a>
              <button className="ct-copy" onClick={e => { const b = e.currentTarget; navigator.clipboard?.writeText(email).then(() => { b.textContent = 'Copied ✓'; setTimeout(() => { b.textContent = 'Copy'; }, 1600); }).catch(() => undefined); }}>Copy</button>
              <Social />
            </div>
          </div>
          <div className="cx-where reveal">
            <div className="globe-wrap"><Globe3D /></div>
            <div className="cx-wi">
              <div className="globe-info">
              <small className="pc-k">Where I can work</small>
              <h3>Based in Maryland. <em>Ready to relocate.</em></h3>
              <p>Open to on-site, hybrid or remote security roles anywhere in the US, including the Bay Area, Seattle, New York, Austin, Boston, Chicago, Atlanta and the DC area.</p>
              <div className="globe-leg"><span><i className="home" />Home base · Maryland</span><span><i />Relocation-ready hubs</span></div>
              </div>
              <div className="ct-stats">
                <div><Clock /><span><em>My local time</em><b>{timeStr} ET</b></span></div>
                <div><MapPin /><span><em>Home base</em><b>{baseLocation}</b></span></div>
                <div><Plane /><span><em>Relocation</em><b>Open anywhere in the US</b></span></div>
                <div><Briefcase /><span><em>Work style</em><b>On-site · hybrid · remote</b></span></div>
              </div>
            </div>
          </div>
          <div className="fw-card reveal">
            <div className="fw-head"><small className="pc-k">Secure message</small><h3>Send me a message. <em>Watch it pass my defenses.</em></h3><p>It goes straight to my inbox. The layers are a visual, but the validation and spam trap are real.</p></div>
            <FirewallMessage send={(name, mail, msg) => notify(`Portfolio message from ${name}`, { Name: name, Email: mail, Message: msg }, mail)} />
          </div>
        </div>
      </section>

      <section className="band alt" id="rate" aria-label="Rate this portfolio">
        <div className="wrap"><Rating /></div>
      </section>

      {recOpen && <RecruiterMode name={fullName} title="Security Engineer" location={baseLocation} roles={openRoles} jobs={experience} projects={projects} certs={certifications} edu={['M.Eng Cybersecurity · University of Maryland, College Park · Dec 2026', 'B.Tech Computer Science (Cybersecurity) · Guru Nanak Institutions Technical Campus · May 2023']} skills={['Splunk', 'Elastic Stack (ELK)', 'Nessus', 'Nmap', 'Burp Suite', 'Metasploit', 'MITRE ATT&CK', 'AWS', 'Kubernetes', 'Docker', 'Terraform', 'GitHub Actions', 'Python', 'PowerShell']} email={email} linkedin={linkedinUrl} onClose={() => setRecOpen(false)} onBook={openSchedule} onResume={() => setResumeOpen(true)} />}

      <footer>
        <div className="wrap">
          <svg className="giant" viewBox="0 0 1000 172" role="img" aria-label="Siddharth">
            <defs>
              <linearGradient id="gnF" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="22" y2="140">
                <stop offset="0" stopColor="#dfe8ff" stopOpacity=".92" />
                <stop offset=".3" style={{ stopColor: 'var(--accent)', stopOpacity: 0.82 }} />
                <stop offset=".55" style={{ stopColor: 'var(--accent)', stopOpacity: 0.5 }} />
                <stop offset=".8" stopColor="#13285c" stopOpacity=".18" />
                <stop offset="1" stopColor="#050a18" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="gnL" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" style={{ stopColor: 'var(--accent)', stopOpacity: 0 }} />
                <stop offset=".5" style={{ stopColor: 'var(--accent)', stopOpacity: 1 }} />
                <stop offset="1" style={{ stopColor: 'var(--accent)', stopOpacity: 0 }} />
              </linearGradient>
              <filter id="gnGlow" x="-10%" y="-400%" width="120%" height="900%"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <text x="500" y="140" textAnchor="middle" textLength="990" lengthAdjust="spacingAndGlyphs" fill="url(#gnF)" style={{ font: '900 168px Archivo, Arial Black, sans-serif', letterSpacing: '-4px' } as CSSProperties}>SIDDHARTH</text>
            <rect x="80" y="146" width="840" height="1.4" fill="url(#gnL)" filter="url(#gnGlow)" />
          </svg>
          <div className="foot">
            <span>© {new Date().getFullYear()} {fullName} · {baseLocation}</span>
            <span className="clock"><Clock />{now ? homeTime(now, true) : '--:--'} ET</span>
            <span style={{ display: 'flex', gap: 18 }}><a href={`mailto:${email}`}>Email</a><a href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a><a href={githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a></span>
          </div>
        </div>
      </footer>
    </main>
  );
}

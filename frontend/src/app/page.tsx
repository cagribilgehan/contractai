'use client';

import Link from 'next/link';

export default function LandingPage() {
  return (
    <>
      {/* Floating Background Orbs */}
      <div className="floating-orbs">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Navbar */}
      <nav className="landing-nav">
        <div className="nav-inner">
          <div className="logo">
            <div className="logo-icon">⚖️</div>
            <span>Contract<span className="text-gradient">AI</span></span>
          </div>
          <ul className="nav-links">
            <li><a href="#features">Features</a></li>
            <li><a href="#how-it-works">How It Works</a></li>
            <li><a href="#standards">Standards</a></li>
            <li>
              <Link href="/dashboard" className="btn btn-primary btn-sm">
                Launch App
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content animate-fade-in-up">
          <div className="hero-badge">
            🤖 Powered by 4 Specialized AI Agents
          </div>
          <h1>
            Analyze FIDIC Contracts<br />
            <span className="text-gradient">with AI Precision</span>
          </h1>
          <p>
            Upload your construction contracts. Our multi-agent AI system detects
            hidden risks, clause inconsistencies, regulatory gaps, and cost
            anomalies — in seconds, not weeks.
          </p>
          <div className="hero-buttons">
            <Link href="/dashboard/upload" className="btn btn-primary btn-lg">
              📄 Upload Contract
            </Link>
            <Link href="/dashboard" className="btn btn-secondary btn-lg">
              View Demo →
            </Link>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <div className="stat-value">4</div>
              <div className="stat-label">AI Agents</div>
            </div>
            <div className="hero-stat">
              <div className="stat-value">98%</div>
              <div className="stat-label">Clause Detection</div>
            </div>
            <div className="hero-stat">
              <div className="stat-value">&lt;60s</div>
              <div className="stat-label">Analysis Time</div>
            </div>
            <div className="hero-stat">
              <div className="stat-value">FIDIC</div>
              <div className="stat-label">Red · Yellow · Silver</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="features">
        <div className="container">
          <div className="section-header">
            <h2>4 Specialized <span className="text-gradient">AI Agents</span></h2>
            <p>
              Each agent is trained on FIDIC standards and international
              construction law to provide deep, automated analysis.
            </p>
          </div>

          <div className="grid grid-4 gap-lg">
            <div className="glass-card feature-card animate-fade-in-up delay-1">
              <div className="feature-icon">🔍</div>
              <h3>Risk Detector</h3>
              <p>
                Identifies hidden risks: penalty clauses, force majeure gaps,
                liability imbalances, and unfair dispute resolution terms
                across FIDIC Red, Yellow, and Silver Books.
              </p>
            </div>

            <div className="glass-card feature-card animate-fade-in-up delay-2">
              <div className="feature-icon">📐</div>
              <h3>Consistency Checker</h3>
              <p>
                Cross-references BOQ quantities, technical specifications,
                and contract drawings to detect discrepancies, missing items,
                and measurement conflicts.
              </p>
            </div>

            <div className="glass-card feature-card animate-fade-in-up delay-3">
              <div className="feature-icon">⚖️</div>
              <h3>Regulatory Auditor</h3>
              <p>
                Validates compliance with FIDIC standard forms, local building
                codes, environmental regulations, and health & safety
                requirements.
              </p>
            </div>

            <div className="glass-card feature-card animate-fade-in-up delay-4">
              <div className="feature-icon">💰</div>
              <h3>Cost Analyst</h3>
              <p>
                Examines unit prices against market benchmarks, detects
                unrealistic pricing, provisional sums, and analyzes price
                adjustment formula fairness.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-section" id="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2>How It <span className="text-gradient">Works</span></h2>
            <p>From document upload to comprehensive risk report in three steps.</p>
          </div>

          <div className="steps">
            <div className="glass-card step-card animate-fade-in-up delay-1">
              <div className="step-number">1</div>
              <h3>Upload Contracts</h3>
              <p>
                Upload FIDIC contract documents as PDF — Conditions of Contract,
                BOQ, Specifications, Drawings schedules.
              </p>
            </div>

            <div className="glass-card step-card animate-fade-in-up delay-2">
              <div className="step-number">2</div>
              <h3>AI Analysis</h3>
              <p>
                4 specialized agents simultaneously analyze every clause,
                cross-referencing FIDIC standards, market data, and regulations.
              </p>
            </div>

            <div className="glass-card step-card animate-fade-in-up delay-3">
              <div className="step-number">3</div>
              <h3>Risk Report</h3>
              <p>
                Get a comprehensive risk report with severity scoring,
                specific clause references, and actionable recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Standards */}
      <section className="cta-section" id="standards">
        <div className="glass-card cta-box">
          <h2>Built for <span className="text-gradient">FIDIC Standards</span></h2>
          <p>
            Whether you work with Red Book (Construction), Yellow Book
            (Design-Build), or Silver Book (EPC/Turnkey) — ContractAI
            understands your contracts and identifies risks specific to each
            form.
          </p>
          <Link href="/dashboard/upload" className="btn btn-primary btn-lg">
            🚀 Start Analyzing
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <p>© 2025 ContractAI — AI-Powered FIDIC Contract Analysis Platform</p>
        </div>
      </footer>
    </>
  );
}

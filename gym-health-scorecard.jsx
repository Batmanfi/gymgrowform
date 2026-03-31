import { useState, useEffect, useRef } from "react";

const STEPS = [
  {
    id: "revenue",
    question: "What's your gym's monthly revenue?",
    subtitle: "Your best estimate is fine — we'll keep it between us.",
    type: "currency",
    prefix: "£",
    placeholder: "e.g. 12000",
    key: "monthlyRevenue",
  },
  {
    id: "members",
    question: "How many active members do you have?",
    subtitle: "Paying members who've attended in the last 30 days.",
    type: "number",
    placeholder: "e.g. 120",
    key: "activeMembers",
  },
  {
    id: "newMembers",
    question: "How many new members joined last month?",
    subtitle: "Brand new sign-ups, not including re-joins.",
    type: "number",
    placeholder: "e.g. 8",
    key: "newMembers",
  },
  {
    id: "lostMembers",
    question: "How many members did you lose last month?",
    subtitle: "Cancellations, no-shows who dropped off, freezes that never came back.",
    type: "number",
    placeholder: "e.g. 5",
    key: "lostMembers",
  },
  {
    id: "hoursCoaching",
    question: "How many hours a week do YOU spend coaching?",
    subtitle: "On the gym floor, delivering sessions — not admin or sales.",
    type: "number",
    placeholder: "e.g. 25",
    key: "hoursCoaching",
  },
  {
    id: "hoursTotal",
    question: "How many total hours a week do you work ON the business?",
    subtitle: "Everything: coaching, admin, sales, marketing, cleaning... all of it.",
    type: "number",
    placeholder: "e.g. 50",
    key: "hoursTotal",
  },
];

function calculateResults(data) {
  const revenue = parseFloat(data.monthlyRevenue) || 0;
  const members = parseFloat(data.activeMembers) || 1;
  const newM = parseFloat(data.newMembers) || 0;
  const lostM = parseFloat(data.lostMembers) || 0;
  const coaching = parseFloat(data.hoursCoaching) || 0;
  const total = parseFloat(data.hoursTotal) || 1;

  const avgRevPerMember = revenue / members;
  const churnRate = ((lostM / members) * 100);
  const acquisitionRate = ((newM / members) * 100);
  const netGrowth = newM - lostM;
  const ownerDependency = ((coaching / total) * 100);
  const estimatedLTV = churnRate > 0 ? avgRevPerMember / (churnRate / 100) : avgRevPerMember * 24;

  // Scoring (each out of 20, total out of 100)
  // 1. Revenue per member
  let revenueScore = avgRevPerMember >= 100 ? 20 : avgRevPerMember >= 75 ? 16 : avgRevPerMember >= 50 ? 12 : avgRevPerMember >= 30 ? 8 : 4;

  // 2. Churn
  let churnScore = churnRate <= 3 ? 20 : churnRate <= 5 ? 16 : churnRate <= 8 ? 12 : churnRate <= 12 ? 8 : 4;

  // 3. Acquisition
  let acquisitionScore = acquisitionRate >= 15 ? 20 : acquisitionRate >= 10 ? 16 : acquisitionRate >= 7 ? 12 : acquisitionRate >= 4 ? 8 : 4;

  // 4. Net growth
  let growthScore = netGrowth >= 10 ? 20 : netGrowth >= 5 ? 16 : netGrowth >= 1 ? 12 : netGrowth === 0 ? 8 : 4;

  // 5. Owner dependency (lower is better)
  let dependencyScore = ownerDependency <= 10 ? 20 : ownerDependency <= 25 ? 16 : ownerDependency <= 40 ? 12 : ownerDependency <= 60 ? 8 : 4;

  const totalScore = revenueScore + churnScore + acquisitionScore + growthScore + dependencyScore;

  const metrics = [
    {
      label: "Avg Revenue / Member",
      value: `£${avgRevPerMember.toFixed(0)}`,
      score: revenueScore,
      insight: avgRevPerMember >= 75 ? "Strong — you're extracting good value per head." : avgRevPerMember >= 50 ? "Decent, but there's room to increase through upsells or pricing." : "Low. This is capping your growth. Pricing or offer structure needs work.",
      benchmark: "£75–£120/mo",
    },
    {
      label: "Monthly Churn Rate",
      value: `${churnRate.toFixed(1)}%`,
      score: churnScore,
      insight: churnRate <= 5 ? "Solid retention. Your members are sticking." : churnRate <= 8 ? "Watch this. A few small fixes could make a big difference." : "This is bleeding you dry. Every new member is replacing a lost one.",
      benchmark: "Under 5%",
    },
    {
      label: "Acquisition Rate",
      value: `${acquisitionRate.toFixed(1)}%`,
      score: acquisitionScore,
      insight: acquisitionRate >= 10 ? "Good flow of new members coming in." : acquisitionRate >= 5 ? "You're getting some, but your pipeline needs work." : "Not enough new blood. Marketing and sales need attention.",
      benchmark: "10%+ of base",
    },
    {
      label: "Net Member Growth",
      value: `${netGrowth >= 0 ? "+" : ""}${netGrowth}`,
      score: growthScore,
      insight: netGrowth >= 5 ? "You're growing — nice." : netGrowth >= 0 ? "Treading water. Growth has stalled." : "You're shrinking. This needs fixing fast.",
      benchmark: "+5 or more",
    },
    {
      label: "Owner Dependency",
      value: `${ownerDependency.toFixed(0)}%`,
      score: dependencyScore,
      insight: ownerDependency <= 25 ? "You've built some freedom. Keep going." : ownerDependency <= 50 ? "You're still too involved on the floor. Time to delegate." : "You ARE the business. If you stop, it stops. That's the problem.",
      benchmark: "Under 20%",
    },
  ];

  let grade, gradeColor, headline, body;
  if (totalScore >= 85) {
    grade = "A"; gradeColor = "#22c55e"; headline = "Your gym is in great shape."; body = "You're ahead of most independent gym owners. The question is: what's the next level look like?";
  } else if (totalScore >= 70) {
    grade = "B"; gradeColor = "#84cc16"; headline = "Solid foundations, but you're leaving money on the table."; body = "A few targeted changes could unlock serious growth — and free up your time.";
  } else if (totalScore >= 55) {
    grade = "C"; gradeColor = "#eab308"; headline = "Your gym is underperforming."; body = "You're working harder than you should be for the results you're getting. The systems aren't there yet.";
  } else if (totalScore >= 40) {
    grade = "D"; gradeColor = "#f97316"; headline = "You're stuck — and you probably feel it."; body = "Long hours, inconsistent revenue, and no clear path forward. This is fixable, but not by doing more of the same.";
  } else {
    grade = "F"; gradeColor = "#ef4444"; headline = "Your gym needs urgent attention."; body = "The numbers are telling a clear story. Without intervention, this trajectory leads somewhere you don't want to go.";
  }

  return { metrics, totalScore, grade, gradeColor, headline, body, estimatedLTV };
}

function AnimatedNumber({ value, duration = 1200 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = value;
    const startTime = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    tick();
  }, [value, duration]);
  return display;
}

function ScoreRing({ score, maxScore = 100, color, size = 160 }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setProgress(score / maxScore), 100);
    return () => clearTimeout(timer);
  }, [score, maxScore]);
  const strokeWidth = 8;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - progress * circumference;

  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={strokeWidth} />
      <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={color} strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.16, 1, 0.3, 1)" }} />
    </svg>
  );
}

function MiniBar({ score, max = 20 }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth((score / max) * 100), 200);
    return () => clearTimeout(t);
  }, [score, max]);
  const color = score >= 16 ? "#22c55e" : score >= 12 ? "#eab308" : "#ef4444";
  return (
    <div style={{ width: "100%", height: 6, borderRadius: 3, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
      <div style={{ width: `${width}%`, height: "100%", borderRadius: 3, background: color, transition: "width 1s cubic-bezier(0.16, 1, 0.3, 1)" }} />
    </div>
  );
}

export default function GymHealthScorecard() {
  const [step, setStep] = useState(-1); // -1 = intro
  const [answers, setAnswers] = useState({});
  const [currentValue, setCurrentValue] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [resultsReady, setResultsReady] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (step >= 0 && step < STEPS.length && inputRef.current) {
      inputRef.current.focus();
    }
  }, [step]);

  const handleNext = () => {
    if (step >= 0 && step < STEPS.length) {
      const key = STEPS[step].key;
      const val = currentValue.replace(/[^0-9.]/g, "");
      if (!val) return;
      setAnswers(prev => ({ ...prev, [key]: val }));
      setCurrentValue("");
    }
    if (step + 1 >= STEPS.length) {
      setShowResults(true);
      setTimeout(() => setResultsReady(true), 400);
    } else {
      setStep(step + 1);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleNext();
  };

  const results = showResults ? calculateResults(answers) : null;

  // --- STYLES ---
  const fonts = `@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');`;

  const responsiveCSS = `
    @media (max-width: 640px) {
      .email-form-container {
        flex-direction: column !important;
        gap: 12px !important;
      }
      .email-input {
        width: 100% !important;
      }
      .email-button {
        width: 100% !important;
        padding: 14px 24px !important;
      }
      .metric-row {
        flex-direction: column !important;
        align-items: flex-start !important;
        gap: 8px !important;
      }
      .metric-value {
        font-size: 20px !important;
      }
      .metric-benchmark {
        align-self: flex-start !important;
        margin-top: 4px !important;
      }
      .cta-box {
        padding: 28px 20px !important;
      }
      .ltv-value {
        font-size: 32px !important;
      }
      .intro-description {
        font-size: 15px !important;
      }
      .score-ring-size {
        width: 140px !important;
        height: 140px !important;
      }
      .score-number {
        font-size: 44px !important;
      }
    }
  `;

  const containerStyle = {
    minHeight: "100vh",
    background: "#0a0a0a",
    color: "#f5f5f0",
    fontFamily: "'Manrope', sans-serif",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: showResults ? "flex-start" : "center",
    padding: showResults ? "32px 16px 60px" : "32px 16px",
    boxSizing: "border-box",
    overflow: "auto",
  };

  // INTRO SCREEN
  if (step === -1) {
    return (
      <div style={containerStyle}>
        <style>{fonts}{responsiveCSS}</style>
        <div style={{ maxWidth: 520, width: "100%", textAlign: "center", padding: "0 4px" }}>
          <div style={{ display: "inline-block", padding: "6px 16px", borderRadius: 100, border: "1px solid rgba(255,255,255,0.12)", fontSize: 12, fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.5)", marginBottom: 32 }}>
            Free 2-Minute Assessment
          </div>
          <h1 style={{ fontFamily: "'Manrope', sans-serif", fontSize: "clamp(28px, 8vw, 52px)", fontWeight: 900, lineHeight: 1.1, margin: "0 0 20px", letterSpacing: "-0.02em" }}>
            How Healthy Is<br />Your Gym?
          </h1>
          <p className="intro-description" style={{ fontSize: 17, lineHeight: 1.6, color: "rgba(255,255,255,0.85)", margin: "0 0 40px", maxWidth: 420, marginLeft: "auto", marginRight: "auto" }}>
            Answer 6 quick questions about your numbers. Get a personalised score across the 5 metrics that actually matter — plus a clear picture of what to fix first.
          </p>
          <button onClick={() => setStep(0)} style={{
            background: "linear-gradient(135deg, #1A9EDB 0%, #0D7AB8 100%)", color: "#ffffff", border: "none", padding: "16px 48px", borderRadius: 100, fontSize: 16, fontWeight: 700, fontFamily: "'Manrope', sans-serif", cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s", width: "auto", maxWidth: "100%",
          }}
          onMouseEnter={e => { e.target.style.transform = "scale(1.04)"; e.target.style.boxShadow = "0 8px 40px rgba(245,245,240,0.15)"; }}
          onMouseLeave={e => { e.target.style.transform = "scale(1)"; e.target.style.boxShadow = "none"; }}
          >
            Rate My Gym →
          </button>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.25)", marginTop: 20 }}>Built by GymGrow</p>
        </div>
      </div>
    );
  }

  // RESULTS SCREEN
  if (showResults && results) {
    return (
      <div style={containerStyle}>
        <style>{fonts}{responsiveCSS}</style>
        <div style={{ maxWidth: 600, width: "100%", opacity: resultsReady ? 1 : 0, transform: resultsReady ? "translateY(0)" : "translateY(20px)", transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1)", padding: "0 4px" }}>
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={{ display: "inline-block", padding: "6px 16px", borderRadius: 100, border: "1px solid rgba(255,255,255,0.12)", fontSize: 12, fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.5)", marginBottom: 32 }}>
              Your Gym Health Score
            </div>

            {/* Score ring */}
            <div className="score-ring-size" style={{ position: "relative", display: "inline-block", marginBottom: 24 }}>
              <ScoreRing score={results.totalScore} color={results.gradeColor} size={180} />
              <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%) rotate(0deg)", textAlign: "center" }}>
                <div className="score-number" style={{ fontFamily: "'Manrope', sans-serif", fontSize: 56, fontWeight: 900, lineHeight: 1, color: results.gradeColor }}>
                  <AnimatedNumber value={results.totalScore} />
                </div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", fontWeight: 500 }}>out of 100</div>
              </div>
            </div>

            <h2 style={{ fontFamily: "'Manrope', sans-serif", fontSize: "clamp(20px, 5vw, 30px)", fontWeight: 700, lineHeight: 1.25, margin: "0 0 12px", padding: "0 8px" }}>
              {results.headline}
            </h2>
            <p style={{ fontSize: "clamp(14px, 3vw, 15px)", lineHeight: 1.6, color: "rgba(255,255,255,0.85)", maxWidth: 440, margin: "0 auto", padding: "0 8px" }}>
              {results.body}
            </p>
          </div>

          {/* Metric breakdown */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 48 }}>
            {results.metrics.map((m, i) => (
              <div key={i} style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "18px 16px",
                opacity: resultsReady ? 1 : 0, transform: resultsReady ? "translateY(0)" : "translateY(12px)",
                transition: `all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${0.15 * i}s`
              }}>
                <div className="metric-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
                  <span style={{ fontSize: "clamp(11px, 2.5vw, 13px)", fontWeight: 500, color: "rgba(255,255,255,0.45)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{m.label}</span>
                  <span className="metric-value" style={{ fontSize: 24, fontWeight: 700, fontFamily: "'Manrope', sans-serif" }}>{m.value}</span>
                </div>
                <MiniBar score={m.score} />
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
                  <span style={{ fontSize: "clamp(12px, 2.8vw, 13px)", color: "rgba(255,255,255,0.45)", lineHeight: 1.5 }}>{m.insight}</span>
                  <span className="metric-benchmark" style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", alignSelf: "flex-end" }}>Target: {m.benchmark}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Estimated LTV callout */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "20px 16px", textAlign: "center", marginBottom: 48 }}>
            <div style={{ fontSize: "clamp(11px, 2.5vw, 12px)", fontWeight: 500, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Estimated Member Lifetime Value</div>
            <div className="ltv-value" style={{ fontFamily: "'Manrope', sans-serif", fontSize: 42, fontWeight: 900, color: "#f5f5f0" }}>
              £{Math.round(results.estimatedLTV).toLocaleString()}
            </div>
            <div style={{ fontSize: "clamp(12px, 2.8vw, 13px)", color: "rgba(255,255,255,0.35)", marginTop: 6 }}>Based on your current avg revenue and churn rate</div>
          </div>

          {/* CTA */}
          <div className="cta-box" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: "36px 32px", textAlign: "center" }}>
            {!submitted ? (
              <>
                <h3 style={{ fontFamily: "'Manrope', sans-serif", fontSize: "clamp(20px, 5vw, 24px)", fontWeight: 700, margin: "0 0 10px" }}>
                  Want the full breakdown?
                </h3>
                <p style={{ fontSize: "clamp(13px, 3vw, 14px)", color: "rgba(255,255,255,0.85)", margin: "0 0 24px", lineHeight: 1.6 }}>
                  Get a personalised action plan showing exactly which lever to pull first — sent straight to your inbox.
                </p>
                <div className="email-form-container" style={{ display: "flex", gap: 10, maxWidth: 400, margin: "0 auto" }}>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Your email"
                    className="email-input"
                    style={{
                      flex: 1, padding: "14px 18px", borderRadius: 100, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)", color: "#f5f5f0", fontSize: 14, fontFamily: "'Manrope', sans-serif", outline: "none",
                    }}
                    onFocus={e => e.target.style.borderColor = "rgba(255,255,255,0.3)"}
                    onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.12)"}
                    onKeyDown={e => { if (e.key === "Enter" && email) setSubmitted(true); }}
                  />
                  <button
                    onClick={() => { if (email) setSubmitted(true); }}
                    className="email-button"
                    style={{
                      background: "linear-gradient(135deg, #1A9EDB 0%, #0D7AB8 100%)", color: "#ffffff", border: "none", padding: "14px 28px", borderRadius: 100, fontSize: 14, fontWeight: 700, fontFamily: "'Manrope', sans-serif", cursor: "pointer", whiteSpace: "nowrap", transition: "transform 0.2s",
                    }}
                    onMouseEnter={e => e.target.style.transform = "scale(1.03)"}
                    onMouseLeave={e => e.target.style.transform = "scale(1)"}
                  >
                    Send It
                  </button>
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 32, marginBottom: 12 }}>✓</div>
                <h3 style={{ fontFamily: "'Manrope', sans-serif", fontSize: "clamp(20px, 5vw, 24px)", fontWeight: 700, margin: "0 0 10px" }}>
                  You're in.
                </h3>
                <p style={{ fontSize: "clamp(13px, 3vw, 14px)", color: "rgba(255,255,255,0.85)", margin: 0, lineHeight: 1.6 }}>
                  Check your inbox. We'll show you exactly what to focus on first.
                </p>
              </>
            )}
          </div>

          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.2)", textAlign: "center", marginTop: 24 }}>Built by GymGrow · gymgrow.co.uk</p>
        </div>
      </div>
    );
  }

  // QUESTION STEPS
  const currentStep = STEPS[step];
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div style={containerStyle}>
      <style>{fonts}{responsiveCSS}</style>
      <div style={{ maxWidth: 520, width: "100%", padding: "0 4px" }}>
        {/* Progress bar */}
        <div style={{ width: "100%", height: 3, borderRadius: 2, background: "rgba(255,255,255,0.06)", marginBottom: 48, overflow: "hidden" }}>
          <div style={{ width: `${progress}%`, height: "100%", background: "linear-gradient(135deg, #1A9EDB 0%, #0D7AB8 100%)", borderRadius: 2, transition: "width 0.5s cubic-bezier(0.16, 1, 0.3, 1)" }} />
        </div>

        {/* Step counter */}
        <div style={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>
          Question {step + 1} of {STEPS.length}
        </div>

        {/* Question */}
        <h2 style={{ fontFamily: "'Manrope', sans-serif", fontSize: "clamp(22px, 6vw, 36px)", fontWeight: 700, lineHeight: 1.2, margin: "0 0 12px", letterSpacing: "-0.01em" }}>
          {currentStep.question}
        </h2>
        <p style={{ fontSize: "clamp(13px, 3.5vw, 14px)", color: "rgba(255,255,255,0.4)", margin: "0 0 36px", lineHeight: 1.5 }}>
          {currentStep.subtitle}
        </p>

        {/* Input */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
          {currentStep.prefix && (
            <span style={{ fontSize: "clamp(24px, 6vw, 32px)", fontWeight: 700, color: "rgba(255,255,255,0.2)" }}>{currentStep.prefix}</span>
          )}
          <input
            ref={inputRef}
            type="text"
            inputMode="decimal"
            value={currentValue}
            onChange={e => setCurrentValue(e.target.value.replace(/[^0-9.]/g, ""))}
            onKeyDown={handleKeyDown}
            placeholder={currentStep.placeholder}
            style={{
              flex: 1, fontSize: "clamp(24px, 6vw, 32px)", fontWeight: 700, fontFamily: "'Manrope', sans-serif", background: "none", border: "none", borderBottom: "2px solid rgba(255,255,255,0.15)", padding: "8px 0", color: "#f5f5f0", outline: "none", transition: "border-color 0.3s",
            }}
            onFocus={e => e.target.style.borderBottomColor = "rgba(255,255,255,0.5)"}
            onBlur={e => e.target.style.borderBottomColor = "rgba(255,255,255,0.15)"}
          />
        </div>

        {/* Navigation */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <button
            onClick={() => { if (step > 0) { setStep(step - 1); setCurrentValue(answers[STEPS[step - 1].key] || ""); } }}
            style={{
              background: "none", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)", padding: "12px 24px", borderRadius: 100, fontSize: 14, fontFamily: "'Manrope', sans-serif", cursor: step > 0 ? "pointer" : "default", opacity: step > 0 ? 1 : 0, transition: "all 0.3s",
            }}
          >
            ← Back
          </button>
          <button
            onClick={handleNext}
            disabled={!currentValue}
            style={{
              background: currentValue ? "linear-gradient(135deg, #1A9EDB 0%, #0D7AB8 100%)" : "rgba(255,255,255,0.06)", color: currentValue ? "#ffffff" : "rgba(255,255,255,0.2)", border: "none", padding: "14px 36px", borderRadius: 100, fontSize: 15, fontWeight: 700, fontFamily: "'Manrope', sans-serif", cursor: currentValue ? "pointer" : "default", transition: "all 0.3s",
            }}
          >
            {step === STEPS.length - 1 ? "See My Score" : "Next →"}
          </button>
        </div>
      </div>
    </div>
  );
}

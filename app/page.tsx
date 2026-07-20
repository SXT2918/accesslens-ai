"use client";

import { useMemo, useState } from "react";

type Lens = "plain" | "vision" | "screen" | "language" | "mobile";
type Impact = "High" | "Medium" | "Low";
type Barrier = { id: string; lens: Lens; impact: Impact; title: string; problem: string; fix: string };

const lensInfo: Record<Lens, { label: string; short: string }> = {
  plain: { label: "Plain language", short: "Reading" },
  vision: { label: "Low vision", short: "Visual" },
  screen: { label: "Screen readers", short: "Structure" },
  language: { label: "English learners", short: "Language" },
  mobile: { label: "Mobile & low data", short: "Device" },
};

const samples = {
  service: {
    name: "Public service notice",
    text: `NOTICE OF ELIGIBILITY DETERMINATION\n\nApplicants must effectuate submission of the requisite documentation no later than 17:00 on 08/12/26. Failure to comply will result in automatic termination of consideration.\n\nClick here to proceed. Supporting documentation should be consolidated into a single PDF not exceeding 20 MB. Applicants requiring accommodations must contact the department through the normal channel.`,
  },
  event: {
    name: "Community event",
    text: `COMMUNITY TECHNOLOGY DAY\n\nJoin us Saturday, August 15, from 10 a.m. to 2 p.m. at the Central Library, 40 King Street. Entry is free.\n\nThe building has a step-free entrance on King Street. Live captions and quiet seating are available. To request another accommodation, call 416-555-0142 by August 10.\n\nRegister for Technology Day`,
  },
  application: {
    name: "Program application",
    text: `Applications are now open for the 2026 Digital Skills Grant. You may apply if you live in Ontario, are 18 or older, and run a business with fewer than 10 employees.\n\nWhat you need:\n1. Business registration number\n2. A short project plan\n3. Your 2025 revenue total\n\nApply by August 12, 2026, at 5 p.m. Eastern time. There is no application fee. Email help@accesslens.example if you need help or another format.`,
  },
} as const;

const jargon = ["effectuate", "requisite", "determination", "pursuant", "herein", "commence", "consolidated", "termination of consideration", "normal channel"];

function analyze(text: string): Barrier[] {
  const lower = text.toLowerCase();
  const sentences = text.split(/[.!?]+/).map((part) => part.trim()).filter(Boolean);
  const averageWords = sentences.length ? sentences.reduce((sum, sentence) => sum + sentence.split(/\s+/).length, 0) / sentences.length : 0;
  const barriers: Barrier[] = [];
  const foundJargon = jargon.filter((word) => lower.includes(word));

  if (foundJargon.length) barriers.push({ id: "jargon", lens: "plain", impact: "High", title: "Official language hides the action", problem: `Terms such as “${foundJargon.slice(0, 2).join("” and “")}” make a simple instruction harder to understand.`, fix: "Use common words and lead with what the person needs to do." });
  if (averageWords > 18) barriers.push({ id: "dense", lens: "plain", impact: "Medium", title: "Sentences carry too many ideas", problem: `The average sentence is ${Math.round(averageWords)} words long, increasing reading effort.`, fix: "Break each requirement into one short sentence or a numbered step." });
  if (/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/.test(text)) barriers.push({ id: "date", lens: "language", impact: "High", title: "The deadline date is ambiguous", problem: "A numeric date can mean different days in different countries.", fix: "Spell out the month and include the year and time zone." });
  if (/click here|learn more|read more/i.test(text)) barriers.push({ id: "link", lens: "screen", impact: "High", title: "The link does not explain its destination", problem: "“Click here” gives little meaning when a screen reader lists links out of context.", fix: "Name the action, for example “Start your application.”" });
  if (/^[A-Z\s]{12,}$/m.test(text)) barriers.push({ id: "caps", lens: "vision", impact: "Medium", title: "All-capital text is harder to scan", problem: "Long capitalized headings have less distinctive word shapes and can feel like an alert.", fix: "Use sentence case and rely on size and weight for emphasis." });
  if (!/\b(step|1\.|first|what you need|how to)\b/i.test(text)) barriers.push({ id: "steps", lens: "mobile", impact: "Medium", title: "The required steps are buried", problem: "People on a small screen have to search a dense paragraph for the main action.", fix: "Turn requirements into a short numbered checklist." });
  if (!/email|call|phone|contact|@|\d{3}[-.\s]\d{3}[-.\s]\d{4}/i.test(text)) barriers.push({ id: "help", lens: "language", impact: "Medium", title: "There is no clear way to get help", problem: "People who misunderstand a requirement do not know where to ask a question.", fix: "Add a plainly labelled help option and expected response time." });
  if (/pdf/i.test(text) && !/html|web page|another format|accessible format/i.test(text)) barriers.push({ id: "format", lens: "screen", impact: "High", title: "The process depends on one file format", problem: "A single PDF-only route may not work with every assistive tool or device.", fix: "Offer an accessible web option or a way to request another format." });
  if (!/free|fee|cost|\$/.test(lower)) barriers.push({ id: "cost", lens: "plain", impact: "Low", title: "The cost is not stated", problem: "People may abandon the process when they cannot tell whether a fee applies.", fix: "Say clearly whether the service is free or name the exact fee." });

  return barriers;
}

function clearerVersion(text: string) {
  let improved = text
    .replace(/NOTICE OF ELIGIBILITY DETERMINATION/gi, "Application decision notice")
    .replace(/Applicants must effectuate submission of the requisite documentation/gi, "Send the required documents")
    .replace(/no later than 17:00 on 08\/12\/26/gi, "by August 12, 2026, at 5 p.m. Eastern time")
    .replace(/Failure to comply will result in automatic termination of consideration\./gi, "If we do not receive them by the deadline, we cannot review your application.")
    .replace(/Click here to proceed\./gi, "Start your application.")
    .replace(/Supporting documentation should be consolidated into a single PDF not exceeding 20 MB\./gi, "Combine your documents in one PDF smaller than 20 MB.")
    .replace(/Applicants requiring accommodations must contact the department through the normal channel\./gi, "Need another format or accommodation? Contact the program team for help.")
    .replace(/effectuate/gi, "complete")
    .replace(/requisite/gi, "required")
    .replace(/consolidated/gi, "combined")
    .replace(/termination of consideration/gi, "end of the review");

  if (improved === text) {
    improved = text.replace(/\bClick here\b/gi, "Open the next step").replace(/\butilize\b/gi, "use");
  }
  return improved;
}

function Logo() { return <span className="lens-logo" aria-hidden="true"><i /><i /><b>+</b></span>; }

export default function Home() {
  const [content, setContent] = useState(samples.service.text);
  const [activeSample, setActiveSample] = useState<keyof typeof samples>("service");
  const [activeLenses, setActiveLenses] = useState<Record<Lens, boolean>>({ plain: true, vision: true, screen: true, language: true, mobile: true });
  const [analyzed, setAnalyzed] = useState(true);
  const [showImproved, setShowImproved] = useState(true);
  const [copied, setCopied] = useState(false);

  const allBarriers = useMemo(() => analyze(content), [content]);
  const visibleBarriers = allBarriers.filter((barrier) => activeLenses[barrier.lens]);
  const penalty = visibleBarriers.reduce((sum, barrier) => sum + (barrier.impact === "High" ? 13 : barrier.impact === "Medium" ? 8 : 4), 0);
  const score = Math.max(18, 100 - penalty);
  const improved = useMemo(() => clearerVersion(content), [content]);

  function selectSample(key: keyof typeof samples) {
    setActiveSample(key); setContent(samples[key].text); setAnalyzed(true); setShowImproved(true); setCopied(false);
  }

  function toggleLens(lens: Lens) { setActiveLenses((current) => ({ ...current, [lens]: !current[lens] })); }

  async function copyText() {
    await navigator.clipboard?.writeText(improved); setCopied(true); window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#home" aria-label="AccessLens AI home"><Logo /><span>AccessLens <b>AI</b></span></a>
        <nav aria-label="Main navigation"><a href="#analyzer">Analyzer</a><a href="#results">Access report</a><a href="#purpose">Purpose</a></nav>
        <a className="header-cta" href="#analyzer">Check your content</a>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <span className="kicker"><i /> Public-interest AI</span>
          <h1>See who your content <em>leaves behind.</em></h1>
          <p>AccessLens reviews public information through the experiences of real people—then turns confusing barriers into clear, practical fixes.</p>
          <div className="hero-actions"><a href="#analyzer">Open the access check <span>↘</span></a><p><strong>5</strong> access perspectives<br />in one review</p></div>
        </div>
        <div className="people-map" aria-label="Five access perspectives">
          <div className="map-center"><Logo /><strong>One message</strong><span>Different experiences</span></div>
          <div className="person person-a"><span>Aa</span><p><b>New reader</b>Plain language</p></div>
          <div className="person person-b"><span>◐</span><p><b>Low vision</b>Visual clarity</p></div>
          <div className="person person-c"><span>⌁</span><p><b>Screen reader</b>Clear structure</p></div>
          <div className="person person-d"><span>文</span><p><b>English learner</b>Direct wording</p></div>
          <div className="person person-e"><span>▯</span><p><b>Phone user</b>Small screen</p></div>
        </div>
      </section>

      <section className="analyzer" id="analyzer">
        <div className="section-title"><span>01 / Check</span><div><h2>Put your content under a different lens.</h2><p>Paste a notice, application, web page, or public message. Nothing is uploaded in this first version.</p></div></div>
        <div className="sample-row" role="group" aria-label="Sample content">
          {(Object.keys(samples) as Array<keyof typeof samples>).map((key) => <button key={key} className={activeSample === key ? "active" : ""} onClick={() => selectSample(key)}>{samples[key].name}</button>)}
        </div>
        <div className="analysis-board">
          <div className="content-input">
            <div className="panel-label"><label htmlFor="content">Your public-facing content</label><span>{content.split(/\s+/).filter(Boolean).length} words</span></div>
            <textarea id="content" rows={15} value={content} onChange={(event) => { setContent(event.target.value); setAnalyzed(false); }} />
            <div className="input-footer"><span><i /> Private to this browser</span><button onClick={() => setAnalyzed(true)}>Run access check <b>→</b></button></div>
          </div>
          <aside className="lens-picker">
            <span className="panel-label">Choose perspectives</span>
            {(Object.keys(lensInfo) as Lens[]).map((lens, index) => (
              <button key={lens} className={activeLenses[lens] ? "selected" : ""} onClick={() => toggleLens(lens)} aria-pressed={activeLenses[lens]}>
                <span>{String(index + 1).padStart(2, "0")}</span><b>{lensInfo[lens].label}</b><i>{activeLenses[lens] ? "✓" : "+"}</i>
              </button>
            ))}
          </aside>
        </div>
      </section>

      <section className="results" id="results">
        <div className="section-title light"><span>02 / Understand</span><div><h2>Your access report</h2><p>A score starts the conversation. The useful part is seeing the barrier, who it affects, and how to fix it.</p></div></div>
        <div className="report-top">
          <div className="score-block">
            <span>Access score</span><div><strong>{analyzed ? score : "—"}</strong><small>/ 100</small></div>
            <p>{analyzed ? (score >= 85 ? "Strong foundation" : score >= 65 ? "Some barriers remain" : "Important barriers found") : "Run the check to update"}</p>
          </div>
          <div className="profile-block">
            <div className="profile-heading"><span>Access profile</span><small>{visibleBarriers.length} barriers across {new Set(visibleBarriers.map((item) => item.lens)).size} selected perspectives</small></div>
            {(Object.keys(lensInfo) as Lens[]).map((lens) => {
              const count = allBarriers.filter((barrier) => barrier.lens === lens).length;
              const value = Math.max(28, 92 - count * 28);
              return <div className={`profile-line ${activeLenses[lens] ? "" : "inactive"}`} key={lens}><span>{lensInfo[lens].short}</span><i><b style={{ width: `${value}%` }} /></i><strong>{activeLenses[lens] ? value : "—"}</strong></div>;
            })}
          </div>
        </div>
        <div className="barrier-list">
          {analyzed && visibleBarriers.length ? visibleBarriers.map((barrier, index) => (
            <article className="barrier" key={barrier.id}>
              <div className="barrier-no">{String(index + 1).padStart(2, "0")}</div>
              <div className="barrier-main"><div><span className={`impact ${barrier.impact.toLowerCase()}`}>{barrier.impact} impact</span><span className="lens-name">{lensInfo[barrier.lens].label}</span></div><h3>{barrier.title}</h3><p>{barrier.problem}</p></div>
              <div className="barrier-fix"><span>Make it easier</span><p>{barrier.fix}</p></div>
            </article>
          )) : <article className="barrier empty"><strong>{analyzed ? "No barriers under the selected lenses." : "Your edits have not been checked yet."}</strong><p>{analyzed ? "Try another perspective or review the strong-content example." : "Run the access check to refresh this report."}</p></article>}
        </div>
      </section>

      <section className="rewrite">
        <div className="section-title"><span>03 / Improve</span><div><h2>Move from finding a problem to fixing it.</h2><p>The suggested version removes obvious wording barriers while keeping the original meaning.</p></div></div>
        <div className="rewrite-card">
          <div className="rewrite-tabs"><button className={!showImproved ? "active" : ""} onClick={() => setShowImproved(false)}>Original</button><button className={showImproved ? "active" : ""} onClick={() => setShowImproved(true)}>Clearer version</button><button className="copy" onClick={copyText}>{copied ? "Copied" : "Copy text"}</button></div>
          <div className={showImproved ? "rewrite-text improved" : "rewrite-text"}><span>{showImproved ? "Suggested revision" : "Original content"}</span><p>{showImproved ? improved : content}</p></div>
        </div>
      </section>

      <section className="purpose" id="purpose">
        <div><span className="kicker"><i /> Why this is different</span><h2>Not a chatbot.<br />A shared way to review access.</h2></div>
        <div className="purpose-grid">
          <article><span>01</span><h3>Several perspectives at once</h3><p>Instead of asking one imaginary “average user,” the report shows how the same message creates different barriers.</p></article>
          <article><span>02</span><h3>Evidence you can act on</h3><p>Every issue is tied to a person’s experience and a specific change—not a vague quality score.</p></article>
          <article><span>03</span><h3>Useful before publishing</h3><p>Teams can review notices, applications, and service information while there is still time to improve them.</p></article>
        </div>
      </section>

      <footer><div className="brand"><Logo /><span>AccessLens <b>AI</b></span></div><p>Better access begins with seeing the barrier.</p><span>Local browser MVP · 2026</span></footer>
    </main>
  );
}

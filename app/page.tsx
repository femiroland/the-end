"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, animate, motion } from "framer-motion";
import { Github } from "lucide-react";
import { QUESTIONS, Answers, analyse, timeline, isCrisis } from "@/lib/engine";
import { LEVELS, QUIPS, ROSTER, archetype, contradictions, rounds, letter, actions } from "@/lib/roast";
import GodsEye from "./gods-eye";

const TABS = [["The current you","Existing trajectory"],["The redemption arc","Alternative trajectory"],["The downfall","Worst-case exaggeration"]];
type Saved = { ref: string; date: string; a: Answers };
const read = (s: "local" | "session", k: string) => { try { return JSON.parse(window[`${s}Storage`].getItem(k) || "null"); } catch { return null; } };
const write = (s: "local" | "session", k: string, v: unknown) => { try { window[`${s}Storage`].setItem(k, JSON.stringify(v)); } catch {} };

function Count({ to }: { to: number }) {
 const [n, set] = useState(0);
 useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return set(to); const c = animate(0, to, { duration: 1, onUpdate: v => set(Math.round(v)) }); return () => c.stop(); }, [to]);
 return <>{n}</>;
}

export default function Home() {
 const [view, setView] = useState<"home"|"quiz"|"loading"|"result"|"eye">("home");
 const [a, setA] = useState<Answers>({});
 const [i, setI] = useState(0);
 const [tab, setTab] = useState(0);
 const [level, setLevel] = useState(3);
 const [round, setRound] = useState(0);
 const [history, setHistory] = useState<Saved[]>([]);
 const [include, setInclude] = useState(false);
 const [exposed, setExposed] = useState(false);
 const [style, setStyle] = useState(0);
 const [png, setPng] = useState<Blob | null>(null);
 const [note, setNote] = useState("");
 const [ready, setReady] = useState(false);

 useEffect(() => {
  const s = read("session","end-progress");
  if (s?.a) { setA(s.a); setI(s.i); setView(s.view === "loading" ? "result" : s.view); setLevel(s.level || 3); }
  setHistory(read("local","end-history") || []); setReady(true);
 }, []);
 useEffect(() => { if (ready) write("session","end-progress",{ a, i, view, level }); }, [ready,a,i,view,level]);
 useEffect(() => { window.scrollTo(0,0); if (view !== "loading") return; const t = setTimeout(() => setView("result"), 2200); return () => clearTimeout(t); }, [view]);

 const start = () => { setA({ 16: Math.floor(Math.random() * 1e9) }); setExposed(false); setI(0); setRound(0); setTab(0); setNote(""); setInclude(false); setView("quiz"); };
 const go = (id: string) => { setView("home"); setTimeout(() => document.getElementById(id)?.scrollIntoView(), 350); };
 const finish = (ans: Answers) => { setLevel(Number(ans[0]) < 18 ? 1 : ans[15] === 1 ? 2 : ans[15] === 2 ? 3 : 4); setView("loading"); };
 const next = (ans = a) => i < 15 ? setI(i+1) : finish(ans);

 useEffect(() => {
  if (view !== "quiz") return;
  const key = (e: KeyboardEvent) => { const n = Number(e.key) - 1; if (!(e.target as HTMLElement).matches("input,textarea") && QUESTIONS[i].o?.[n]) setA(p => ({ ...p, [i]: n })); };
  addEventListener("keydown", key); return () => removeEventListener("keydown", key);
 }, [view, i]);

 const q = QUESTIONS[i], val = a[i];
 const ageOk = Number(a[0]) >= 13 && Number(a[0]) <= 100;
 const valid = q.type === "age" ? ageOk : val !== undefined && val !== "";
 const r = analyse(a), t = timeline(a, r, tab, level);
 const arch = archetype(a), clashes = contradictions(a), heat = rounds(a, r, level);
 const summary = `THE END. I’m “${arch.name}”. ${r.headline} Execution: ${r.execution}/100. Potential: ${r.potential}/100.${include && r.ambition ? ` My ambition: ${r.ambition}.` : ""}`;

 const save = () => {
  const clean = { ...a }; delete clean[10]; delete clean[11]; delete clean[14];
  const list = [{ ref: r.ref, date: new Date().toLocaleDateString(), a: clean }, ...history.filter(h => h.ref !== r.ref)].slice(0,5);
  setHistory(list); write("local","end-history",list); setNote("Saved on this device, without your typed answers.");
 };
 const forget = (ref?: string) => { const list = ref ? history.filter(h => h.ref !== ref) : []; setHistory(list); write("local","end-history",list); if (!ref) { try { sessionStorage.clear(); localStorage.removeItem("end-history"); } catch {} setA({}); } };

 const card = () => new Promise<Blob>((ok, no) => {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
  const x = c.getContext("2d"); if (!x) return no();
  x.fillStyle = "#08090D"; x.fillRect(0,0,1080,1350);
  const g = x.createRadialGradient(900,100,0,900,100,800); g.addColorStop(0,"rgba(255,59,74,.28)"); g.addColorStop(1,"transparent"); x.fillStyle = g; x.fillRect(0,0,1080,1350);
  x.strokeStyle = "rgba(255,255,255,.12)"; x.lineWidth = 2; x.strokeRect(40,40,1000,1270);
  let y = 130;
  const text = (s: string, size: number, color = "#F5F5F5", max = 3, font = "'Chakra Petch', sans-serif") => {
   x.font = `${size}px ${font}`; x.fillStyle = color; const lines = [""];
   for (const ch of s.split(" ")) { const k = lines.length-1, test = lines[k] ? `${lines[k]} ${ch}` : ch; if (lines[k] && x.measureText(test).width > 900) lines.push(ch); else lines[k] = test; }
   if (lines.length > max) { lines.length = max; lines[max-1] += "…"; }
   for (const l of lines) { x.fillText(l,90,y,900); y += size*1.2; } y += 24;
  };
  text("THE END.",40,"#FF3B4A"); y += 30; text(arch.name,76,"#F5F5F5",3,"'Pixelify Sans', monospace");
  if (style === 0) {
   text(r.headline,36,"#9295A1",2);
   for (const [n,v] of t.bars.slice(0,3)) { text(`${n}  ${v}/100`,34); y -= 14; x.fillStyle = "#1c1e26"; x.fillRect(90,y-14,900,8); x.fillStyle = "#FF3B4A"; x.fillRect(90,y-14,9*v,8); y += 36; }
   text(include || !r.ambition ? t.verdict : t.verdict.split(`“${r.ambition}”`).join("your ambition").replace(". your", ". Your"),40,"#F5F5F5",4,"'Pixelify Sans', monospace");
  } else {
   text("EXPOSED",30,"#FF3B4A");
   for (const k of clashes.slice(0,2)) { text(`You said: ${k.a}`,30,"#9295A1",2); text(`Also you: ${k.b}`,30,"#9295A1",2); text(k.line,42,"#F5F5F5",3,"'Pixelify Sans', monospace"); }
   if (!clashes.length) text("No major contradictions. Irritatingly coherent.",48);
  }
  if (include && r.ambition && y < 1150) text(`Ambition: ${r.ambition}`,28,"#9295A1",2);
  y = 1270; text(`${r.ref} · age ${t.age} · fiction · ${location.host}`,26,"#626673",1);
  c.toBlob(b => b ? ok(b) : no(), "image/png");
 });
 // drawn ahead of the tap so native sharing keeps its user gesture
 useEffect(() => { setPng(null); if (view === "result") document.fonts.ready.then(card).then(setPng).catch(() => {}); }, [view, a, tab, level, style, include]);
 const download = async () => { try { const u = URL.createObjectURL(await card()); const l = document.createElement("a"); l.href = u; l.download = `the-end-${r.ref}.png`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); setNote("Card downloaded."); } catch { setNote("Couldn’t make the card. Try again."); } };
 const share = async () => { try { const file = new File([png ?? await card()], "the-end.png", { type: "image/png" }); if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: `${summary} ${location.origin}` }); else await download(); } catch (e) { if ((e as Error).name !== "AbortError") setNote("Sharing failed. Use Download PNG instead."); } };
 const whatsapp = () => window.open(`https://wa.me/?text=${encodeURIComponent(`${summary} ${location.origin}`)}`, "_blank", "noopener");
 const copy = async () => { try { await navigator.clipboard.writeText(`${summary} ${location.origin}`); setNote("Result copied."); } catch { setNote("Copy blocked by your browser."); } };
 const tweet = () => window.open(`https://x.com/intent/post?text=${encodeURIComponent(summary)}&url=${encodeURIComponent(location.origin)}`, "_blank", "noopener");

 return <MotionConfig reducedMotion="user"><main>
  {[8,27,52,71,90].map((p,n) => <span key={p} className="dust" style={{ left: `${p}%`, top: 0, animationDelay: `-${n*3}s` }} />)}
  <nav className="top" aria-label="Main"><button className="link brand" onClick={() => setView("home")}>THE END.</button><button className="link" onClick={() => go("how")}>How it works</button><button className="link" onClick={() => go("about")}>About</button><button className="link" onClick={() => go("cast")}>Characters</button><button className="link" onClick={() => go("faq")}>FAQ</button><button className="link" onClick={() => setView("eye")}>God’s Eye</button><button className="red" onClick={start}>Start simulation</button></nav>
  <AnimatePresence mode="wait"><motion.div key={view + (view === "quiz" ? i : "")} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .25 }}>

  {view === "home" && <>
   <section style={{ padding: "48px 0" }}><span className="hud">Player 1 · a personal future simulation</span><h1>Your future called.<br />It’s not impressed.</h1>
    <p>Answer a few uncomfortable questions about your life. We’ll show you where your current decisions might take you.</p>
    <div className="row" style={{ margin: "14px 0" }}><button className="red" onClick={start}>▶ Start your simulation</button><button onClick={() => go("how")}>How to play</button></div>
    <p><small>No registration. No judgement. Actually, plenty of judgement.</small></p><small><span className="dot" />Simulation engine online</small></section>
   <section id="how" className="band light"><span className="hud">Tutorial</span><h2>How it works</h2><div className="grid">{[["01 · Confess","16 questions. One per screen. Optional ones can be skipped."],["02 · Get scanned","Your answers are scored by transparent rules."],["03 · Meet your futures","Current, redeemed and fallen."],["04 · Take damage","Four roast rounds, then a card for the group chat."]].map(([h,p]) => <div key={h}><h3>{h}</h3><p>{p}</p></div>)}</div></section>
   <section><span className="hud">Your stats</span><h2>What gets analysed</h2><div className="grid">{[["Money",2],["Career",4],["Ambition",9],["Consistency",3],["Decisions",5],["Relationships",6],["Self-awareness",8],["Time",2],["Circle",7],["Growth",4]].map(([n,v]) => <div key={n}>{n}<div className="bar"><i style={{ width: `${Number(v)*10}%` }} /></div></div>)}</div><small>Sample bars. Yours come from your answers.</small></section>
   <section className="band black"><span className="hud">Second mode</span><h2>God’s Eye</h2><p>Some things are better left unknown.</p><button onClick={() => setView("eye")}>Enter God’s Eye</button></section>
   <section id="cast" className="band black"><span className="hud">Character select</span><h2>Which one are you?</h2><div className="grid">{ROSTER.map(([n,l]) => <div key={n}><h3>{n}</h3><p>{l}</p></div>)}</div></section>
   <section id="modes"><span className="hud">Difficulty</span><h2>Pick your pain</h2><div className="grid">{["A nudge with a smirk.","Now it’s about you.","Nobody is coming to help.","Well done. Literally."].map((d,n) => <div key={d}><h3>{"★".repeat(n+1)}</h3><b>{LEVELS[n]}</b><p>{d}</p></div>)}</div></section>
   <section className="band light"><span className="hud">Three endings</span><h2>Choose your timeline</h2><div className="grid">{TABS.map(([n,l],k) => <div key={n}><small>{l}</small><h3>{n}</h3><p>{["Nothing changes. That’s the plot.","Boring habits, suspiciously good results.","Your worst habit gets a promotion."][k]}</p></div>)}</div></section>
   <section><span className="hud">Loot drop</span><h2>Sample damage</h2>{["Your Notes app has seen more ambition than your actual calendar.","Your competition isn’t better than you. They’re just showing up.","You’re not mysterious. You’re just inconsistent."].map(x => <div className="frame" key={x}>{x}</div>)}</section>
   <section id="about" className="band black"><span className="hud">Lore</span><h2>Why THE END exists</h2><p>Because “you’ve got this” never made anyone close the app. It’s comedy with a mirror in it: fiction, not prediction, science or advice.</p></section>
   {history.length > 0 && <section><span className="hud">Save files</span><h2>Recent results</h2>{history.map(h => <div className="row box" key={h.ref}><span>{h.ref}, {h.date}</span><button onClick={() => { setA(h.a); setRound(0); setTab(0); finish(h.a); }}>Revisit</button><button onClick={() => forget(h.ref)}>Delete</button></div>)}</section>}
   <section id="faq" className="band light"><h2>FAQ</h2>{[["Is this a real prediction?","No. It’s hypothetical entertainment."],["Do I need an account?","No account, email or payment."],["Can my friends see my answers?","Only what you choose to share."],["Can I play again?","Yes. Some lines change between runs."]].map(([f,x]) => <details className="box" key={f}><summary>{f}</summary><p>{x}</p></details>)}</section>
   <section id="privacy"><h2>Privacy</h2><p>Everything is calculated in your browser. Answers aren’t sent to us. Progress stays in this tab’s session storage. History is saved only if you press Save, and never includes typed answers. Your host may keep standard server logs.</p><button onClick={() => { forget(); setNote("Local data cleared."); }}>Clear all local data</button> <small>{note}</small></section>
   <section style={{ textAlign: "center" }}><span className="hud">Insert courage</span><h2>Ready, player one?</h2><button className="red" onClick={start}>Face your future</button></section>
  </>}

  {view === "eye" && <GodsEye />}

  {view === "quiz" && <section>
   <span className="hud">Level {i+1} · XP {i*100}</span><small>Question {String(i+1).padStart(2,"0")} of 16{q.optional ? ", optional" : ""}</small><div className="bar"><i style={{ width: `${(i+1)/16*100}%` }} /></div>
   <h2>{q.q}</h2>
   {q.o?.map((o,n) => <button key={o} className={`opt ${val === n ? "on" : ""}`} aria-pressed={val === n} onClick={() => setA({ ...a, [i]: n })}><kbd aria-hidden="true">{n+1}</kbd>{o}</button>)}
   {typeof val === "number" && q.type !== "age" && QUIPS[i] && <p role="status">{QUIPS[i][val]}</p>}
   {q.type === "age" && <><input type="number" inputMode="numeric" aria-label={q.q} value={val ?? ""} onChange={e => setA({ ...a, 0: e.target.value })} onKeyDown={e => { if (e.key === "Enter" && ageOk) next(); }} /><small>Ages 13 to 100.</small></>}
   {q.type === "text" && <textarea rows={3} maxLength={120} aria-label={q.q} value={(val as string) ?? ""} onChange={e => setA({ ...a, [i]: e.target.value })} placeholder="Keep it short. Nothing identifying." />}
   <div className="row" style={{ marginTop: 16 }}><button onClick={() => i ? setI(i-1) : setView("home")}>Back</button><button className="red" disabled={!valid} onClick={() => next()}>{i === 15 ? "See my future" : "Next"}</button>
    {q.optional && <button onClick={() => { const c = { ...a }; delete c[i]; setA(c); next(c); }}>Skip</button>}</div>
  </section>}

  {view === "loading" && <section role="status"><h2>Consulting your future self…</h2><p><span className="dot" />He’s sighing. This is normal.</p></section>}

  {view === "result" && (isCrisis(a) ? <section><h2>No roast this time.</h2><p>Something you wrote sounds heavier than a joke should touch. You deserve real support. If you might be in immediate danger, call your local emergency number. Otherwise, contact a crisis line (findahelpline.com lists free ones by country) or tell someone you trust today.</p><a className="btn" href="https://findahelpline.com" target="_blank" rel="noreferrer">Find a helpline</a></section> : <>
   <section><small>{r.ref}. Hypothetical entertainment, not a prediction.</small><h1>{r.headline}</h1>
    <div className="frame"><span className="hud">Achievement unlocked</span><small>Your archetype</small><h2>{arch.name}</h2><p>{arch.line}</p>{arch.proof.length > 0 && <small>Because you said: {arch.proof.join(" · ")}</small>}</div>
    <div className="row" style={{ marginTop: 14 }}>{(Number(a[0]) < 18 ? [1] : [1,2,3,4]).map(n => <button key={n} className={level === n ? "on" : ""} onClick={() => setLevel(n)}>{LEVELS[n-1]}</button>)}</div>
    <div className="row" id="timelines" style={{ marginTop: 16 }}>{TABS.map(([n,s],k) => <button key={n} className={tab === k ? "on" : ""} onClick={() => setTab(k)}><span>{n}<br /><small style={{ color: "#F5F5F5aa" }}>{s}</small></span></button>)}</div>
    <motion.div key={tab} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}>
     <div className="box"><h3>Projected age: {t.age}</h3><p>{t.story}</p></div>
     <div className="box">{t.chapters.map(([y,s]) => <p key={y}><b>{y}.</b> {s}</p>)}</div>
     {Object.entries(t.outlook).map(([k,v]) => <div className="box" key={k}><b>{k}</b><p>{v}</p></div>)}
     <div className="box">{t.bars.map(([n,v]) => <div key={n}>{n}: <Count to={v} />/100<div className="bar"><i style={{ width: `${v}%` }} /></div></div>)}</div>
     <div className="box"><b>Biggest contradiction</b><p>{r.clash}</p><b>The cold truth</b><p>{t.truth}</p></div>
     <div className="frame"><span className="hud">Game over?</span><b>Final verdict</b><h2>{t.verdict}</h2></div>
    </motion.div>
    <details className="box"><summary>Why these scores? All ten, from your answers</summary>{r.scores.map(s => <p key={s.name}><b>{s.name}: {s.value ?? "n/a"}</b><br />{s.why}</p>)}<small>Made-up scoring for fun. Not scientific.</small></details></section>
   <section><h2>Expose my contradictions</h2>{!exposed ? <button className="red" onClick={() => setExposed(true)}>Expose my contradictions →</button> : clashes.length ? clashes.map(k => <div className="box" key={k.line}><small>You said</small><p>{k.a}</p><small>But also</small><p>{k.b}</p><b>{k.line}</b></div>) : <div className="box">No major conflicts found. Irritatingly coherent.</div>}</section>
   <section><span className="hud">Boss fight · {round}/4</span><h2>Think that was bad?</h2>{heat.slice(0,round).map((h,n) => <div className="box" key={h.title}><small>Round {n+1} of 4</small><h3>{h.title}</h3>{h.lines.map(x => <p key={x}>{x}</p>)}</div>)}
    <button className="red" disabled={round >= 4} onClick={() => setRound(round+1)}>{round >= 4 ? "You’ve had enough" : `Roast me harder: ${heat[round].title} →`}</button></section>
   <section className="band black"><h2>A letter from your future self</h2><details className="box"><summary>Open it ({TABS[tab][0]})</summary>{letter(a,r,tab).map(x => <p key={x}>{x}</p>)}</details></section>
   <section className="band light"><span className="hud">Side quests</span><h2>Can you actually fix this?</h2><p>Yes. Three moves, this week.</p>{actions(a,r).map((x,n) => <div className="box" key={x}><b>{n+1}.</b> {x}</div>)}</section>
   <section id="share"><h2>So, what now?</h2>
    {r.ambition && <label><input type="checkbox" checked={include} onChange={e => setInclude(e.target.checked)} /> Include my typed ambition when sharing</label>}
    <div className="row" style={{ margin: "10px 0" }}><button onClick={start}>Run another simulation</button><button onClick={() => { setTab(1); document.getElementById("timelines")?.scrollIntoView(); }}>See my redemption arc</button><button className="red" onClick={share}>Share my humiliation</button></div>
    <div className="row" style={{ marginBottom: 8 }}>{["Verdict card","Exposed card"].map((n,k) => <button key={n} className={style === k ? "on" : ""} onClick={() => setStyle(k)}>{n}</button>)}</div>
    <div className="row"><button onClick={whatsapp}>WhatsApp</button><button onClick={download}>Download PNG</button><button onClick={copy}>Copy text</button><button onClick={tweet}>Share to X</button><button onClick={save}>Save result</button></div>
    <p role="status">{note}</p><p>Your future isn’t written yet. But your current habits are definitely contributing to the draft.</p></section>
  </>)}
  </motion.div></AnimatePresence>
  {view === "home" && <footer><div className="brand">THE END.</div><p>Your future called. It’s not impressed.</p>
   <nav className="row" aria-label="Footer">{[["Home",""],["How it works","how"],["About","about"],["Privacy","privacy"]].map(([n,id]) => <button className="link" key={n} onClick={() => id ? go(id) : setView("home")}>{n}</button>)}</nav>
   <p>Built by <a className="btn" href="https://github.com/femiroland" target="_blank" rel="noreferrer"><Github size={10} />femiroland</a></p><small>© 2026 THE END. All rights reserved.</small></footer>}
 </main></MotionConfig>;
}

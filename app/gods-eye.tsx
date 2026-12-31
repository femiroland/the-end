"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BANK, Ans, session, path, option, read } from "@/lib/eye";

type State = { stage: "entry"|"intro"|"ask"|"reveal"|"verdict"; seed: number; ans: Ans; step: number };
const fresh: State = { stage: "entry", seed: 1, ans: {}, step: 0 };
const INTRO = ["Be still.","Don’t try to figure this out.","Some answers arrive before the questions."];
const WAIT = ["Wait.","There’s something interesting here.","Looking closer…"];

export default function GodsEye() {
 const [s, set] = useState<State>(fresh);
 const [ready, setReady] = useState(false);
 const [beat, setBeat] = useState(0);
 const [note, setNote] = useState("");
 useEffect(() => { try { const v = JSON.parse(sessionStorage.getItem("end-eye") || "null"); if (v?.stage && v.ans && Object.keys(v.ans).every(k => BANK[k])) set(v); } catch {} setReady(true); }, []);
 useEffect(() => { if (ready) try { sessionStorage.setItem("end-eye", JSON.stringify(s)); } catch {} }, [s, ready]);
 useEffect(() => { setBeat(0); window.scrollTo(0,0); }, [s.stage]);
 // timed lines; tapping skips ahead
 useEffect(() => {
  if (!(s.stage === "intro" || (s.stage === "reveal" && beat < 3))) return;
  const t = setTimeout(() => { if (s.stage === "intro" && beat >= 2) set(v => ({ ...v, stage: "ask" })); else setBeat(beat+1); }, 1800);
  return () => clearTimeout(t);
 }, [s.stage, beat]);

 const ids = session(s.seed), list = path(ids, s.ans), id = list[s.step];
 const result = read(ids, s.ans, s.seed);
 const verdict = result.report[5].text;
 const begin = () => { setNote(""); set({ stage: "intro", seed: 1 + Math.floor(Math.random() * 2e9), ans: {}, step: 0 }); };
 const move = (ans: Ans) => set({ ...s, ans, step: s.step+1, stage: s.step+1 >= path(ids, ans).length ? "reveal" : "ask" });
 const share = `GOD’S EYE saw this: “${result.best}” Verdict: ${verdict}`;

 const card = () => new Promise<Blob>((ok, no) => {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
  const x = c.getContext("2d"); if (!x) return no();
  x.fillStyle = "#030305"; x.fillRect(0,0,1080,1350); x.textAlign = "center";
  const g = x.createRadialGradient(540,250,0,540,250,520); g.addColorStop(0,"rgba(255,59,74,.3)"); g.addColorStop(1,"transparent"); x.fillStyle = g; x.fillRect(0,0,1080,900);
  x.strokeStyle = "#FF3B4A"; x.lineWidth = 3; x.beginPath(); x.moveTo(360,250); x.quadraticCurveTo(540,120,720,250); x.quadraticCurveTo(540,380,360,250); x.stroke();
  x.beginPath(); x.arc(540,250,46,0,7); x.stroke(); x.fillStyle = "#FF3B4A"; x.beginPath(); x.arc(540,250,16,0,7); x.fill();
  let y = 450;
  const text = (t: string, size: number, color: string) => {
   x.font = `${size}px 'Pixelify Sans', monospace`; x.fillStyle = color; let line = "";
   for (const w of t.split(" ")) { if (line && x.measureText(`${line} ${w}`).width > 880) { x.fillText(line,540,y); y += size*1.25; line = w; } else line = line ? `${line} ${w}` : w; }
   x.fillText(line,540,y); y += size*1.25 + 36;
  };
  text("GOD’S EYE",60,"#F5F5F5"); text(result.best,42,"#F5F5F5"); text("THE VERDICT",24,"#FF3B4A"); text(verdict,34,"#9295A1");
  y = 1290; text("THE END. · for entertainment",24,"#626673");
  c.toBlob(b => b ? ok(b) : no(), "image/png");
 });
 const save = async () => { try { const data = await card(), dl = (window as any).dl, filename = "gods-eye.png"; if (dl) await dl.save({ filename, data }); else { const l = document.createElement("a"); l.href = URL.createObjectURL(data); l.download = filename; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 1000); } setNote("Card saved."); } catch { setNote("The card didn’t save. Try again."); } };
 const native = async () => { try { const file = new File([await card()], "gods-eye.png", { type: "image/png" }); if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: share }); else await save(); } catch (e) { if ((e as Error).name !== "AbortError") setNote("Sharing is blocked here. Save the card instead."); } };
 const copy = async () => { try { await navigator.clipboard.writeText(share); setNote("Copied."); } catch { setNote("Copy is blocked in this browser."); } };
 const post = () => window.open(`https://x.com/intent/post?text=${encodeURIComponent(share.slice(0,250))}&url=${encodeURIComponent(location.origin)}`, "_blank", "noopener");
 const fade = { initial: { opacity: 0, filter: "blur(8px)" }, animate: { opacity: 1, filter: "blur(0px)" }, transition: { duration: .9 } };

 return <div className="eye">
  <div className={`orb ${s.stage === "ask" ? "small" : ""}`} aria-hidden="true"><i /></div>
  {s.stage === "entry" && <motion.div {...fade}><h1 className="glitch">God’s Eye</h1><p>Some things are better left unknown.</p><button className="red" onClick={begin}>TELL ME SOMETHING.</button><p><small>No accounts, names or typing. Your choices stay in this browser. Entertainment, not a diagnosis.</small></p></motion.div>}
  {s.stage === "intro" && <motion.div key={beat} {...fade} role="status"><h2>{INTRO[beat]}</h2><button className="link" onClick={() => set({ ...s, stage: "ask" })}>Skip intro</button></motion.div>}
  {s.stage === "ask" && id && <motion.div key={id} {...fade}>
   <div className="pips" role="img" aria-label={`Question ${s.step+1} of ${list.length}`}>{list.map((k,n) => <i key={k} className={n <= s.step ? "lit" : ""} />)}</div>
   <h2>{BANK[id].q}</h2>
   {BANK[id].o.map((_,n) => <button key={n} className={`opt ${s.ans[id] === n ? "on" : ""}`} onClick={() => move({ ...s.ans, [id]: n })}>{option(id,n).text}</button>)}
   <div className="row mid"><button className="link" onClick={() => set(s.step ? { ...s, step: s.step-1 } : fresh)}>Back</button><button className="link" onClick={() => { const c = { ...s.ans }; delete c[id]; move(c); }}>Skip</button></div>
  </motion.div>}
  {s.stage === "reveal" && (beat < 3 ? <motion.div key={beat} {...fade} role="status"><h2>{WAIT[beat]}</h2><button className="link" onClick={() => setBeat(3)}>Show me</button></motion.div> : <div aria-live="polite">
   {!result.answered && <p>You gave me nothing. That is also information, just not much of it.</p>}
   {result.found.slice(0, beat-2).map(f => <motion.div key={f.kind} className="frame" {...fade}><span className="hud">{f.title}</span><h3>{f.text}</h3><small>Read from: {f.because.join(" + ")}</small></motion.div>)}
   <div className="row mid">{beat-2 < result.found.length ? <button className="red" onClick={() => setBeat(beat+1)}>Look deeper</button> : <button className="red" onClick={() => set({ ...s, stage: "verdict" })}>Hear the verdict</button>}<button className="link" onClick={() => set({ ...s, stage: "ask", step: Math.max(0, list.length-1) })}>Back</button></div></div>)}
  {s.stage === "verdict" && <motion.div {...fade}><h2 className="glitch">God’s Eye has spoken.</h2>
   {result.report.map((x,n) => <div key={x.title} className={n === 5 ? "frame" : "box"}><span className="hud">{x.title}</span><p>{x.text}</p></div>)}
   <p><small>Guesses from your choices, for entertainment. Keep what fits.</small></p>
   <div className="row mid"><button className="red" onClick={native}>Share my result</button><button onClick={save}>Download card</button><button onClick={copy}>Copy revelation</button><button onClick={post}>Post on X</button></div>
   <p role="status">{note}</p><div className="row mid"><button onClick={() => set({ ...s, stage: "reveal" })}>Back</button><button onClick={begin}>Look again</button></div></motion.div>}
 </div>;
}

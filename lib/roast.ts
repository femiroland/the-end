import { QUESTIONS, Answers, Result } from "./engine";
export const LEVELS = ["Light Work", "Personal Attack", "No Mercy", "Cooked Beyond Repair"];
export const seeded = (a: Answers, salt: number) => <T,>(list: T[]): T => {
 let h = (Number(a[16]) || 1) + salt * 2654435761;
 h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
 return list[((h ^ (h >>> 13)) >>> 0) % list.length];
};
const is = (a: Answers, q: number, ...o: number[]) => typeof a[q] === "number" && o.includes(a[q] as number);
const said = (a: Answers, q: number) => typeof a[q] === "number" ? QUESTIONS[q].o![a[q] as number] : "skipped";

type Arch = [name: string, line: string, signals: [number, number[], number][]];
const ARCH: Arch[] = [
 ["The Visionary With No Calendar","Trailer: incredible. Film: not in production.",[[3,[2],4],[4,[2,3],1],[2,[5],1]]],
 ["The Serial Starter","Chapter one specialist.",[[3,[3],4],[5,[3],3]]],
 ["The Overthinking Department","Forty tabs open, zero submitted.",[[7,[2],3],[2,[3],3],[5,[4,5],2]]],
 ["The Financial Magician","Watch the salary. Now watch it vanish.",[[1,[2,3,4],3],[8,[3,4],3],[5,[1],2]]],
 ["The Professional Scroller","Caught up on everyone’s life except yours.",[[2,[2],5],[9,[2],1]]],
 ["The Waiting Room Resident","Ready any decade now.",[[7,[3,4],4],[5,[4],2]]],
 ["The Mood-Based Operating System","Updates only when it feels like it.",[[4,[2,3,4],3],[5,[0,3],2]]],
 ["The Hibernating Protagonist","The main character is on a very long nap.",[[2,[4],5],[3,[4],2]]],
 ["The Situationship Strategist","Great at analysing. Allergic to asking.",[[6,[2,3,4,5],4],[5,[2],3]]],
 ["The Quiet Executioner","Does the work. Ruins our content.",[[3,[0],3],[4,[0,1],3],[7,[0],2],[8,[0],1]]],
 ["The Comfortable Coaster","Not failing. Just buffering politely.",[[13,[1,2],2],[4,[1],2],[3,[1],2],[8,[1,2],1]]],
];
export function archetype(a: Answers) {
 const ranked = ARCH.map(([name,line,sig]) => ({ name, line, proof: sig.filter(([q,o]) => is(a,q,...o)).map(([q]) => said(a,q)), score: sig.reduce((s,[q,o,w]) => s + (is(a,q,...o) ? w : 0), 0) })).sort((x,y) => y.score - x.score);
 return ranked[0].score >= 3 ? ranked[0] : { name: "The Unclassified Variable", line: "Too mixed to stereotype. Annoying.", proof: [] as string[], score: 0 };
}

type C = [boolean, number, number, string];
export function contradictions(a: Answers) {
 const rules: C[] = [
  [is(a,3,0,1) && is(a,2,2), 3, 2, "The ambition has a timeslot. The algorithm took it."],
  [is(a,3,0) && is(a,4,3,4), 3, 4, "Consistent pursuit without discipline. Please publish your research."],
  [is(a,2,0) && is(a,3,2,3,4), 2, 3, "Building your future, apparently without finishing any of it."],
  [is(a,4,0,1) && is(a,5,0,3), 4, 5, "Disciplined, except for the recurring problem that is literally the opposite."],
  [is(a,1,0) && is(a,8,3,4), 1, 8, "Comfortable now, saving nothing. That’s a cliff with good lighting."],
  [is(a,12,2) && is(a,8,2,3,4), 12, 8, "You fear instability and save only the crumbs."],
  [is(a,12,5) && is(a,4,2,3,4), 12, 4, "Terrified of wasting potential. Currently on the schedule."],
  [is(a,12,1) && is(a,7,2,3,4), 12, 7, "Scared of being average, then declining the non-average options."],
  [is(a,12,0) && is(a,7,2,4), 12, 7, "Avoiding the attempt doesn’t avoid failure. It pre-orders it."],
  [is(a,13,0,1) && is(a,4,3,4), 13, 4, "Happy with a direction you aren’t travelling in."],
  [is(a,13,3,4) && is(a,3,0), 13, 3, "Consistent, yet worried about the direction. Check the map, not the engine."],
  [is(a,12,3) && is(a,6,4), 12, 6, "You fear ending up alone while keeping the door on the chain."],
  [is(a,9,0) && is(a,3,3,4), 9, 3, "Your friends are ambitious. You’re attending as audience."],
  [is(a,7,0) && is(a,5,0), 7, 5, "Fast on opportunities, slow on the task. Great at saying yes."],
 ];
 return rules.filter(r => r[0]).map(([,x,y,line]) => ({ a: said(a,x), b: said(a,y), line }));
}

export function rounds(a: Answers, r: Result, level: number) {
 const p = seeded(a, 7), arch = archetype(a), c = contradictions(a);
 const amb = r.ambition ? `“${r.ambition}”` : "your unnamed ambition";
 const sting = ["No stress, it’s fixable.","Take that personally. Briefly.","Read it again. Slower.","Even the progress bar gave up."][level-1];
 return [
  { title: "Surface Roast", lines: [`${arch.name}. ${arch.line}`, p(["You don’t have a schedule. You have a collection of intentions.","Your to-do list is historical fiction.","“From Monday” has carried you for several fiscal quarters."]), sting] },
  { title: "Receipts", lines: [`Exhibit A, your time: “${said(a,2)}”`, `Exhibit B, your discipline: “${said(a,4)}”`, c[0] ? `Exhibit C: ${c[0].line}` : "Exhibit C: no major contradiction. Irritatingly coherent.", sting] },
  { title: "Personal Attack", lines: [r.habit ? `You already know “${r.habit}” needs to stop. So this isn’t ignorance. It’s a subscription.` : "You skipped the habit question. Even the form couldn’t get a commitment.", p([`You talk about ${amb} like a place you’ve visited. You’ve only seen the photos.`,`${amb} deserves a better project manager. Unfortunately, it got you.`,`If ${amb} could leave a review, it’d say: “Never showed up. Great promises.”`]), sting] },
  { title: "Final Execution", lines: [r.blocker ? `Your stated blocker: “${r.blocker}”. Real or not, it has had enough airtime. Pick the part you control.` : "No blocker named. Suspiciously free to proceed.", `Verdict on ${arch.name}: ` + p(["the gap isn’t talent. It’s Tuesday at 7pm.","you’re not out of time, just out of excuses that sound new.","your potential isn’t a personality. Ship something."]), "That was the last round. Close the tab and go prove us wrong."] },
 ];
}

export function letter(a: Answers, r: Result, t: number) {
 const p = seeded(a, 11 + t), amb = r.ambition ? `“${r.ambition}”` : "the thing you keep not saying out loud";
 const body = [
  [`Not much changed, which is the problem. ${amb} is still “next year”.`, `${r.habit ? `“${r.habit}” and I are still together.` : "The old habit and I are still together."} We don’t even argue about it now.`, "It wasn’t one dramatic mistake. It was a lot of comfortable evenings."],
  [`You started on ${amb} before you felt ready. The first attempt was ugly. Keep it, it’s funny now.`, "You missed days. The difference is you came back the next one.", "I’m not perfect. I’m just no longer lying to us about the schedule."],
  [`I tell people ${amb} “wasn’t meant to be”. We both know it was never given a chance.`, "I have a new planner. It is the ninth. It is also empty.", "You’re reading this early enough to make me fictional. Do that."],
 ][t];
 return [p(["Hey. It’s you, older and better informed.","Sit down. I used your phone number from memory.","I don’t have long, and you have a habit of skimming."]), ...body, p(["Regards, the consequences.","Love, unfortunately, you.","Yours, waiting."])];
}

export function actions(a: Answers, r: Result) {
 const low = r.scores.filter(s => s.value !== null).sort((x,y) => x.value! - y.value!).map(s => s.name);
 const fix: Record<string,string> = {
  Money: "On your next payday, move a small fixed amount to savings before spending anything.",
  Career: "Send one application, pitch or piece of work to a real person within 48 hours.",
  Ambition: "Define a version of your ambition that fits in one week, and book its first 25 minutes.",
  Consistency: "Do a 10-minute version daily for seven days. Mark it. Never miss twice.",
  Decisions: "Give your next reversible decision a 10-minute timer, then act.",
  Relationships: "Have the one plain conversation you’ve been rehearsing, if it’s safe to.",
  "Self-awareness": "Write down when the recurring problem shows up, three times. Find the trigger.",
  Time: "Put your phone in another room for one 45-minute block a day.",
  Circle: "Message one person who actually does things and ask to check in weekly.",
  Growth: "Finish one abandoned thing before starting anything new.",
 };
 const first = r.habit ? `Make “${r.habit}” harder to do: remove one trigger tonight and choose the replacement now.` : fix[low[0]];
 return [...new Set([first, ...low.map(n => fix[n])])].slice(0,3);
}
export const QUIPS: Record<number,string[]> = {
 1:["Show-off.","Survival mode noted.","Condolences to the app.","We’ll send a search party.","Mysteriously. Sure."],
 2:["Suspicious.","Respectable.","Saw that coming. So did your screen.","Thinking about fixing it now?","Valid. Briefly.","A buffet of nothing."],
 3:["Prove it.","Life is so rude.","Beautiful. Fictional.","Name three. Finish one.","They left a note."],
 4:["Terrifying.","Fairly. Hm.","The mood has too much power.","Who usually wins?","Blocked and reported."],
 7:["Speed noted.","Sensible.","It’s gone now.","Ready isn’t coming.","Self-rejection, very efficient."],
 8:["Adult behaviour.","Occasionally is doing work.","There’s never something left.","The economy says hi.","Couples therapy for you two."],
};
export const ROSTER = ARCH.map(([name, line]) => [name, line]);

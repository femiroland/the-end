// Each option is "text#tag,tag>followUpId". Tags feed the reading.
type Q = { cat: string; q: string; o: string[] };
const q = (cat: string, text: string, o: string): Q => ({ cat, q: text, o: o.split("|") });
export const BANK: Record<string, Q> = {
 postpone: q("habits","What’s something you keep postponing?","Something important.#avoid,drive|Something personal.#avoid,hide|A conversation.#avoid,rehearse>draft|Almost everything.#avoid,unfinished"),
 tabs: q("habits","Your unfinished things are gathered in a room. How crowded is it?","One or two, politely waiting.#finish|Standing room only.#unfinished|They’ve elected a leader.#unfinished,avoid|I locked the door.#hide,avoid"),
 proud: q("ambition","When did you last feel properly proud of yourself?","Recently.#proud|A long time ago.#flat>then|I can’t remember.#flat,hard|Still waiting for it.#flat,drive,hard"),
 idea: q("ambition","A great idea arrives at 1:12am. What becomes of it?","I start immediately.#drive,impulse|Saved to notes. Buried there.#drive,unfinished|I plan it in cinematic detail.#drive,rehearse,avoid|I tell someone, then feel done.#approval,unfinished"),
 secret: q("ambition","Someone asks what you’re working on lately.","I tell them.#open|“Nothing much.” It’s a lie.#hide,drive|I oversell it slightly.#approval|I change the subject.#avoid,hide"),
 ghost: q("relationships","There’s someone you think about but never contact.","Unfortunately, yes.#past,rehearse>draft|Maybe one person.#past|More than one.#past,avoid|Not anymore.#moved"),
 reply: q("relationships","They reply “ok.” with a full stop. You…","Investigate.#overthink,approval|Reply “ok.” back. War.#guard|Ask what’s wrong.#open,care|Act unbothered. Very bothered.#hide,overthink"),
 favour: q("relationships","A friend asks a favour at a terrible time.","Yes, instantly. Regret later.#care,approval|Yes, and I mean it.#care|No, with seven explanations.#approval,overthink|No.#guard"),
 bother: q("insecurity","Which would bother you more?","Being misunderstood.#seen,rehearse|Being forgotten.#seen,past|Being ordinary.#drive,compare|Being replaceable.#approval,compare"),
 win: q("insecurity","Someone your age announces a huge win.","Happy for them. Quick audit of me.#compare|Sudden urge to change my life tonight.#compare,impulse,drive|I find the catch.#compare,guard|Good for them. Next.#steady"),
 problem: q("truths","What’s your recurring problem?","I overthink everything.#overthink|I start things and don’t finish.#unfinished|I care too much.#care|I pretend things don’t bother me.#hide>bother2"),
 fine: q("truths","How often does “I’m fine” mean it?","Usually.#open|About half.#hide|It’s a brand slogan.#hide,guard|I don’t say it. I disappear.#guard,avoid"),
 help: q("emotional","You’re struggling with something. Who finds out?","Someone, early.#open|Someone, after I’ve solved it.#guard,control|Nobody. I’m handling it.#guard,hide|Whoever notices. I hope someone does.#seen,hide"),
 plans: q("emotional","Plans get cancelled last minute. First feeling?","Relief. Pure relief.#guard|Disappointed, saying “no worries!”#hide,approval|Annoyed. I had prepared.#control|Fine. New plan.#steady"),
 song: q("everyday","The song that used to be yours comes on.","Skip. Instantly.#past,avoid|Replay. Let it happen.#past|Narrate my own movie.#rehearse,seen|It’s just a song.#steady"),
 shower: q("everyday","In the shower, you are usually…","Winning an old argument.#rehearse,past|Accepting an imaginary award.#drive,seen|Planning a whole new life.#drive,rehearse|Washing. Imagine.#steady"),
 menu: q("everyday","The waiter is here. You’re not ready.","Panic and order the usual.#control,avoid|“What are you having?”#approval|Point and trust fate.#impulse|I was ready before we sat down.#control"),
 text: q("social","You typed a long honest message. Now what?","Send it.#open,impulse|Delete it.#hide,rehearse|Edit until it says nothing.#control,rehearse,hide|Screenshot it for a second opinion.#approval,overthink"),
 room: q("social","You leave a gathering. On the way home you…","Replay what I said.#overthink,approval|Wonder if anyone noticed me go.#seen|Feel free.#guard|Text “that was fun”. Meant it.#open,steady"),
 opposite: q("contradictions","Pick the sentence you’d defend in court.","I don’t care what people think.#claimfree|I’m very self-aware.#claimaware|I work better under pressure.#claimpressure|I’m patient.#claimpatient"),
 draft: q("follow","That conversation. Have you rehearsed it?","Several versions.#rehearse,control|Only the opening line.#rehearse|I refuse to answer.#hide,rehearse|No. I avoid thinking about it.#avoid"),
 then: q("follow","The last proud moment. Did anyone else see it?","Yes, and that helped.#approval|No. Just me.#hide,care|They missed the point.#seen|I moved the goalposts right after.#hard,drive"),
 bother2: q("follow","The thing you pretend doesn’t bother you. Still there?","Still there.#past,hide|Louder at night.#overthink,hide|Fading.#moved|Which one?#avoid"),
};
export type Ans = Record<string, number>;
const parse = (s: string) => { const [text, rest] = s.split("#"); const [tags, next] = rest.split(">"); return { text, tags: tags.split(","), next }; };
export const option = (id: string, n: number) => parse(BANK[id].o[n]);
const rand = (seed: number) => () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
export function session(seed: number) {
 const r = rand(seed || 1), shuffle = <T,>(l: T[]) => l.map(v => [r(), v] as const).sort((a,b) => a[0]-b[0]).map(x => x[1]);
 const cats = shuffle([...new Set(Object.values(BANK).map(x => x.cat))].filter(c => c !== "follow"));
 return cats.slice(0,8).map(c => shuffle(Object.keys(BANK).filter(k => BANK[k].cat === c))[0]);
}
export const path = (ids: string[], a: Ans) => [...new Set(ids.flatMap(id => { const next = a[id] !== undefined ? option(id, a[id]).next : undefined; return next ? [id, next] : [id]; }))];

export type Kind = "admit"|"pattern"|"contradiction"|"avoid"|"odd"|"habit"|"unaware"|"truth"|"verdict"|"see";
// need: "tag" or "tag*2". More demanding matches win.
type O = [Kind, string, ...string[]];
const LIB: O[] = [
 ["see","drive unfinished","Someone with a very good trailer and a film still in production. The ambition is real. So is the graveyard of openings.","You begin things with real hope. The middle is where you go missing."],
 ["see","hide care","Someone who notices everyone’s mood and submits none of their own for review.","The reliable one. People bring you their problems and rarely think to ask for yours."],
 ["see","guard","Someone who built a very tasteful wall, then wonders why visitors are rare.","Self-contained. Partly by talent, partly because explaining yourself feels like admin."],
 ["see","overthink","A mind that treats a two-word text as a documentary series.","Someone who has lived through many disasters, most of which were never scheduled."],
 ["see","drive","Someone quietly convinced there’s more for them, and slightly annoyed it hasn’t arrived unassisted."],
 ["see","","Someone harder to read than most. Either balanced, or very good at multiple choice."],
 ["admit","hide","You want someone to notice without you having to announce it. You’ve made that difficult by being convincing.","“It doesn’t bother me” has been doing unpaid overtime for you."],
 ["admit","compare","Other people’s good news sometimes starts a private performance review. You can be glad for them and stung at once."],
 ["admit","approval","A “well done” from the right person would matter more than you’d care to say out loud."],
 ["admit","past","Part of you still keeps a chair out for how things used to be. You don’t sit in it. You just haven’t moved it."],
 ["pattern","rehearse avoid","You prepare for moments, then skip the moment. In your head you’ve been extremely brave.","You mentally finish things you never physically start. It feels like progress from the inside."],
 ["pattern","rehearse","You run conversations in advance, including the other person’s lines. They have never once followed your script."],
 ["pattern","control","Uncertainty gets handled by deciding, early, exactly how things will go. Reality keeps declining the invitation."],
 ["pattern","unfinished","The exciting part gets your full attention. The boring 60% gets a promise."],
 ["pattern","overthink","You reopen closed cases. No new evidence, same detective, longer hours."],
 ["contradiction","seen hide","You want to be understood without explaining yourself. Unfortunately, you’re quite good at being hard to understand."],
 ["contradiction","drive avoid","You want a bigger life and postpone the small, unglamorous thing that starts it."],
 ["contradiction","guard care","You’ll show up for people and then make it oddly difficult for them to show up for you."],
 ["contradiction","claimfree approval","You’d swear in court you don’t care what people think. Then your other answers took the stand."],
 ["contradiction","claimaware avoid","Very self-aware, you say. You can describe the avoidance beautifully. While doing it."],
 ["contradiction","claimpressure unfinished","You work better under pressure, apparently. The unfinished things would like to see the data."],
 ["contradiction","claimpatient impulse","Patient, you said. Your other choices did not wait to hear the rest of that sentence."],
 ["contradiction","open hide","You’re open, right up to the part that matters. Excellent lobby. Staff only beyond it."],
 ["contradiction","","No clean contradiction. Either you’re consistent or you skipped the incriminating bits."],
 ["avoid","avoid past","There’s an unsent something. The longer it waits, the bigger the opening line has to be, so it waits longer."],
 ["avoid","avoid drive","The thing that matters most gets postponed most. If you never fully try, it can stay perfect."],
 ["avoid","avoid","You call it timing. Sometimes it’s just avoidance wearing a nice coat."],
 ["odd","control guard","You probably like being needed more than needing. The exchange rate is much better from that side."],
 ["odd","impulse overthink","You decide in a second and review it for a week. Backwards, but committed."],
 ["odd","steady","Some of you is genuinely fine. Annoying for this exercise, good for you."],
 ["odd","seen","You’ve imagined someone describing you accurately, and you’d pretend to be uncomfortable."],
 ["habit","unfinished approval","Announcing plans and enjoying the applause early. The project can tell it’s no longer needed."],
 ["habit","overthink approval","Replaying your own sentences for errors nobody else recorded."],
 ["habit","rehearse hide","Writing the honest version, then sending the laminated one."],
 ["habit","avoid","Moving things to “later”, a place with no address and excellent capacity."],
 ["habit","guard","Solving it alone first, so asking for help becomes a progress report."],
 ["habit","","Being suspiciously reasonable. I’m watching it."],
 ["unaware","hard","You may be moving the finish line each time you get close. That would explain why pride keeps missing you. You’ve likely earned more than you’ve counted."],
 ["unaware","care hide","People may trust you because you seem to need nothing. It’s a compliment with a cost."],
 ["unaware","flat drive","It might not be laziness. Wanting something a lot can make starting it feel strangely expensive."],
 ["unaware","approval","Some of your “preferences” may be other people’s, very well worn in."],
 ["unaware","","You’re probably further along than your inner narrator reports. That narrator has a flair for drama."],
 ["truth","rehearse avoid","No version of that message gets better by staying in your head."],
 ["truth","drive unfinished","Your potential isn’t the problem. It’s been excellent company while you don’t test it."],
 ["truth","guard","Nobody can pass a test they don’t know they’re taking."],
 ["truth","compare","You’re comparing your rehearsal with their highlight reel, then booing the rehearsal."],
 ["truth","","Knowing why you do it has become a very elegant way of still doing it."],
 ["verdict","hide seen","Stop being a riddle and then filing complaints that nobody solved you."],
 ["verdict","drive avoid","You don’t need a new life. You need one slightly uncomfortable Tuesday."],
 ["verdict","care","You’d forgive anyone else for all this. Extend yourself the same, then send the thing."],
 ["verdict","overthink","The jury has deliberated enough. So have you. Go outside."],
 ["verdict","steady","Alarmingly survivable. Keep the parts that work and stop poking them."],
 ["verdict","","Not doomed. Just stalling with great production value."],
];
export function read(ids: string[], a: Ans, seed: number) {
 const r = rand((seed % 99991) + 7), count: Record<string, number> = {}, from: Record<string, string> = {};
 for (const id of path(ids, a)) if (a[id] !== undefined) for (const t of option(id, a[id]).tags) { count[t] = (count[t] || 0) + 1; from[t] = option(id, a[id]).text; }
 const pick = (kind: Kind) => {
  const hits = LIB.filter(o => o[0] === kind).map(o => ({ o, need: o[1].split(" ").filter(Boolean) })).filter(x => x.need.every(t => count[t])).map(x => ({ ...x, s: x.need.reduce((n,t) => n + 3 + count[t], 0) + r() * 2.5 }));
  const best = hits.sort((x,y) => y.s - x.s)[0]; if (!best) return null;
  const texts = best.o.slice(2);
  return { kind, text: texts[Math.floor(r() * texts.length)], score: best.need.length ? best.s : 0, because: [...new Set(best.need.map(t => from[t]))] };
 };
 const titles: Partial<Record<Kind,string>> = { admit: "Something you don’t admit", pattern: "A pattern you may not have noticed", contradiction: "Your biggest contradiction", avoid: "Something you keep avoiding", odd: "An unexpected observation", truth: "One brutally honest thing" };
 const found = (Object.keys(titles) as Kind[]).map(pick).filter(x => x && x.score > 0).map(x => ({ ...x!, title: titles[x!.kind]! }));
 const best = [...found].sort((x,y) => y.score - x.score)[0];
 const report = ([["What I see","see"],["Your most obvious contradiction","contradiction"],["Something you probably don’t realise","unaware"],["Your most questionable habit","habit"],["The uncomfortable truth","truth"],["The final verdict","verdict"]] as [string,Kind][]).map(([title,k]) => ({ title, text: pick(k)!.text }));
 // the report reuses what was revealed, so it never disagrees with itself
 for (const f of found) { const row = report[f.kind === "contradiction" ? 1 : f.kind === "truth" ? 4 : -1]; if (row) row.text = f.text; }
 return { found: found.slice(0,5), report, best: best?.text ?? report[0].text, answered: path(ids,a).filter(id => a[id] !== undefined).length };
}

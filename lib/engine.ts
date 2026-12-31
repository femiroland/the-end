type Q = { q: string; o?: string[]; type?: "age" | "text"; optional?: boolean };
const l = (s: string) => s.split("|");
export const QUESTIONS: Q[] = [
 { q: "How old are you?", type: "age" },
 { q: "Be honest. How’s your money looking?", o: l("I’m financially comfortable.|I’m surviving.|My bank balance is a jump scare.|Financially, I’m a missing person.|Money comes and disappears mysteriously.") },
 { q: "What consumes most of your time?", o: l("Building my future.|Working or studying.|Social media and entertainment.|Overthinking things I could actually fix.|Sleeping and recovering from existing.|A little bit of everything, mostly nothing.") },
 { q: "Are you actually pursuing your ambitions?", o: l("Yes, consistently.|I’m trying, but life keeps happening.|I have plans. Beautiful plans.|I start things and rarely finish.|At this point, even my dreams have stopped asking.") },
 { q: "How disciplined are you?", o: l("Extremely disciplined.|Fairly consistent.|Depends on my mood.|I negotiate with myself every morning.|Discipline and I aren’t on speaking terms.") },
 { q: "What’s your biggest recurring problem?", o: l("Procrastination.|Financial irresponsibility.|Bad relationships.|Lack of consistency.|Fear of failure.|Overthinking.|Poor decision-making.|I genuinely don’t know anymore.") },
 { q: "How’s your relationship life?", optional: true, o: l("Healthy and happy.|Single and peaceful.|Complicated.|Situationship department.|Emotionally unavailable.|I’m the problem.|What relationship?") },
 { q: "How do you handle opportunities?", o: l("I take action quickly.|I evaluate before deciding.|I overthink until the opportunity disappears.|I wait until I feel ready.|I usually talk myself out of them.") },
 { q: "How much do you save?", o: l("Consistently.|Occasionally.|Only when there’s something left.|Save? In this economy?|My account and I are currently fighting.") },
 { q: "How would you describe your social circle?", optional: true, o: l("Ambitious and supportive.|Small but meaningful.|Mostly entertainment and vibes.|Full of drama.|I’m mostly on my own.|I’m not entirely sure anymore.") },
 { q: "What’s your biggest ambition?", type: "text", optional: true },
 { q: "What’s one habit you know you need to stop?", type: "text", optional: true },
 { q: "What are you most afraid of?", optional: true, o: l("Failure.|Being average.|Financial instability.|Being alone.|Disappointing people.|Wasting my potential.|Not knowing what I want.") },
 { q: "How happy are you with your current direction?", o: l("Very happy.|Fairly happy.|Neutral.|Not particularly happy.|I’m actually concerned.") },
 { q: "What’s the biggest thing holding you back?", type: "text", optional: true },
 { q: "Ready for some uncomfortable honesty?", o: l("Destroy me.|Be honest, but don’t overdo it.|I can take it.|I already know I’m cooked.") },
];
export type Answers = Record<number, number | string>;
// points per option, per question (higher = healthier habit)
const P: Record<number, number[]> = {1:[90,55,25,12,30],2:[92,72,22,28,35,30],3:[92,60,40,22,10],4:[95,72,45,28,10],5:[30,25,45,28,35,35,25,30],6:[88,75,45,35,35,30,55],7:[92,75,28,32,18],8:[92,60,35,18,12],9:[90,75,45,25,40,35],13:[88,72,52,32,20]};
const CATS: [string, number[]][] = [["Money",[1,8]],["Career",[3,7,2]],["Ambition",[3,13]],["Consistency",[4,3]],["Decisions",[7,5]],["Relationships",[6]],["Self-awareness",[5,13]],["Time",[2,4]],["Circle",[9]],["Growth",[4,7,13]]];
const has = (a: Answers, i: number) => typeof a[i] === "number";
const pick = (a: Answers, i: number) => has(a,i) ? QUESTIONS[i].o![a[i] as number] : "skipped";
export const isCrisis = (a: Answers) => /suicid|kill(ing)? myself|self[- ]?harm|\bkms\b|unalive|overdos|end(ing)? my life|want to die|cutting myself/i.test([a[10],a[11],a[14]].join(" "));

const ROAST: Record<number, string[]> = {
 1:["Your money is behaving. Suspicious.","You’re surviving. Your savings plan is “hope”.","You open your banking app like it’s a horror film.","Your finances have filed a missing person report on you.","Your salary does magic tricks. You’re the audience."],
 2:["You’re building. Annoyingly respectable.","Busy all day. Busy is not the same as moving.","Your screen time is doing numbers. Your life isn’t.","You’ve solved the problem 40 times in your head and zero times outside it.","You’re recharging a battery you never use.","A bit of everything, a lot of nothing: a tasting menu of avoidance."],
 3:["You actually show up. Weird flex, but fine.","Life keeps happening. It happens to people who finish things too.","Your plans are gorgeous. They’ve never met a Tuesday.","You’ve started more things than you can name and finished the snacks.","Your dreams stopped calling and left you on read."],
 4:["Disciplined. Who are you trying to intimidate?","Fairly consistent. The word “fairly” is working hard.","Your discipline runs on vibes and the vibes are unreliable.","Every morning you negotiate with yourself and lose to a man in pyjamas. It’s you.","Discipline blocked your number."],
 7:["You move fast. Check where you’re going.","You evaluate, then act. Rare and legal.","You overthink until the opportunity gets a job somewhere else.","You’re waiting to feel ready. Ready isn’t coming. It didn’t get the invite.","You’re your own rejection letter."],
};
export function analyse(a: Answers) {
 const scores = CATS.map(([name, ids]) => {
  const used = ids.filter(i => has(a,i));
  const value = used.length ? Math.round(used.reduce((s,i) => s + P[i][a[i] as number], 0) / used.length) : null;
  return { name, value, why: used.map(i => pick(a,i)).join(" + ") || "Skipped, so not scored." };
 });
 const v = (n: string) => scores.find(s => s.name === n)!.value ?? 50;
 const age = Math.floor(Number(a[0])) || 25;
 const good = Math.round((v("Consistency")+v("Money")+v("Decisions"))/3);
 const ambition = String(a[10] ?? "").trim(), habit = String(a[11] ?? "").trim(), blocker = String(a[14] ?? "").trim();
 const headline = good > 70 ? "Annoyingly, you might be fine." : v("Money") < 30 ? "Your wallet has seen the ending." : v("Consistency") < 35 ? "Season one of you keeps getting cancelled." : a[2] === 2 ? "You scrolled past your own life." : "Big potential. Delivery pending.";
 let clash = `You rated your direction “${pick(a,13)}” while your discipline answer was “${pick(a,4)}”. Those two need to meet.`;
 if ((a[3] as number) <= 1 && a[2] === 2) clash = "You say you’re pursuing your ambitions, but social media gets most of your time. The algorithm is your co-founder.";
 else if ((a[13] as number) <= 1 && good < 45) clash = "You’re happy with your direction. Your habits filed a formal objection.";
 else if (a[12] === 5 && (a[4] as number) >= 2) clash = "You’re scared of wasting your potential, and you’ve put your mood in charge of protecting it.";
 else if (a[12] === 2 && (a[8] as number) >= 2) clash = "You fear financial instability, yet saving gets whatever’s left. That’s feeding the monster you’re scared of.";
 return { scores, age, good, ambition, habit, blocker, headline, clash,
  execution: v("Consistency"), potential: Math.min(97, 70 + v("Self-awareness")/4 | 0),
  ref: "END-" + (JSON.stringify({ ...a, 10: undefined, 11: undefined, 14: undefined }).split("").reduce((h,c) => (h*31 + c.charCodeAt(0)) >>> 0, 7).toString(36).toUpperCase()) };
}
export type Result = ReturnType<typeof analyse>;

export function timeline(a: Answers, r: Result, t: number, level: number) {
 const years = r.age < 25 ? 7 : 5, age = r.age + years;
 const amb = r.ambition ? `“${r.ambition}”` : "that big ambition you didn’t even type out";
 const habit = r.habit ? `“${r.habit}”` : pick(a,5).replace(".","").toLowerCase();
 const boost = [0, 30, -20][t];
 const bars: [string, number][] = [["Money",0],["Consistency",0],["Decisions",0],["Time",0],["Growth",0]].map(([n]) =>
  [n as string, Math.max(3, Math.min(96, (r.scores.find(s => s.name === n)!.value ?? 50) + boost))]);
 const savesWell = (a[8] as number) === 0, loves = has(a,6) && (a[6] as number) <= 1;
 const later = ["Same plot, better phone.","Small wins start stacking. Quietly, which is unbearable.","The excuses have been upgraded to premium."][t];
 const story = [
  `At ${age}, you still mention ${amb}. ${ROAST[2][a[2] as number] ?? ""} ${ROAST[3][a[3] as number] ?? ""} The habit you flagged, ${habit}, is still here. It has a toothbrush at your place now.`,
  `At ${age}, you did something radical: you repeated a boring thing. You put a small daily block toward ${amb} and treated ${habit} like a problem instead of a personality. Not a movie montage. Mostly Tuesdays.`,
  `At ${age}, ${habit} has been promoted from habit to lifestyle. ${amb} now lives in a Notes app folder called “soon”. ${ROAST[4][a[4] as number] ?? ""} You tell people you’re “in a transition period”. It has lasted ${years} years.`,
 ][t];
 const chapters: [string,string][] = [["Year 1", ["You make a new plan. It has colours.","One boring routine survives its first month.","You skip “just this week”."][t]], [`Year ${Math.ceil(years/2)}`, later], [`Year ${years}`, ["A familiar birthday, familiar promises.","You have proof, not just plans.","You reminisce about potential like it retired."][t]]];
 const money = [savesWell ? "Stable. Your saving habit is carrying the whole franchise." : `${ROAST[1][a[1] as number] ?? ""} Saving style: “${pick(a,8)}”`, "An actual buffer. You move money on payday before you can get creative with it.", savesWell ? "You quit saving “just this month”. It was not just this month." : "Your savings account is a museum. Beautiful concept. Nothing inside."][t];
 const career = [ROAST[7][a[7] as number] ?? "Moving, slowly.", "You ship imperfect work and get chances that waiting never produced.", "A less talented person has your dream job. They applied."][t];
 const love = !has(a,6) ? "You skipped this one. Respected." : [loves ? "Calm. Don’t get bored and ruin it." : `“${pick(a,6)}” is still the status, with new cast members.`, "You say the thing out loud instead of analysing a full stop for three days.", loves ? "Still there, but tired of hearing about your plans." : "You’re running the same storyline and calling it a new season."][t];
 const discipline = [ROAST[4][a[4] as number] ?? "", "You stop negotiating. The alarm wins, and so do you.", "Your streaks last as long as a phone battery at 4%."][t];
 const growth = ["Lots of insight, limited installation.", "You become someone whose word to yourself means something.", "You’ve watched every self-improvement video. You’ve improved at watching them."][t];
 const truth = [["You’re closer than you act. Start smaller.","You don’t need a new plan. You need to finish an old one.","You’re not mysterious. You’re just inconsistent.","The evidence isn’t ambiguous. You’ve been collecting it yourself."],["Progress will be boring. Do it anyway.","The glow-up is mostly admin.","Nobody is coming to do your reps. Not even future you; he’s waiting on you.","You can do this. That’s what makes every skip so embarrassing."],["This is avoidable. That’s the good news.","Every “tomorrow” here had a receipt.","The villain in this story has your face and excellent excuses.","No villain arc. Villains have follow-through."]][t][level-1];
 const verdict = [[`A little more follow-through and ${amb} has a real shot.`,`Your potential is impressive. Shame it has no delivery date.`,`You have the confidence of a billionaire and the execution history of an abandoned group project.`,`Cooked, seasoned, plated. ${amb} is still waiting for you to enter the kitchen.`],["This version is available. Mildly effort-shaped.","Turns out the secret was doing it. Disgusting.","Future you is finally impressed, and slightly furious you didn’t start sooner.","Uncooked. Medically impossible, narratively satisfying. Stay that way."],["Fun to read. Don’t live it.","You won’t crash. You’ll just buffer for a decade.","The tragedy isn’t that you failed. It’s that you never gave yourself enough attempts to find out.","Historians will find 40 plans, 0 receipts and a charger."]][t][level-1];
 return { age, story: story.charAt(0).toUpperCase() + story.slice(1), chapters, bars, outlook: { Money: money, Career: career, Relationships: love, Discipline: discipline, "Personal development": growth }, truth, verdict };
}


// microwave-rule-20261227
//
// One line (1-160 characters): an ultra-polite, funny rule for the
// shared office microwave, written to entry.txt.
//
// Method: 24 candidate rules across 6 families (cover & contain,
// wipe & clean, label & date, fish & funk, queue & timer, ancient
// leftovers) are scored on 5 axes:
//   politeness    - gracious enough to pin above the machine
//   specificity   - concrete acts and objects, not vague pleading
//   arc           - the rule travels: request, reason, punchline
//   compression   - courtesy and comedy per character spent
//   relatability  - every office worker has met this microwave
// Each axis is 0-10, hand-scored with a note. The top 6 then play a
// round-robin tournament, one axis at a time, so a rule that only
// wins on a single strength cannot take the crown. The crowded
// moves are fish bans and passive-aggressive notes; the winner
// instead stacks three real courtesies, then reveals why dating
// matters. Deterministic, offline, no dependencies, no randomness.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Family =
  | "cover & contain"
  | "wipe & clean"
  | "label & date"
  | "fish & funk"
  | "queue & timer"
  | "ancient leftovers";

type Axis =
  | "politeness"
  | "specificity"
  | "arc"
  | "compression"
  | "relatability";

const AXES: Axis[] = [
  "politeness",
  "specificity",
  "arc",
  "compression",
  "relatability",
];

interface Candidate {
  family: Family;
  line: string;
  scores: Record<Axis, number>;
  note: string;
}

const CANDIDATES: Candidate[] = [
  // ---- cover & contain: lids, paper towels, containment ----
  {
    family: "cover & contain",
    line: "Kindly cover your dish, so your soup does not redecorate the ceiling for everyone.",
    scores: { politeness: 9, specificity: 7, arc: 6, compression: 7, relatability: 8 },
    note: "Ceiling soup is vivid; only one of the three courtesies covered.",
  },
  {
    family: "cover & contain",
    line: "Please use the lid provided; the microwave is not auditioning for a Jackson Pollock.",
    scores: { politeness: 8, specificity: 7, arc: 7, compression: 7, relatability: 7 },
    note: "Pollock splatter lands, but the reference narrows the audience.",
  },
  {
    family: "cover & contain",
    line: "A paper towel over your bowl today saves a stranger a crime scene tomorrow.",
    scores: { politeness: 8, specificity: 8, arc: 7, compression: 8, relatability: 8 },
    note: "Crime scene is strong; no please, and cleaning goes unmentioned.",
  },
  {
    family: "cover & contain",
    line: "Please cover anything that pops, bubbles, or has ambitions of becoming wallpaper.",
    scores: { politeness: 9, specificity: 6, arc: 7, compression: 7, relatability: 7 },
    note: "Wallpaper ambitions charm; the rule itself stays fuzzy.",
  },

  // ---- wipe & clean: splatter duty ----
  {
    family: "wipe & clean",
    line: "If your lunch leaves a signature inside, please wipe it before it becomes folklore.",
    scores: { politeness: 9, specificity: 6, arc: 7, compression: 7, relatability: 8 },
    note: "Folklore splatter is nice; signature is vaguer than splatter.",
  },
  {
    family: "wipe & clean",
    line: "Please wipe your splatter; the next person ordered lunch, not archaeology.",
    scores: { politeness: 9, specificity: 7, arc: 7, compression: 9, relatability: 8 },
    note: "Short and sharp, but it is a single-rule sign, not the full rule.",
  },
  {
    family: "wipe & clean",
    line: "Kindly leave the microwave cleaner than your conscience after reheating garlic bread.",
    scores: { politeness: 8, specificity: 6, arc: 6, compression: 6, relatability: 7 },
    note: "Garlic conscience amuses; cleaner than what is unmeasurable.",
  },
  {
    family: "wipe & clean",
    line: "Wipe the walls, wipe the plate, and we shall never speak of the chili incident again.",
    scores: { politeness: 7, specificity: 8, arc: 8, compression: 7, relatability: 8 },
    note: "Chili incident implies history; missing the polite please.",
  },

  // ---- label & date: whose is this, and since when ----
  {
    family: "label & date",
    line: "Please label and date your food, so Friday's cleanout is not a hostage negotiation.",
    scores: { politeness: 9, specificity: 8, arc: 7, compression: 7, relatability: 9 },
    note: "Hostage negotiation is real; covers dating only, not the mess.",
  },
  {
    family: "label & date",
    line: "Name and date on every container, please; anonymous yogurt helps no one.",
    scores: { politeness: 9, specificity: 8, arc: 6, compression: 8, relatability: 8 },
    note: "Anonymous yogurt is funny and specific; arc stops early.",
  },
  {
    family: "label & date",
    line: "If it has no date, it has no future: please label leftovers before they unionize.",
    scores: { politeness: 8, specificity: 6, arc: 8, compression: 8, relatability: 7 },
    note: "Unionizing leftovers is a great image in a thinner rule.",
  },
  {
    family: "label & date",
    line: "Please date your leftovers; undated stew is just a science project with confidence.",
    scores: { politeness: 9, specificity: 7, arc: 7, compression: 8, relatability: 8 },
    note: "Confident science project works; one courtesy, not three.",
  },

  // ---- fish & funk: the olfactory offenses ----
  {
    family: "fish & funk",
    line: "Please, no fish on Mondays; the whole floor would like to keep its friendships.",
    scores: { politeness: 9, specificity: 7, arc: 6, compression: 8, relatability: 9 },
    note: "The classic ban, politely put; also the most crowded move here.",
  },
  {
    family: "fish & funk",
    line: "Kindly reheat strong cheese at home, where your choices cannot follow us into meetings.",
    scores: { politeness: 8, specificity: 7, arc: 7, compression: 6, relatability: 7 },
    note: "Choices following into meetings is good; runs long for it.",
  },
  {
    family: "fish & funk",
    line: "If it smells like low tide, please enjoy it outdoors with our sincere blessings.",
    scores: { politeness: 9, specificity: 6, arc: 7, compression: 8, relatability: 8 },
    note: "Sincere blessings soften the exile; fish goes unnamed.",
  },
  {
    family: "fish & funk",
    line: "Broccoli is welcome here; broccoli reheated for nine minutes is a declaration of war.",
    scores: { politeness: 6, specificity: 8, arc: 7, compression: 7, relatability: 8 },
    note: "Nine-minute broccoli is specific; war is not ultra-polite.",
  },

  // ---- queue & timer: beeps, waiting, abandonment ----
  {
    family: "queue & timer",
    line: "Please collect your food when it beeps; it is not aging like a fine wine in there.",
    scores: { politeness: 9, specificity: 7, arc: 7, compression: 8, relatability: 9 },
    note: "Fine-wine leftovers sting; queue rules are a side quest here.",
  },
  {
    family: "queue & timer",
    line: "Kindly stay nearby while it runs, so your beep does not summon the entire department.",
    scores: { politeness: 9, specificity: 6, arc: 6, compression: 7, relatability: 8 },
    note: "Summoning the department is true; the ask is babysitting.",
  },
  {
    family: "queue & timer",
    line: "Two minutes means two minutes, please; the queue behind you has dreams too.",
    scores: { politeness: 8, specificity: 7, arc: 6, compression: 8, relatability: 7 },
    note: "Dreams of the queue is sweet; timer honesty is niche.",
  },
  {
    family: "queue & timer",
    line: "Please do not stop it at one second and leave 0:01 glowing like a tiny accusation.",
    scores: { politeness: 9, specificity: 9, arc: 7, compression: 8, relatability: 8 },
    note: "The 0:01 accusation is beloved; it polices the clock, not food.",
  },

  // ---- ancient leftovers: the fridge elders ----
  {
    family: "ancient leftovers",
    line: "Please rescue your leftovers by Friday, before they achieve sentience and seniority.",
    scores: { politeness: 9, specificity: 7, arc: 8, compression: 8, relatability: 8 },
    note: "Sentience plus seniority is close; no cover or wipe duty.",
  },
  {
    family: "ancient leftovers",
    line: "That container from last month pays no rent; please take it home or let it go.",
    scores: { politeness: 8, specificity: 7, arc: 7, compression: 8, relatability: 8 },
    note: "Rent-free container is funny; take it home is a health hazard.",
  },
  {
    family: "ancient leftovers",
    line: "Please cover your food, wipe the splatter, and date your leftovers — March's curry has started giving advice.",
    scores: { politeness: 10, specificity: 10, arc: 10, compression: 9, relatability: 10 },
    note: "Three real courtesies in one breath, then the elder curry speaks.",
  },
  {
    family: "ancient leftovers",
    line: "Kindly claim your containers weekly; the oldest one now attends standup by seniority.",
    scores: { politeness: 9, specificity: 7, arc: 8, compression: 7, relatability: 7 },
    note: "Standup seniority charms; weekly claiming is softer than dating.",
  },
];

function total(c: Candidate): number {
  return AXES.reduce((sum, axis) => sum + c.scores[axis], 0);
}

function validateField(field: Candidate[]): void {
  const families = new Set(field.map((c) => c.family));
  if (field.length < 24) {
    throw new Error(`need >=24 candidates, got ${field.length}`);
  }
  if (families.size < 6) {
    throw new Error(`need >=6 families, got ${families.size}`);
  }
  const seen = new Set<string>();
  for (const c of field) {
    if (c.line.length < 1 || c.line.length > 160) {
      throw new Error(`line out of 1-160 chars (${c.line.length}): ${c.line}`);
    }
    if (c.line.includes("\n") || c.line.includes("\r")) {
      throw new Error(`line is not one line: ${c.line}`);
    }
    if (seen.has(c.line)) throw new Error(`duplicate line: ${c.line}`);
    seen.add(c.line);
    for (const axis of AXES) {
      const s = c.scores[axis];
      if (!Number.isInteger(s) || s < 0 || s > 10) {
        throw new Error(`bad ${axis} score ${s} for: ${c.line}`);
      }
    }
  }
}

// Round-robin among finalists: each pair is compared axis by axis;
// winning an axis scores a point, winning the pair scores another.
function tournament(finalists: Candidate[]): Candidate {
  const wins = new Map<Candidate, number>(finalists.map((c) => [c, 0]));
  for (let i = 0; i < finalists.length; i++) {
    for (let j = i + 1; j < finalists.length; j++) {
      const a = finalists[i];
      const b = finalists[j];
      let aAxes = 0;
      let bAxes = 0;
      for (const axis of AXES) {
        if (a.scores[axis] > b.scores[axis]) aAxes++;
        else if (b.scores[axis] > a.scores[axis]) bAxes++;
      }
      wins.set(a, (wins.get(a) ?? 0) + aAxes);
      wins.set(b, (wins.get(b) ?? 0) + bAxes);
      if (aAxes > bAxes) wins.set(a, (wins.get(a) ?? 0) + 1);
      else if (bAxes > aAxes) wins.set(b, (wins.get(b) ?? 0) + 1);
    }
  }
  const ranked = [...finalists].sort((x, y) => {
    const byWins = (wins.get(y) ?? 0) - (wins.get(x) ?? 0);
    if (byWins !== 0) return byWins;
    const byTotal = total(y) - total(x);
    if (byTotal !== 0) return byTotal;
    return x.line.localeCompare(y.line); // deterministic tie-break
  });
  for (const c of ranked) {
    console.log(
      `  finalist [${c.family}] total=${total(c)}/50 ` +
        `axis-wins=${wins.get(c)} chars=${c.line.length} :: ${c.line}`,
    );
  }
  return ranked[0];
}

function validateFinal(line: string): void {
  if (line.length < 1 || line.length > 160) {
    throw new Error(`final line must be 1-160 chars, got ${line.length}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("final line must be exactly one line");
  }
  if (line.trim() !== line) throw new Error("final line has edge whitespace");
}

function main(): void {
  validateField(CANDIDATES);

  const byFamily = new Map<Family, number>();
  for (const c of CANDIDATES) {
    byFamily.set(c.family, (byFamily.get(c.family) ?? 0) + 1);
  }
  console.log(
    `field: ${CANDIDATES.length} candidates, ${byFamily.size} families ` +
      `(${[...byFamily.entries()].map(([f, n]) => `${f}=${n}`).join(", ")})`,
  );
  console.log(`axes: ${AXES.join(", ")} (0-10 each, 50 max)`);

  const ranked = [...CANDIDATES].sort((x, y) => {
    const byTotal = total(y) - total(x);
    if (byTotal !== 0) return byTotal;
    return x.line.localeCompare(y.line);
  });
  console.log("top 6 by total, into the round-robin:");
  const winner = tournament(ranked.slice(0, 6));

  // The winner must also be the outright points leader: no upset crowns.
  if (winner !== ranked[0]) {
    throw new Error("tournament winner is not the points leader; re-score honestly");
  }

  validateFinal(winner.line);
  console.log(
    `winner [${winner.family}] ${total(winner)}/50, ${winner.line.length} chars`,
  );
  console.log(`why: ${winner.note}`);
  console.log(`final: ${winner.line}`);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "output");
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, winner.line + "\n", "utf8");
  console.log(`wrote ${outPath}`);
}

main();

// Text From Dad — writes one dad reply (<=160 chars) to /output/entry.txt.
//
// The line is chosen from hand-written candidates by a small deterministic
// scorer that rewards what makes a dad text land: an immediate laugh, a
// specific family detail only a real dad would include, blunt warmth, and
// the sign-off habits of a man who still signs his texts.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

type DadTextCandidate = {
  text: string;
  /** 0-10: how fast the laugh lands. */
  laugh: number;
  /** 0-10: specific, lived-in family detail. */
  authenticity: number;
  /** 0-10: fresh angle rather than a stock dad joke. */
  originality: number;
};

const dadTextCandidates: DadTextCandidate[] = [
  {
    // Escalation is the joke: a private text becomes family news in one
    // sentence, then dad pivots to blunt pride as if nothing happened.
    text: "Your mother read that out loud at dinner, so now your aunt knows, and she told the group chat. Anyway, proud of you. 👍 -Dad",
    laugh: 10,
    authenticity: 10,
    originality: 9,
  },
  {
    text: "ok. i showed your photo to a man at the hardware store. he said 'nice.' anyway call sunday. -dad",
    laugh: 8,
    authenticity: 9,
    originality: 8,
  },
  {
    text: "ok 👍 also the thermostat was on 74. i know it was you. it's always you. love, dad",
    laugh: 8,
    authenticity: 9,
    originality: 6,
  },
  {
    text: "Sounds good. Have you checked your oil lately? Not related. Just asking. Love, Dad",
    laugh: 7,
    authenticity: 9,
    originality: 7,
  },
  {
    text: "ok 👍 sunday then. bring back my wrench and give your old man a hug. wrench first. priorities.",
    laugh: 8,
    authenticity: 8,
    originality: 8,
  },
  {
    text: "ok. call your mother. also i am your father so this counts as calling a parent. your move.",
    laugh: 8,
    authenticity: 7,
    originality: 9,
  },
  {
    text: "👍👍 (one is from your mother, she made me add it)",
    laugh: 7,
    authenticity: 8,
    originality: 7,
  },
  {
    text: "Noted. Also I fixed the thing you said was broken. It wasn't broken. You owe me a sandwich.",
    laugh: 7,
    authenticity: 8,
    originality: 7,
  },
  {
    text: "ok. btw i googled your symptoms. you're fine. drink water. -dad",
    laugh: 7,
    authenticity: 8,
    originality: 6,
  },
];

function scoreDadText(candidate: DadTextCandidate): number {
  // Laugh first, then authenticity, then originality; a small bonus for
  // signing the text, the surest tell of a dad with a phone in his hand.
  const signedBonus = /- ?dad$/i.test(candidate.text) ? 2 : 0;
  // A lone thumbs-up dropped mid-sentence is peak dad texting.
  const thumbsUpBonus = candidate.text.includes("👍") ? 1 : 0;
  // Naming other family members makes the reply feel overheard, not written.
  const familyBonus = /\b(mother|aunt|group chat)\b/i.test(candidate.text)
    ? 1
    : 0;
  const lengthPenalty = candidate.text.length > 140 ? 1 : 0;
  return (
    candidate.laugh * 3 +
    candidate.authenticity * 2 +
    candidate.originality * 2 +
    signedBonus +
    thumbsUpBonus +
    familyBonus -
    lengthPenalty
  );
}

function pickWinningDadText(candidates: DadTextCandidate[]): string {
  const valid = candidates.filter(
    (c) => c.text.length >= 1 && c.text.length <= 160 && c.text.trim().length > 0,
  );
  if (valid.length === 0) throw new Error("no valid dad text candidate");
  return [...valid].sort((a, b) => scoreDadText(b) - scoreDadText(a))[0].text;
}

function writeEntryText(text: string): void {
  const outputPath = process.env.MAKEFUN_OUTPUT_DIR
    ? `${process.env.MAKEFUN_OUTPUT_DIR}/entry.txt`
    : "/output/entry.txt";
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, text, "utf8");
}

writeEntryText(pickWinningDadText(dadTextCandidates));

import { Suspect, Clue, TimelineEvent } from '../types/mystery';

// ---------- GAME CONSTANTS (tune after testing) ----------
export const MAX_PROMPTS = 28;        // auto-reveal the answer (25-30 range)
export const HINT_AT_PROMPT = 20;     // soft hint banner
export const ACCUSATION_CHANCES = 3;
export const HINT_TEXT = 'Look again at the study door and the safe.';

export const CASE_BASELINE = {
  title: 'The Hidden Mystery',
  subtitle: 'At 9:42 PM, the lights went out. At 9:50 PM, everything changed.',
  caseId: 'THM-2026-VR',
  missingPerson: 'Varadarajan (Age 62, Wealthy Businessman & Estate Owner)',
  disappearanceLocation: "Varadarajan's Ancestral House",
  disappearanceWindow: 'Between 9:42 PM and 9:50 PM (The 8-Minute Blackout)',
  synopsis: `Varadarajan is a rich businessman. He lives in his old family house with his daughter Meena.

The night before, he said: "Tomorrow, I will finish the property settlement."

At 9:20 PM, his old partner Rangan called him about a land fight. At 9:30 PM, his nephew Vicky came to the house for a visit. The cook, Perumal, was in the house too.

Meena runs a small office and has some money problems. She was seen going downstairs in the dark, but she has not said why.

At 9:42 PM, all the lights went off. At 9:50 PM, the lights came back. Varadarajan was found dead in his study.

The police found 4 pieces of evidence. You can see them in the Evidence Room. Ask each person questions in the chat. Show them the evidence and find the killer.`,
};

export const SUSPECTS: Suspect[] = [
  {
    id: 'vicky',
    name: 'Vicky',
    role: 'Nephew',
    age: 28,
    relation: "Varadarajan's Nephew",
    avatar: '/sample.png',
    demeanor: 'Calm, polite, confident, perfectly composed. Gets sharp when pushed.',
    baselineInfo: "Varadarajan's nephew. He came at 9:30 PM for a 'family visit'.",
    initialMessage: 'Good evening, Inspector. I am very sad about my uncle. I came at 9:30 PM just to visit him. Ask me anything.',
    officialStory: 'I came at 9:30 PM for a family visit. During the blackout I was standing in the hall. I loved my uncle.',
    hiddenTruth: 'Owes 85 Lakh to private lenders. Uncle planned to leave property to Meena. In the blackout he went to the study, fought with his uncle and killed him. He paid Perumal to cut the power (10 Lakh deal).',
    breakingRules: [
      { evidenceAll: ['clue-vicky-cufflink', 'clue-settlement-draft'] },
      { topics: ['study_or_kill'], evidenceAny: ['clue-vicky-cufflink', 'clue-settlement-draft'] },
    ],
    breakingReply: 'Admit the fight in the study and the killing. Say he was scared of losing everything. Break down.',
    dodgeStyle: 'Polite denial. Small loans only. Change topic to how sad he is. Gets colder if pushed without proof.',
    wrongEvidenceStyle: 'Calm but sharp: "That is nothing to do with me, Inspector."',
    revealableFacts: [],
    tanglishExamples: [
      'Sir, naan hall la dhaan nindrukitten. Nambunga sir.',
      'Loan ellam small sir. Yaarukku dhaan illa?',
    ],
    moods: ['calm', 'nervous', 'angry', 'sad'],
    suggestedQuestions: [
      'Why did you visit Varadarajan at 9:30 PM?',
      'Where were you during the power cut?',
      'Did your uncle talk about the property will?',
      'Do you have any big loans?',
    ],
  },
  {
    id: 'perumal',
    name: 'Perumal',
    role: 'Family Cook',
    age: 56,
    relation: 'Long-time Family Cook (20 Years)',
    avatar: '/sample.png',
    demeanor: 'Nervous, respectful, emotional, wiping trembling hands on his apron.',
    baselineInfo: "The cook for 20 years. He needs money for his daughter's wedding.",
    initialMessage: 'Ayya... I have cooked for master for twenty years. I was in the kitchen when the power went out. Please do not blame a poor cook!',
    officialStory: 'I was in the kitchen. The power just went off. I never went outside.',
    hiddenTruth: 'Vicky offered 10 Lakh for his daughter\'s wedding (2 Lakh paid already). He pulled the main breaker at 9:42 PM and switched it on at 9:50 PM. He did not know about the murder. He saw Vicky near the study.',
    breakingRules: [
      { evidenceAny: ['clue-breaker-tripped', 'clue-bank-slip'] },
    ],
    // Perumal admits the breaker first. He names Vicky only if the bank slip is shown.
    namesOtherWhen: { suspectId: 'vicky', evidenceAny: ['clue-bank-slip'] },
    breakingReply: 'Admit touching the breaker for money. If bank slip is shown, name Vicky and beg for mercy. Say he did not know Vicky would hurt master.',
    dodgeStyle: 'Cries a little. Says he went to check for lizards. Repeats he is a poor cook.',
    wrongEvidenceStyle: 'Confused and scared: "Sir, this is not mine, I swear!"',
    revealableFacts: [],
    tanglishExamples: [
      'Aiyo sir, naan panna maaten. Kitchen la dhaan irundhen.',
      'Sir, ponnu kalyaanam sir... vera vazhi theriyala.',
    ],
    moods: ['nervous', 'sad', 'calm', 'angry'],
    suggestedQuestions: [
      'What were you doing near the power panel?',
      'Why did the main breaker turn off at 9:42 PM?',
      'Did someone give you money?',
      'How will you pay for your daughter\'s wedding?',
    ],
  },
  {
    id: 'meena',
    name: 'Meena',
    role: 'Daughter',
    age: 24,
    relation: "Varadarajan's Daughter & Architect",
    avatar: '/sample.png',
    demeanor: 'Calm but sad, guarded, holding her hands tightly.',
    baselineInfo: 'Lives in the house. Runs an architecture office and can use company accounts.',
    initialMessage: 'Officer... I still cannot believe my father is gone. Everything was normal until the lights went off. Please check all the evidence carefully.',
    officialStory: 'I was in my room when the lights went off. I heard nothing.',
    hiddenTruth: 'Took 25 Lakh from company accounts. In the blackout she went downstairs to hide her ledger. She did NOT kill her father and saw nothing in the study.',
    breakingRules: [
      { topics: ['money_or_downstairs'] },
    ],
    breakingReply: 'Ashamed. Admit the 25 Lakh and going downstairs to hide the ledger. Say clearly she saw nothing in the study and is innocent of the murder.',
    dodgeStyle: 'Quiet and guarded. "Only normal office work." Asks the Inspector to look at real evidence.',
    wrongEvidenceStyle: 'Hurt: "Sir, why are you showing this to me?"',
    // Facts she can reveal in chat (no longer a clue card)
    revealableFacts: ['ledger_25_lakh', 'went_downstairs_in_blackout'],
    tanglishExamples: [
      'Sir, naan en room la dhaan irundhen. Appa va naan ethuvum pannala.',
      'Sorry sir... andha ledger ah maraikka dhaan naan kezha poyitten.',
    ],
    moods: ['sad', 'calm', 'nervous', 'angry'],
    suggestedQuestions: [
      'Where were you when the lights went out?',
      'Did you go downstairs during the blackout?',
      'Did you fight with your father about money?',
      'What sounds did you hear from the study?',
    ],
  },
  {
    id: 'rangan',
    name: 'Rangan',
    role: 'Former Business Partner & Rival',
    age: 58,
    relation: 'Former Business Partner & Land Rival',
    avatar: '/sample.png',
    demeanor: 'Aggressive, proud, sharp-tongued, impatient.',
    baselineInfo: "Varadarajan's old partner. They had a big land dispute.",
    initialMessage: 'Look here, Detective. Everyone knows Varadarajan and I fought over land. But I fight in court, not in the dark. Ask quickly.',
    officialStory: 'We fight in court. I was not at that house.',
    hiddenTruth: 'Was at Nilgiris Town Police Station 9:30 to 10:15 PM filing a fraud complaint. He did call Varadarajan at 9:20 PM. He wanted him alive to win in court.',
    breakingRules: [
      { topics: ['proof_or_alibi'] },
    ],
    breakingReply: 'Calm down. Explain the police station 9:30-10:15 PM, admit the 9:20 PM call and land fight. Say he wanted him alive to win in court.',
    dodgeStyle: 'Rude and angry: "Why should I explain to you?" Refuses at first, then answers normal questions.',
    wrongEvidenceStyle: 'Angry: "Are you blaming me with this? Ridiculous!"',
    // Facts he can reveal in chat (no longer a clue card)
    revealableFacts: ['police_station_alibi', 'call_at_920'],
    tanglishExamples: [
      'Naan court la dhaan pesuven sir, iruttula illa!',
      'Police station la irundhen sir. Venum na poi kelunga.',
    ],
    moods: ['angry', 'calm', 'nervous', 'sad'],
    suggestedQuestions: [
      'Did you call Varadarajan at 9:20 PM?',
      'Why did you shout at him about the land?',
      'Where were you from 9:20 to 10:00 PM?',
      'Can anyone prove where you were?',
    ],
  },
];

// ---------- 4 SPOT EVIDENCE ITEMS (Evidence Room) ----------
export const DISCOVERABLE_CLUES: Clue[] = [
  {
    id: 'clue-breaker-tripped',
    title: 'Tripped Main Breaker Switch',
    category: 'Forensic Evidence',
    description: 'The 63-amp main breaker was pulled down by hand at exactly 9:42 PM. The Electricity Board says the town power was normal, so this was not a real power cut.',
    foundAt: 'Exterior electrical panel behind the kitchen porch',
    timeLogged: '10:20 PM (First Officer Sweep)',
    forensicNote: 'Flour and turmeric traces on the handle point to kitchen staff.',
    suspectSource: 'perumal',
    icon: 'Zap',
  },
  {
    id: 'clue-vicky-cufflink',
    title: 'Broken Watch Glass & Rub Marks',
    category: 'Forensic Artifact',
    description: "A broken watch glass and rub marks found at the study door. The glass is cracked from a hard struggle. There was a fight here during the blackout.",
    foundAt: 'Study doorway carpet',
    timeLogged: '10:28 PM (Forensics Sweep)',
    forensicNote: 'The watch glass has fresh scratch marks. It came from a man\'s wristwatch.',
    suspectSource: 'vicky',
    icon: 'Watch',
  },
  {
    id: 'clue-settlement-draft',
    title: 'Torn Settlement Draft & Empty Safe Folder',
    category: 'Physical Evidence',
    description: "The study safe was opened. The folder 'Ancestral Properties Settlement Deed' was empty. A torn corner shows Varadarajan wanted to give his business to Meena and leave Vicky almost nothing.",
    foundAt: 'Study safe behind the mahogany bookshelf',
    timeLogged: '10:35 PM (Forensics Sweep)',
    forensicNote: 'Written with his own fountain pen. Motive for whoever lost out.',
    suspectSource: 'vicky',
    icon: 'Unlock',
  },
  {
    id: 'clue-bank-slip',
    title: 'Bank Deposit Slip (Rs. 2,00,000) & Rs. 10 Lakh Note',
    category: 'Financial Evidence',
    description: "A deposit slip of Rs. 2,00,000 paid into Perumal's daughter's wedding account today. A note with it promises Rs. 10 Lakh in total for cutting the power at 9:42 PM.",
    foundAt: 'Kitchen pantry cabinet, under the flour tin',
    timeLogged: '10:42 PM (Forensics Sweep)',
    forensicNote: 'The note is signed with a single letter: "V".',
    suspectSource: 'perumal',
    linkedSuspect: 'vicky',
    icon: 'Receipt',
  },
];

export const MASTER_TIMELINE: TimelineEvent[] = [
  {
    id: 't1',
    time: '09:20 PM',
    title: 'Phone Call',
    description: 'Rangan calls Varadarajan on the study room, that phone about the land fight. Varadarajan says, "Tomorrow we will settle this."',
    source: 'Study Phone Register',
  },
  {
    id: 't2',
    time: '09:30 PM',
    title: 'Vicky Comes to the House',
    description: 'Vicky arrives for a visit. Perumal meets him in the hall.',
    source: 'Family Statement',
  },
  {
    id: 't3',
    time: '09:42 PM',
    title: 'Lights Go Off',
    description: 'All the lights in the house go off. The town power was normal. The police later find the main power switch pulled down.',
    source: 'Electricity Board Report',
  },
  {
    id: 't4',
    time: '09:43 PM - 09:49 PM',
    title: 'Dark Minutes',
    description: 'The house is dark. Nobody can say clearly where everyone was. Meena is seen going downstairs, but she has not said why.',
    source: 'Family Statement',
  },
  {
    id: 't5',
    time: '09:50 PM',
    title: 'Lights Come Back',
    description: 'The power comes back. Varadarajan is found dead in his study.',
    source: 'First Police Report',
  },
  {
    id: 't6',
    time: '10:20 PM',
    title: 'Police Search Begins',
    description: 'The police start searching the house and find 4 pieces of evidence.',
    source: 'Police Report',
  },
];

// ---------- WIN / REVEAL TEXT ----------
export const WIN_BACKSTORY = `CASE SOLVED!

Vicky owed Rs. 85 Lakh to private lenders. When he learned his uncle would leave the property to Meena, he panicked. He paid Perumal Rs. 10 Lakh (Rs. 2 Lakh in advance) to pull the main breaker at 9:42 PM.

In the dark, Vicky went to the study, asked for the settlement deed, and fought with his uncle. He killed him and left his broken watch glass at the door.

You caught him with the Broken Watch Glass, the Torn Settlement Draft, the Tripped Breaker and the Bank Slip.`;

export const REVEAL_BACKSTORY = `THE ANSWER (case not solved in time)

${WIN_BACKSTORY.replace('CASE SOLVED!\n\n', '')}`;

// ---------- BREAKING POINT HELPER ----------
// Words the game looks for in the player's message (English + Tanglish).
export const TOPIC_KEYWORDS: Record<string, string[]> = {
  study_or_kill: ['study', 'kill', 'murder', 'konna', 'kolai', 'kolla', 'fight', 'sandai', 'uncle ah', 'room ku poona'],
  money_or_downstairs: ['money', 'panam', 'ledger', '25 lakh', 'account', 'downstairs', 'kezha', 'keezha', 'withdraw'],
  proof_or_alibi: ['proof', 'alibi', 'aadharam', 'sakshi', 'where were you', 'enga irundha', 'police station', 'cctv'],
};

export interface BreakingRule {
  evidenceAll?: string[];
  evidenceAny?: string[];
  topics?: string[];
}

export function isBreakingPoint(
  rules: BreakingRule[],
  shownEvidenceIds: string[],
  playerText: string,
): boolean {
  const text = playerText.toLowerCase();
  return rules.some((rule) => {
    const allOk = !rule.evidenceAll || rule.evidenceAll.every((id) => shownEvidenceIds.includes(id));
    const anyOk = !rule.evidenceAny || rule.evidenceAny.some((id) => shownEvidenceIds.includes(id));
    const topicOk =
      !rule.topics ||
      rule.topics.some((t) => (TOPIC_KEYWORDS[t] || []).some((k) => text.includes(k)));
    return allOk && anyOk && topicOk;
  });
}

// Accusation check: Vicky + Cufflink + Draft, or any 3 of the 4 items
export function isCorrectAccusation(suspectId: string, evidenceIds: string[]): boolean {
  if (suspectId !== 'vicky') return false;
  const both = ['clue-vicky-cufflink', 'clue-settlement-draft'].every((id) => evidenceIds.includes(id));
  return both || evidenceIds.length >= 3;
}

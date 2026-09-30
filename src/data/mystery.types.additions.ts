// Merge these into your existing ../types/mystery file.

export type Mood = 'calm' | 'nervous' | 'angry' | 'sad';

export interface BreakingRule {
  evidenceAll?: string[];   // ALL of these must be shown
  evidenceAny?: string[];   // at least ONE must be shown
  topics?: string[];        // player's message must match a TOPIC_KEYWORDS group
}

// Add to Suspect:
export interface SuspectAdditions {
  officialStory: string;
  hiddenTruth: string;                 // never shown to the player
  breakingRules: BreakingRule[];       // replaces stage system
  breakingReply: string;               // how to behave when the rule is met
  dodgeStyle: string;
  wrongEvidenceStyle: string;
  revealableFacts: string[];           // facts said in chat (Meena, Rangan)
  namesOtherWhen?: { suspectId: string; evidenceAny: string[] }; // Perumal
  tanglishExamples: string[];
  moods: Mood[];
}

// Add to Clue:
export interface ClueAdditions {
  timeLogged: string;
  forensicNote: string;
  linkedSuspect?: string;              // e.g. bank slip links Perumal -> Vicky
}

// Remove from Suspect / code: stageBehavior, stageClueRequirements, PRESSURE_STAGE.

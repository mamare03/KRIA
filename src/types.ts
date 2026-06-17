export interface Certificate {
  id: string; // Registry ID
  classType: string; // ORIGINAL_THOUGHT, CONCEPTUAL_DIVERGENCE, etc.
  verificationLevel: string; // LEVEL_5_BIOMETRIC, etc.
  issuedDate: string;
  title: string;
  author: string;
  description: string;
  problem?: string; // problema que resolve
  howEmerged?: string; // como surgiu a ideia
  whyHuman?: string; // por que representa criatividade humana
  userEmail?: string; // scoping certificates to logged-in user
  summary: string; // Dynamic analysis by Chef Authenticator
  hashDigest: string;
  networkConsensus: string; // e.g. "142 Nodes Verified"
  temporalAnchor: string; // Block ID
  humanScore: number; // Percentage e.g. 98%
  biometricMatches: string[];
  cognitiveMarkers: string[];
  publicVisible?: boolean;
}

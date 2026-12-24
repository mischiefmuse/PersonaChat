/**
 * Shared TypeScript types for the Vibes project.
 * These interfaces define the core domain models for personas, media, progress, and chat.
 * Designed to map cleanly to the planned SQLite schema.
 */

/** Unique identifier type */
export type ID = string;

/** Media content type */
export type MediaType = 'photo' | 'video';

/** Chat message sender */
export type MessageSender = 'user' | 'persona';

/** Affinity / chemistry level labels */
export type AffinityLevel = 'Low' | 'Medium' | 'High' | 'Max';

/**
 * JSON-based unlock condition rules.
 * Stored as JSON in the database. All conditions are optional and combined with AND logic
 * unless otherwise specified. At least one condition should be present.
 */
export interface UnlockCondition {
  /** Minimum affinity/chemistry percentage required (0-100) */
  minAffinity?: number;

  /** Minimum number of messages exchanged with this persona */
  minMessageCount?: number;

  /** Required scenario/chapter progress (e.g. complete chapter N) */
  requiredScenarioChapter?: number;

  /** Specific media ID that must already be unlocked */
  requiresMediaId?: ID;

  /** Custom key-value conditions for future extensibility */
  custom?: Record<string, string | number | boolean>;

  /** Human-readable description of the condition (optional, for UI) */
  description?: string;
}

/**
 * A persona (AI character) that the player can chat with.
 */
export interface Persona {
  /** Unique ID */
  id: ID;

  /** Display name */
  name: string;

  /** Age */
  age?: number;

  /** City / location name */
  location?: string;

  /** Distance string or km (for display) */
  distance?: string;

  /** Short bio / tagline */
  bio?: string;

  /** Longer description */
  description?: string;

  /** Pronouns (e.g. "She/Her") */
  pronouns?: string;

  /** Persona archetype / type label (e.g. "Velvet Vixen") */
  personaType?: string;

  /** Path or filename of the avatar / profile photo (relative to content/) */
  avatarPath?: string;

  /** Whether the persona is currently marked online */
  isOnline?: boolean;

  /** Whether the profile shows a verified badge */
  isVerified?: boolean;

  /** Tags or traits */
  tags?: string[];

  /** Created / updated timestamps */
  createdAt?: string;
  updatedAt?: string;
}

/**
 * A media item (photo or video) belonging to a persona.
 * Unlock conditions control when it becomes available.
 */
export interface MediaItem {
  /** Unique ID */
  id: ID;

  /** Owning persona */
  personaId: ID;

  /** Photo or video */
  type: MediaType;

  /** Relative path under content/{personaId}/photos|videos/ */
  filePath: string;

  /** Optional thumbnail path */
  thumbnailPath?: string;

  /** Duration in seconds (for videos) */
  duration?: number;

  /** Unlock rules (JSON) */
  unlockCondition: UnlockCondition;

  /** Optional album / collection name */
  album?: string;

  /** Display order within the persona's media */
  sortOrder?: number;

  /** Optional caption */
  caption?: string;

  createdAt?: string;
}

/**
 * Per-persona progress for the local user.
 * Tracks affinity and which media have been unlocked.
 */
export interface UserProgress {
  /** Composite or surrogate ID */
  id?: ID;

  /** Persona this progress belongs to */
  personaId: ID;

  /** Current affinity / chemistry percentage (0-100) */
  affinity: number;

  /** Derived or stored affinity level label */
  affinityLevel?: AffinityLevel;

  /** Number of messages exchanged */
  messageCount: number;

  /** Highest scenario chapter completed */
  scenarioProgress?: number;

  /** IDs of media items already unlocked for this persona */
  unlockedMediaIds: ID[];

  /** Daily unlocks remaining (if limited) */
  unlocksRemainingToday?: number;

  /** Last interaction timestamp */
  lastInteractedAt?: string;

  /** Timestamps */
  createdAt?: string;
  updatedAt?: string;
}

/**
 * A single chat message.
 */
export interface ChatMessage {
  /** Unique ID */
  id: ID;

  /** Conversation / persona */
  personaId: ID;

  /** Who sent it */
  sender: MessageSender;

  /** Text content (may be empty for pure media messages) */
  content: string;

  /** Optional attached media */
  mediaId?: ID;

  /** Message type for rendering */
  messageType?: 'text' | 'media' | 'unlock_prompt' | 'system';

  /** ISO timestamp */
  timestamp: string;

  /** Whether the user has seen / read it */
  isRead?: boolean;

  /** Optional reaction or status */
  status?: 'sent' | 'delivered' | 'read';
}

/**
 * Convenience type for a full chat thread
 */
export interface ChatThread {
  persona: Persona;
  progress: UserProgress;
  messages: ChatMessage[];
  media: MediaItem[];
}

/** Export all as a namespace-friendly default object if needed */
export type VibesTypes = {
  Persona: Persona;
  MediaItem: MediaItem;
  UserProgress: UserProgress;
  ChatMessage: ChatMessage;
  UnlockCondition: UnlockCondition;
};

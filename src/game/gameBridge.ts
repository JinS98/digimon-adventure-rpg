import type { BindingMap } from '../domain/keyBindings';
import type { FieldSnapshot } from '../domain/fieldSnapshot';
import type { BattleOutcome } from '../domain/battleOutcome';
import type { FormId } from '../data/forms';
import type { Difficulty } from '../domain/difficulty';
import type { RoleId } from '../domain/dialogue';
import type { ItemId } from '../data/items';
import type { FieldLandmarkId } from '../data/fieldLandmarks';
import type { CompanionRoleId } from '../data/companionTeams';
import type { CompanionOrder } from '../domain/companionOrder';

export const PROTOTYPE_SCENE_ID = 'Prototype' as const;
export const BATTLE_SCENE_ID = 'Battle' as const;

export type BattleHudView = {
  player: { current: number; max: number; level: number; formId: string };
  enemy: { id: string; current: number; max: number; bossPhase: 1 | 2 | 3 | null };
  skills: Array<{ slot: 1 | 2 | 3; id: string; cooldownMs: number; cooldownDurationMs: number; castingMs: number }>;
};

export type GameEvent =
  | { type: 'scene-ready'; sceneId: typeof PROTOTYPE_SCENE_ID }
  | { type: 'map-entered'; sceneId: typeof PROTOTYPE_SCENE_ID; mapId: FieldSnapshot['mapId'] }
  | { type: 'prologue-beat-completed'; sceneId: typeof PROTOTYPE_SCENE_ID; beatId: string }
  | { type: 'prologue-cue'; sceneId: typeof PROTOTYPE_SCENE_ID; beatId: 'sky-light' | 'crossing' }
  | { type: 'scene-stopped'; sceneId: typeof PROTOTYPE_SCENE_ID }
  | { type: 'npc-interaction'; sceneId: typeof PROTOTYPE_SCENE_ID; roleId: string }
  | { type: 'landmark-inspected'; sceneId: typeof PROTOTYPE_SCENE_ID; landmarkId: FieldLandmarkId }
  | { type: 'item-collected'; sceneId: typeof PROTOTYPE_SCENE_ID; itemId: ItemId }
  | { type: 'encounter'; sceneId: typeof PROTOTYPE_SCENE_ID; monsterId: string; snapshot: FieldSnapshot }
  | { type: 'battle-ready'; sceneId: typeof BATTLE_SCENE_ID; encounterId: string; difficulty: Difficulty;
      companionRoleIds: CompanionRoleId[] }
  | { type: 'battle-hud'; sceneId: typeof BATTLE_SCENE_ID; view: BattleHudView }
  | { type: 'boss-phase'; sceneId: typeof BATTLE_SCENE_ID; phase: 1 | 2 | 3 }
  | { type: 'boss-crisis'; sceneId: typeof BATTLE_SCENE_ID }
  | { type: 'battle-ended'; sceneId: typeof BATTLE_SCENE_ID; encounterId: string; outcome: BattleOutcome }
  | { type: 'battle-left'; sceneId: typeof BATTLE_SCENE_ID; reason: BattleOutcome | 'fled' }
  | { type: 'form-request'; sceneId: typeof BATTLE_SCENE_ID; action: 'evolve' | 'devolve' }
  | { type: 'form-transition'; sceneId: typeof BATTLE_SCENE_ID;
      formId: FormId; phase: 'started' | 'completed' }
  | { type: 'battle-skill'; sceneId: typeof BATTLE_SCENE_ID; skillId: string; phase: 'casting' | 'resolved' }
  | { type: 'companion-order'; sceneId: typeof BATTLE_SCENE_ID; mode: Exclude<CompanionOrder, 'auto'>; targetId: string | null }
  | { type: 'companion-health'; sceneId: typeof BATTLE_SCENE_ID;
      members: Array<{ roleId: CompanionRoleId; current: number; max: number;
        level: number; formId: string; affinity: number }> };

export type GameCommand =
  | { type: 'restart-scene'; sceneId: typeof PROTOTYPE_SCENE_ID }
  | { type: 'sync-field-companions'; sceneId: typeof PROTOTYPE_SCENE_ID; joinedRoleIds: CompanionRoleId[] }
  | { type: 'set-dialogue-active'; sceneId: typeof PROTOTYPE_SCENE_ID; active: boolean }
  | { type: 'sync-prologue-visuals'; sceneId: typeof PROTOTYPE_SCENE_ID }
  | { type: 'move-story-actor'; sceneId: typeof PROTOTYPE_SCENE_ID;
      actorRoleId: RoleId; actor: 'player' | 'npc'; x: number; y: number }
  | { type: 'focus-story-actor'; sceneId: typeof PROTOTYPE_SCENE_ID;
      actorRoleId: RoleId; actor: 'player' | 'npc'; durationMs: number; holdMs: number }
  | { type: 'play-story-transition'; sceneId: typeof PROTOTYPE_SCENE_ID;
      color: 'black' | 'white'; durationMs: number }
  | { type: 'leave-battle'; sceneId: typeof BATTLE_SCENE_ID; mode: 'flee' | 'return' }
  | { type: 'set-battle-level'; sceneId: typeof BATTLE_SCENE_ID; level: number }
  | { type: 'set-battle-form'; sceneId: typeof BATTLE_SCENE_ID; formId: FormId;
      mode: 'sync' | 'transition'; volume?: number }
  | { type: 'resolve-boss-crisis'; sceneId: typeof BATTLE_SCENE_ID }
  | { type: 'set-companion-growth'; sceneId: typeof BATTLE_SCENE_ID; flags: string[] }
  | { type: 'set-companion-forms'; sceneId: typeof BATTLE_SCENE_ID; unlocked: Record<string, string[]> }
  | { type: 'set-companion-affinity'; sceneId: typeof BATTLE_SCENE_ID;
      affinity: Partial<Record<CompanionRoleId, number>> }
  | { type: 'focus-companions'; sceneId: typeof BATTLE_SCENE_ID }
  | { type: 'set-companion-order'; sceneId: typeof BATTLE_SCENE_ID; mode: 'defend' | 'rally' }
  | { type: 'set-bindings'; sceneId: typeof PROTOTYPE_SCENE_ID | typeof BATTLE_SCENE_ID; bindings: BindingMap };

type EventListener = (event: GameEvent) => void;
type CommandListener = (command: GameCommand) => void;

export class GameBridge {
  private readonly eventListeners = new Set<EventListener>();
  private readonly commandListeners = new Set<CommandListener>();
  private disposed = false;

  onEvent(listener: EventListener): () => void {
    if (this.disposed) return () => {};
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  onCommand(listener: CommandListener): () => void {
    if (this.disposed) return () => {};
    this.commandListeners.add(listener);
    return () => this.commandListeners.delete(listener);
  }

  emitEvent(event: GameEvent): void {
    if (this.disposed) return;
    for (const listener of this.eventListeners) listener(event);
  }

  sendCommand(command: GameCommand): void {
    if (this.disposed) return;
    for (const listener of this.commandListeners) listener(command);
  }

  dispose(): void {
    this.disposed = true;
    this.eventListeners.clear();
    this.commandListeners.clear();
  }
}

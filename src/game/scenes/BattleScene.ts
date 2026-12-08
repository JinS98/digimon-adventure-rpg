import Phaser from 'phaser';
import { parseBattleContext, type BattleContext } from '../../domain/battleContext';
import { BATTLE_SCENE_ID, PROTOTYPE_SCENE_ID, type BattleHudView, type GameBridge } from '../gameBridge';
import { bossArena, sampleArena } from '../../domain/arena';
import type { BindingMap } from '../../domain/keyBindings';
import { createMovementInput, type MovementInput } from '../systems/movementInput';
import { movePlayer, readMovementDirection } from '../systems/playerMovement';
import { isArenaPositionWalkable } from '../../domain/arena';
import { calculateAimDirection, type AimDirection } from '../systems/battleAim';
import { isMeleeHit } from '../systems/meleeAttack';
import { advanceProjectile, projectileHits, type ProjectileState } from '../systems/projectile';
import { acceptHit, advanceHitWindow, type HitWindow } from '../systems/hitWindow';
import { applyDamage, applyHealing, calculateDamage, type Health } from '../../domain/combatStats';
import { difficultyProfiles } from '../../domain/difficulty';
import { attributeMultiplier } from '../../domain/attributes';
import { combatants } from '../../data/combatants';
import { sampleSkills } from '../../data/skills';
import { loadSkillCatalog } from '../../domain/skillCatalog';
import { advanceSkillTiming, beginSkillCast, type SkillTimingState } from '../../domain/skillTiming';
import { dashPlayer } from '../systems/dodgeDash';
import { moveEnemyToward } from '../systems/enemyChase';
import { advanceEnemyTelegraph, type EnemyTelegraph } from '../systems/enemyTelegraph';
import type { Skill } from '../../domain/skillCatalog';
import { phaseForHealth, type BossPhase } from '../../domain/bossPhase';
import { kuwagamonPatterns } from '../../domain/bossEncounter';
import { decideBattleOutcome, type BattleOutcome } from '../../domain/battleOutcome';
import { statsForLevel } from '../../domain/levelStats';
import { skillsForForm } from '../../domain/formSwitch';
import { enemyAiPatterns } from '../../domain/enemyAiPattern';
import { companionTeams, type CompanionRoleId, type CompanionStyle } from '../../data/companionTeams';
import { selectCompanionTarget } from '../../domain/companionTarget';
import { advanceMeleeCompanion } from '../systems/meleeCompanionAi';
import { advanceRangedCompanion } from '../systems/rangedCompanionAi';
import { advanceSupportCompanion } from '../systems/supportCompanionAi';
import { advanceCompanionDodge } from '../systems/companionDodge';
import { canCompanionEngage, type CompanionOrder } from '../../domain/companionOrder';
import { isCompanionCombatReady } from '../../domain/companionStatus';
import { companionStatsForStory } from '../../domain/companionGrowth';
import { companionFormId } from '../../domain/companionEvolution';
import { companionAffinityBonus } from '../../domain/companionAffinity';
import { partnerSpriteFrame, partnerSpriteSheets } from '../../data/partnerSprites';
import { battleDigimonScale, digimonSpriteFrame, digimonSpriteSheets, fieldWalkSpriteSheets,
  type DigimonSpriteId } from '../../data/digimonSprites';
import { battleEffects, battleEffectIds, isBattleEffectId, type BattleEffectId } from '../../data/battleEffects';
import { BattleFx } from '../systems/battleFx';
import { BattleRangeIndicator } from '../systems/battleRangeIndicator';
import { BattleCastMotion } from '../systems/battleCastMotion';
import { advanceFieldWalk, fieldWalkFrame, type FieldWalkState } from '../systems/fieldWalkCycle';
import { EvolutionSequence } from '../systems/evolutionSequence';
import { maxHealthForForm, rescaleHealthForForm } from '../../domain/formHealth';
import type { FormId } from '../../data/forms';

type SkillAction = 'skillOne' | 'skillTwo' | 'skillThree';
const baseSkillIds: Record<SkillAction, string> = {
  skillOne: 'ember-burst', skillTwo: 'guard-break', skillThree: 'rapid-shot',
};

export class BattleScene extends Phaser.Scene {
  private context: BattleContext | null = null;
  private player: Phaser.GameObjects.Rectangle | null = null;
  private playerVisual: Phaser.GameObjects.Sprite | null = null;
  private playerShadow: Phaser.GameObjects.Ellipse | null = null;
  private evolutionSequence: EvolutionSequence | null = null;
  private evolutionSound: Phaser.Sound.BaseSound | null = null;
  private visibleForm: string = 'agumon';
  private playerWalk: FieldWalkState = { direction: 'right', elapsedMs: 0 };
  private enemy: Phaser.GameObjects.Rectangle | null = null;
  private enemyVisual: Phaser.GameObjects.Image | null = null;
  private companions: Array<{ roleId: CompanionRoleId; style: CompanionStyle;
    sprite: Phaser.GameObjects.Rectangle; visual: Phaser.GameObjects.Image;
    targetId: string | null; cooldownMs: number;
    dodgeCooldownMs: number; health: Health; hitWindow: HitWindow;
    level: number; attackBonus: number; formId: string; affinity: number }> = [];
  private focusTargetId: string | null = null;
  private companionOrder: CompanionOrder = 'auto';
  private warningVisual: Phaser.GameObjects.Ellipse | null = null;
  private bossWarningVisual: Phaser.GameObjects.Graphics | null = null;
  private bossAimDirection: AimDirection = { x: -1, y: 0 };
  private bossMotionMs = 0;
  private crisisPending = false;
  private crisisSeen = false;
  private enemyTelegraph: EnemyTelegraph = { warningMs: 0, cooldownMs: 0 };
  private enemyHealth: Health = { current: 30, max: 30 };
  private playerHealth: Health = { current: 100, max: 100 };
  private playerLevel = 1;
  private hudElapsedMs = 0;
  private damageMultiplier = 1;
  private bossPhase: BossPhase | null = null;
  private enemySpeed = 30;
  private enemyAttack = 8;
  private playerAttackBonus = 0;
  private playerDefense = 2;
  private outcome: BattleOutcome | null = null;
  private skillCatalog: ReadonlyMap<string, Skill> = new Map();
  private equippedSkills: Record<SkillAction, string> = { ...baseSkillIds };
  private skillTiming: SkillTimingState = { cooldowns: new Map(), casting: null };
  private skillKeys: Partial<Record<SkillAction, Phaser.Input.Keyboard.Key>> = {};
  private skillWasDown: Partial<Record<SkillAction, boolean>> = {};
  private basicAttackKey: Phaser.Input.Keyboard.Key | null = null;
  private secondaryAttackKey: Phaser.Input.Keyboard.Key | null = null;
  private formKeys: Partial<Record<'evolve' | 'devolve', Phaser.Input.Keyboard.Key>> = {};
  private formWasDown: Partial<Record<'evolve' | 'devolve', boolean>> = {};
  private dodgeKey: Phaser.Input.Keyboard.Key | null = null;
  private dodgeWasDown = false;
  private dodgeCooldownMs = 0;
  private dodgeWindowMs = 0;
  private playerHitWindow: HitWindow = { invulnerableMs: 0 };
  private enemyHitWindow: HitWindow = { invulnerableMs: 0 };
  private attackWasDown = false;
  private secondaryWasDown = false;
  private projectiles: Array<{ state: ProjectileState; sprite: Phaser.GameObjects.Sprite;
    attack: number; speed: number; maxAgeMs: number; effectId: BattleEffectId }> = [];
  private companionProjectiles: Array<{ state: ProjectileState; sprite: Phaser.GameObjects.Sprite;
    attack: number }> = [];
  private enemyProjectiles: Array<{ state: ProjectileState; sprite: Phaser.GameObjects.Sprite }> = [];
  private fx: BattleFx | null = null;
  private rangeIndicator: BattleRangeIndicator | null = null;
  private readonly castMotion = new BattleCastMotion();
  private aimDirection: AimDirection = { x: 1, y: 0 };
  private movementInput: MovementInput | null = null;
  private unsubscribeCommand: (() => void) | null = null;

  constructor(private readonly bridge: GameBridge, private bindings: BindingMap) {
    super(BATTLE_SCENE_ID);
  }

  init(data: unknown): void {
    this.context = parseBattleContext(data);
    if (!this.context) throw new Error('Battle scene requires a valid BattleContext');
  }

  preload(): void {
    this.load.image(sampleArena.background.key, sampleArena.background.path);
    this.load.image(bossArena.background.key, bossArena.background.path);
    this.load.image(sampleArena.foreground.key, sampleArena.foreground.path);
    for (const sheet of Object.values(digimonSpriteSheets)) {
      this.load.spritesheet(sheet.key, sheet.path,
        { frameWidth: sheet.frameWidth, frameHeight: sheet.frameHeight });
    }
    for (const sheet of Object.values(fieldWalkSpriteSheets)) {
      this.load.spritesheet(sheet.key, sheet.path,
        { frameWidth: sheet.frameWidth, frameHeight: sheet.frameHeight });
    }
    for (const effect of Object.values(battleEffects)) {
      this.load.spritesheet(effect.key, effect.path, { frameWidth: 64, frameHeight: 64 });
    }
    this.load.spritesheet('fx-evolution-courage', 'assets/effects/evolution-courage-frames.png',
      { frameWidth: 128, frameHeight: 128 });
    this.load.audio('evolution-courage', 'assets/audio/evolution-courage.wav');
  }

  create(): void {
    if (!this.context) throw new Error('Battle scene is missing its context');
    this.skillCatalog = loadSkillCatalog(sampleSkills, battleEffectIds);
    this.fx = new BattleFx(this);
    this.rangeIndicator = new BattleRangeIndicator(this);
    this.castMotion.clear();
    this.aimDirection = { x: 1, y: 0 };
    this.equippedSkills = { ...baseSkillIds };
    this.skillTiming = { cooldowns: new Map(), casting: null };
    this.dodgeCooldownMs = 0;
    this.dodgeWindowMs = 0;
    this.playerHitWindow = { invulnerableMs: 0 };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.clearReferences, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.clearReferences, this);
    this.events.on(Phaser.Scenes.Events.PAUSE, this.pauseEvolutionSound, this);
    this.events.on(Phaser.Scenes.Events.RESUME, this.resumeEvolutionSound, this);
    this.cameras.main.setBounds(0, 0, sampleArena.width, sampleArena.height);
    this.add.image(0, 0, this.context.encounterId === 'boss-001'
      ? bossArena.background.key : sampleArena.background.key).setOrigin(0, 0).setDepth(-10);
    this.add.image(0, 0, sampleArena.foreground.key).setOrigin(0, 0).setDepth(3);
    const { playerSpawn, enemySpawn } = sampleArena;
    this.player = this.add.rectangle(playerSpawn.x, playerSpawn.y, 24, 28, 0xe8b75a);
    this.visibleForm = this.context.playerPartnerId;
    this.playerWalk = { direction: 'right', elapsedMs: 0 };
    this.player.setVisible(false);
    const playerSheet = digimonSpriteSheets[this.context.playerPartnerId];
    const playerWalkSheet = fieldWalkSpriteSheets[this.context.playerPartnerId];
    this.playerShadow = this.add.ellipse(playerSpawn.x, playerSpawn.y + 14, 30, 7, 0x101d1c, 0.5)
      .setScale(battleDigimonScale[this.context.playerPartnerId]).setDepth(1);
    this.playerVisual = this.add.sprite(playerSpawn.x, playerSpawn.y + 14, playerWalkSheet.key,
      fieldWalkFrame('right', 0))
      .setOrigin(playerSheet.footPivot.x / playerSheet.frameWidth,
        playerSheet.footPivot.y / playerSheet.frameHeight)
      .setScale(battleDigimonScale[this.context.playerPartnerId]).setDepth(2);
    this.enemy = this.add.rectangle(enemySpawn.x, enemySpawn.y, 24, 28, 0xc17864);
    this.enemy.setVisible(false);
    this.warningVisual = this.add.ellipse(enemySpawn.x, enemySpawn.y, 100, 100, 0xf06c53, 0.2).setVisible(false);
    this.bossWarningVisual = this.add.graphics().setDepth(1);
    this.enemyTelegraph = { warningMs: 0, cooldownMs: 0 };
    const enemyId = this.context.enemyIds[0];
    if (!Object.hasOwn(combatants, enemyId)) throw new Error(`Unknown enemy ID: ${enemyId}`);
    const enemySheet = digimonSpriteSheets[enemyId as 'roamer' | 'guardian'];
    this.enemyVisual = this.add.image(enemySpawn.x, enemySpawn.y + 14, enemySheet.key, digimonSpriteFrame('left'))
      .setOrigin(enemySheet.footPivot.x / enemySheet.frameWidth,
        enemySheet.footPivot.y / enemySheet.frameHeight)
      .setScale(battleDigimonScale[enemyId as DigimonSpriteId]).setDepth(2);
    const enemyData = combatants[enemyId as 'roamer' | 'guardian'];
    const maxHp = Math.round(enemyData.baseHp * difficultyProfiles[this.context.difficulty].enemyHp);
    this.enemyHealth = { current: maxHp, max: maxHp };
    const playerData = combatants[this.context.playerPartnerId];
    this.playerHealth = { current: playerData.baseHp, max: playerData.baseHp };
    this.enemyProjectiles = [];
    this.enemySpeed = enemyData.chaseSpeed;
    this.enemyAttack = enemyData.attack;
    this.bossPhase = enemyId === 'guardian' ? 1 : null;
    this.crisisPending = false;
    this.crisisSeen = false;
    this.bossMotionMs = 0;
    this.outcome = null;
    this.playerAttackBonus = 0;
    this.playerDefense = 2;
    this.damageMultiplier = attributeMultiplier(playerData.attribute,
      combatants[enemyId as keyof typeof combatants].attribute);
    this.enemyHitWindow = { invulnerableMs: 0 };
    this.attackWasDown = false;
    this.secondaryWasDown = false;
    this.projectiles = [];
    this.companionProjectiles = [];
    this.playerLevel = 1;
    this.hudElapsedMs = 0;
    this.companions = this.context.companionRoleIds.map((roleId, index) => {
      const team = companionTeams.find((entry) => entry.roleId === roleId)!;
      const sheet = digimonSpriteSheets[team.partnerId];
      const spawn = sampleArena.companionSpawns[index];
      const sprite = this.add.rectangle(spawn.x, spawn.y, 14, 14, 0x8bd5e1).setVisible(false);
      const visual = this.add.image(sprite.x, sprite.y + 7, sheet.key, digimonSpriteFrame('right'))
        .setOrigin(sheet.footPivot.x / sheet.frameWidth,
          sheet.footPivot.y / sheet.frameHeight)
        .setScale(battleDigimonScale[team.partnerId] * 0.9).setDepth(2);
      return { roleId, style: team.style, targetId: null, cooldownMs: 0, dodgeCooldownMs: 0,
        health: { current: team.maxHp, max: team.maxHp }, hitWindow: { invulnerableMs: 0 },
        level: 1, attackBonus: 0,
        formId: team.partnerId,
        affinity: 0,
        sprite, visual };
    });
    this.focusTargetId = null;
    this.companionOrder = 'auto';
    this.movementInput = createMovementInput(this.input.keyboard, this.bindings);
    this.bindSkillKeys();
    this.unsubscribeCommand = this.bridge.onCommand((command) => {
      if (command.type === 'resolve-boss-crisis' && command.sceneId === BATTLE_SCENE_ID) {
        this.crisisPending = false;
        return;
      }
      if (command.type === 'set-companion-affinity' && command.sceneId === BATTLE_SCENE_ID) {
        if (this.outcome) return;
        for (const companion of this.companions) {
          const score = command.affinity[companion.roleId] ?? 0;
          companionAffinityBonus(score);
          companion.affinity = score;
        }
        this.emitCompanionHealth();
        return;
      }
      if (command.type === 'set-companion-forms' && command.sceneId === BATTLE_SCENE_ID) {
        if (this.outcome) return;
        for (const companion of this.companions) {
          companion.formId = companionFormId(companion.roleId, command.unlocked);
          companion.sprite.setFillStyle(companion.formId === 'garurumon' ? 0x6e9ded : 0x8bd5e1);
          const sheet = digimonSpriteSheets[companion.formId as DigimonSpriteId];
          companion.visual.setTexture(sheet.key, digimonSpriteFrame('right'))
            .setOrigin(sheet.footPivot.x / sheet.frameWidth,
              sheet.footPivot.y / sheet.frameHeight)
            .setScale(battleDigimonScale[companion.formId as DigimonSpriteId] * 0.9);
        }
        this.emitCompanionHealth();
        return;
      }
      if (command.type === 'set-companion-growth' && command.sceneId === BATTLE_SCENE_ID) {
        if (this.outcome) return;
        const flags = new Set(command.flags);
        for (const companion of this.companions) {
          const stats = companionStatsForStory(companion.roleId, flags);
          companion.level = stats.level;
          companion.attackBonus = stats.attackBonus;
          companion.health = { current: stats.maxHp, max: stats.maxHp };
        }
        this.emitCompanionHealth();
        return;
      }
      if (command.type === 'focus-companions' && command.sceneId === BATTLE_SCENE_ID) {
        if (this.outcome || !this.context || !this.companions.length || this.enemyHealth.current <= 0) return;
        this.focusTargetId = this.context.enemyIds[0];
        this.companionOrder = 'focus';
        this.bridge.emitEvent({ type: 'companion-order', sceneId: BATTLE_SCENE_ID,
          mode: 'focus', targetId: this.focusTargetId });
        return;
      }
      if (command.type === 'set-companion-order' && command.sceneId === BATTLE_SCENE_ID) {
        if (this.outcome || !this.companions.length) return;
        this.companionOrder = command.mode;
        this.focusTargetId = null;
        this.bridge.emitEvent({ type: 'companion-order', sceneId: BATTLE_SCENE_ID,
          mode: command.mode, targetId: null });
        return;
      }
      if (command.type === 'set-battle-form' && command.sceneId === BATTLE_SCENE_ID && !this.outcome) {
        if (this.context?.playerPartnerId !== 'agumon' || !this.playerVisual || !this.player) return;
        if (command.mode === 'sync') {
          this.clearEvolution();
          this.applyForm(command.formId);
          return;
        }
        if (this.evolutionSequence || command.formId === this.visibleForm) return;
        this.clearProjectiles();
        this.rangeIndicator?.clear();
        this.castMotion.clear();
        this.fx?.dispose();
        this.fx = new BattleFx(this);
        this.skillTiming.casting = null;
        this.evolutionSequence = new EvolutionSequence(this, this.playerVisual,
          command.formId, this.player.x, this.player.y, this.playerWalk.direction,
          battleDigimonScale[this.visibleForm as DigimonSpriteId], battleDigimonScale[command.formId]);
        this.evolutionSound = this.sound.add('evolution-courage',
          { volume: Math.min(1, Math.max(0, command.volume ?? 0.5)) });
        this.evolutionSound.play();
        this.bridge.emitEvent({ type: 'form-transition', sceneId: BATTLE_SCENE_ID,
          formId: command.formId, phase: 'started' });
        return;
      }
      if (command.type === 'set-battle-level' && command.sceneId === BATTLE_SCENE_ID && !this.outcome) {
        const stats = statsForLevel(command.level);
        const maxHp = this.context?.playerPartnerId === 'agumon'
          ? maxHealthForForm(command.level, this.visibleForm as FormId) : stats.maxHp;
        this.playerHealth = { current: maxHp, max: maxHp };
        this.playerLevel = command.level;
        this.playerAttackBonus = stats.attack - 10;
        this.playerDefense = stats.defense;
        this.emitBattleHud();
        return;
      }
      if (command.type === 'leave-battle' && command.sceneId === BATTLE_SCENE_ID) {
        if ((command.mode === 'flee' && !this.outcome) || (command.mode === 'return' && this.outcome)) {
          this.bridge.emitEvent({ type: 'battle-left', sceneId: BATTLE_SCENE_ID,
            reason: this.outcome ?? 'fled' });
          this.scene.stop(BATTLE_SCENE_ID);
          this.scene.resume(PROTOTYPE_SCENE_ID);
        }
        return;
      }
      if (command.type !== 'set-bindings' || command.sceneId !== BATTLE_SCENE_ID) return;
      this.bindings = command.bindings;
      this.movementInput?.dispose();
      this.movementInput = createMovementInput(this.input.keyboard, this.bindings);
      this.bindSkillKeys();
    });
    this.bridge.emitEvent({ type: 'battle-ready', sceneId: BATTLE_SCENE_ID,
      encounterId: this.context.encounterId, difficulty: this.context.difficulty,
      companionRoleIds: [...this.context.companionRoleIds] });
    this.emitCompanionHealth();
    if (this.bossPhase) this.bridge.emitEvent({ type: 'boss-phase', sceneId: BATTLE_SCENE_ID, phase: this.bossPhase });
    this.emitBattleHud();
  }

  update(_time: number, delta: number): void {
    if (this.crisisPending) return;
    this.bossMotionMs = Math.max(0, this.bossMotionMs - Math.max(0, delta));
    if (this.evolutionSequence) {
      const sequence = this.evolutionSequence;
      if (sequence.update(delta)) {
        this.evolutionSequence = null;
        this.applyForm(sequence.targetForm);
        this.playerHitWindow.invulnerableMs = Math.max(this.playerHitWindow.invulnerableMs, 250);
        this.evolutionSound?.stop();
        this.evolutionSound?.destroy();
        this.evolutionSound = null;
        this.bridge.emitEvent({ type: 'form-transition', sceneId: BATTLE_SCENE_ID,
          formId: sequence.targetForm, phase: 'completed' });
      }
      return;
    }
    this.fx?.update(delta);
    if (this.outcome) {
      this.clearProjectiles();
      this.rangeIndicator?.clear();
      return;
    }
    if (!this.player || !this.movementInput) return;
    for (const companion of this.companions) {
      if (!isCompanionCombatReady(companion.health)) { companion.targetId = null; continue; }
      companion.targetId = companion.style === 'support' ? 'player'
        : selectCompanionTarget(companion.sprite,
          canCompanionEngage(this.companionOrder,
            this.enemy ? { x: this.enemy.x, y: this.enemy.y, hp: this.enemyHealth.current } : null,
            this.player) && this.enemy && this.context
        ? [{ id: this.context.enemyIds[0], x: this.enemy.x, y: this.enemy.y, hp: this.enemyHealth.current }]
        : [], this.focusTargetId)?.id ?? null;
    }
    advanceHitWindow(this.playerHitWindow, delta);
    for (const companion of this.companions) advanceHitWindow(companion.hitWindow, delta);
    this.dodgeCooldownMs = Math.max(0, this.dodgeCooldownMs - Math.max(delta, 0));
    this.dodgeWindowMs = Math.max(0, this.dodgeWindowMs - Math.max(delta, 0));
    advanceHitWindow(this.enemyHitWindow, delta);
    if (this.enemyHitWindow.invulnerableMs === 0) this.enemy?.setFillStyle(0xc17864);
    const movementDirection = readMovementDirection(this.movementInput);
    const playerBefore = { x: this.player.x, y: this.player.y };
    movePlayer(this.player, this.movementInput, delta, isArenaPositionWalkable,
      { width: sampleArena.width, height: sampleArena.height });
    const playerDx = this.player.x - playerBefore.x;
    const playerDy = this.player.y - playerBefore.y;
    const playerMoved = Math.hypot(playerDx, playerDy) > 0.05;
    if (movementDirection.x || movementDirection.y) {
      this.aimDirection = movementDirection;
      if (Math.abs(movementDirection.x) >= Math.abs(movementDirection.y)) {
        this.playerWalk.direction = movementDirection.x < 0 ? 'left' : 'right';
      } else {
        this.playerWalk.direction = movementDirection.y < 0 ? 'up' : 'down';
      }
    }
    const walkFrame = advanceFieldWalk(this.playerWalk, playerDx, playerDy, delta);
    const dodgeDown = this.dodgeKey?.isDown ?? false;
    if (dodgeDown && !this.dodgeWasDown && this.dodgeCooldownMs === 0) {
      const movementDirection = readMovementDirection(this.movementInput);
      const direction = movementDirection.x || movementDirection.y ? movementDirection : this.aimDirection;
      dashPlayer(this.player, direction, isArenaPositionWalkable);
      this.dodgeCooldownMs = 800;
      this.dodgeWindowMs = 250;
      this.playerHitWindow.invulnerableMs = 250;
      this.fx?.flash('cool-flash', this.player.x, this.player.y, 'slash', 180);
    }
    this.dodgeWasDown = dodgeDown;
    if (this.playerVisual) {
      this.playerVisual.setPosition(this.player.x, this.player.y + 14);
      this.playerVisual.setFrame(walkFrame);
      this.playerVisual.setTint(this.dodgeWindowMs > 0 ? 0x9feefa
        : this.playerHitWindow.invulnerableMs > 0 ? 0xffcb8f : 0xffffff);
      this.playerShadow?.setPosition(this.player.x, this.player.y + 14);
    }
    const basePattern = enemyAiPatterns[this.context!.difficulty];
    const phasePattern = this.bossPhase ? kuwagamonPatterns[this.bossPhase] : null;
    const aiPattern = phasePattern ? { ...basePattern,
      warningMs: Math.round(basePattern.warningMs * phasePattern.warningMultiplier),
      cooldownMs: Math.round(basePattern.cooldownMs * phasePattern.cooldownMultiplier),
      attackRange: Math.max(basePattern.attackRange, 210) } : basePattern;
    if (this.enemy) moveEnemyToward(this.enemy, this.player, delta, isArenaPositionWalkable,
      this.enemySpeed * aiPattern.chaseMultiplier * (this.bossPhase ?? 1));
    if (this.enemy && this.warningVisual) {
      const telegraph = advanceEnemyTelegraph(this.enemyTelegraph,
        Math.hypot(this.enemy.x - this.player.x, this.enemy.y - this.player.y), delta, aiPattern);
      this.warningVisual.x = this.enemy.x;
      this.warningVisual.y = this.enemy.y;
      this.warningVisual.setVisible(!this.bossPhase && this.enemyTelegraph.warningMs > 0);
      if (telegraph.started) {
        this.bossAimDirection = calculateAimDirection(this.enemy, this.player) ?? { x: -1, y: 0 };
        this.fx?.flash(this.bossPhase ? 'impact-flash' : 'warm-flash',
          this.enemy.x, this.enemy.y, 'charge', aiPattern.warningMs);
      }
      this.bossWarningVisual?.clear();
      if (this.bossPhase && this.enemyTelegraph.warningMs > 0) {
        for (const angle of kuwagamonPatterns[this.bossPhase].angles) {
          const direction = this.rotateBossAim(this.bossAimDirection, angle);
          this.bossWarningVisual?.lineStyle(32, 0xf54b36, 0.27)
            .lineBetween(this.enemy.x, this.enemy.y,
              this.enemy.x + direction.x * 234, this.enemy.y + direction.y * 234);
        }
      }
      if (telegraph.fired) {
        if (this.bossPhase) this.bossMotionMs = 180;
        const direction = this.bossPhase ? this.bossAimDirection : calculateAimDirection(this.enemy, this.player);
        if (direction) for (const angle of phasePattern?.angles ?? [0]) {
          const shot = this.rotateBossAim(direction, angle);
          const state: ProjectileState = { x: this.enemy.x, y: this.enemy.y, direction: shot, age: 0 };
          this.enemyProjectiles.push({ state,
            sprite: this.fx!.projectile(this.bossPhase ? 'impact-flash' : 'warm-flash', state.x, state.y,
              Math.atan2(shot.y, shot.x)) });
        }
      }
    }
    if (this.enemy && this.enemyVisual) {
      const dx = this.player.x - this.enemy.x;
      const dy = this.player.y - this.enemy.y;
      const facing = Math.abs(dx) >= Math.abs(dy)
        ? dx >= 0 ? 'right' : 'left' : dy >= 0 ? 'down' : 'up';
      this.enemyVisual.setPosition(this.enemy.x, this.enemy.y + 14)
        .setFrame(digimonSpriteFrame(facing))
        .setScale(battleDigimonScale[this.context!.enemyIds[0] as DigimonSpriteId]
          * (this.bossPhase ? this.bossMotionMs > 0 ? 1.16
            : this.enemyTelegraph.warningMs > 0 ? 1.04 + 0.03 * Math.sin(_time / 65) : 1 : 1));
      this.enemyVisual.setTint(this.enemyHitWindow.invulnerableMs > 0 ? 0xffcf74
        : this.enemyTelegraph.warningMs > 0 ? 0xff7373 : 0xffffff);
    }
    for (const companion of this.companions) {
      if (!isCompanionCombatReady(companion.health)) continue;
      const state = { x: companion.sprite.x, y: companion.sprite.y,
        cooldownMs: companion.dodgeCooldownMs };
      advanceCompanionDodge(state, this.enemyProjectiles.map((projectile) => projectile.state), delta,
        (x, y) => isArenaPositionWalkable(x, y)
          && Math.hypot(x - this.player!.x, y - this.player!.y) >= 18
          && this.companions.every((other) => other === companion
            || Math.hypot(x - other.sprite.x, y - other.sprite.y) >= 18));
      companion.sprite.x = state.x;
      companion.sprite.y = state.y;
      companion.dodgeCooldownMs = state.cooldownMs;
    }
    this.enemyProjectiles = this.enemyProjectiles.filter((projectile) => {
      const expired = advanceProjectile(projectile.state, delta)
        || !isArenaPositionWalkable(projectile.state.x, projectile.state.y, 2);
      projectile.sprite.x = projectile.state.x;
      projectile.sprite.y = projectile.state.y;
      const hit = !expired && projectileHits(projectile.state, this.player!);
      if (hit && acceptHit(this.playerHitWindow)) {
        const damage = calculateDamage(this.enemyAttack, this.playerDefense,
          difficultyProfiles[this.context!.difficulty].enemyAttack * (this.bossPhase ? 1 + (this.bossPhase - 1) * 0.2 : 1));
        const previous = this.playerHealth.current;
        this.playerHealth = applyDamage(this.playerHealth, damage);
        const dealt = previous - this.playerHealth.current;
        if (dealt > 0) {
          this.fx?.flash('warm-flash', this.player!.x, this.player!.y, 'impact');
          this.fx?.number(`-${dealt}`, this.player!.x, this.player!.y - 25);
          this.cameras.main.shake(90, 0.002);
        }
        this.emitBattleHud();
        this.finishIfNeeded();
      } else if (hit && this.dodgeWindowMs > 0) {
        this.fx?.number('회피', this.player!.x, this.player!.y - 25, 'dodge');
      }
      const companionHit = !hit && this.companions.find((companion) =>
        isCompanionCombatReady(companion.health) && projectileHits(projectile.state, companion.sprite));
      if (companionHit && acceptHit(companionHit.hitWindow)) {
        const damage = calculateDamage(this.enemyAttack, 2,
          difficultyProfiles[this.context!.difficulty].enemyAttack);
        const previous = companionHit.health.current;
        companionHit.health = applyDamage(companionHit.health, damage);
        const dealt = previous - companionHit.health.current;
        if (dealt > 0) {
          this.fx?.flash('warm-flash', companionHit.sprite.x, companionHit.sprite.y, 'impact');
          this.fx?.number(`-${dealt}`, companionHit.sprite.x, companionHit.sprite.y - 22);
        }
        if (!isCompanionCombatReady(companionHit.health)) {
          companionHit.targetId = null;
          companionHit.sprite.setFillStyle(0x626b73);
          companionHit.visual.setAlpha(0.35);
        }
        this.emitCompanionHealth();
      }
      if (hit || companionHit || expired) projectile.sprite.destroy();
      return !hit && !companionHit && !expired;
    });
    if (this.outcome) {
      this.syncCompanionVisuals();
      return;
    }
    this.rangeIndicator?.update(this.player, this.aimDirection, delta);
    const attackDown = this.basicAttackKey?.isDown ?? false;
    if (attackDown && !this.attackWasDown) {
      this.fx?.flash('impact-flash', this.player.x + this.aimDirection.x * 38,
        this.player.y + this.aimDirection.y * 38, 'slash');
      if (this.enemy && isMeleeHit(this.player, this.enemy, this.aimDirection)
        && acceptHit(this.enemyHitWindow)) {
        this.applyEnemyDamage(10, 'player', 'impact-flash');
      }
    }
    this.attackWasDown = attackDown;
    const secondaryDown = this.secondaryAttackKey?.isDown ?? false;
    if (secondaryDown && !this.secondaryWasDown) {
      this.launchPlayerProjectile(6, 260, 234, 'cool-flash');
    }
    this.secondaryWasDown = secondaryDown;
    this.projectiles = this.projectiles.filter((projectile) => {
      const expired = advanceProjectile(projectile.state, delta, projectile.speed, projectile.maxAgeMs)
        || !isArenaPositionWalkable(projectile.state.x, projectile.state.y, 2);
      projectile.sprite.x = projectile.state.x;
      projectile.sprite.y = projectile.state.y;
      const hit = !expired && this.enemy ? projectileHits(projectile.state,
        { x: this.enemy.x, y: this.enemy.y - (this.bossPhase ? 30 : 10) },
        this.bossPhase ? 48 : 24) : false;
      if (hit && acceptHit(this.enemyHitWindow)) {
        this.applyEnemyDamage(projectile.attack, 'player', projectile.effectId);
      }
      if (hit || expired) projectile.sprite.destroy();
      return !hit && !expired;
    });
    const completedSkill = advanceSkillTiming(this.skillTiming, delta);
    if (completedSkill) {
      this.castMotion.release();
      const skill = this.skillCatalog.get(completedSkill);
      if (skill && isBattleEffectId(skill.effectId)) {
        if (skill.type === 'projectile') {
          this.launchPlayerProjectile(skill.damage, skill.projectileSpeed, skill.range, skill.effectId);
        } else {
          const x = this.player.x + this.aimDirection.x * 38;
          const y = this.player.y - 12 + this.aimDirection.y * 38;
          this.fx?.flash(skill.effectId, x, y, 'slash');
          if (this.enemy && isMeleeHit(this.player, this.enemy, this.aimDirection, skill.range)
            && acceptHit(this.enemyHitWindow)) {
            this.applyEnemyDamage(skill.damage, 'player', skill.effectId);
          }
        }
      }
      this.bridge.emitEvent({ type: 'battle-skill', sceneId: BATTLE_SCENE_ID,
        skillId: completedSkill, phase: 'resolved' });
      this.emitBattleHud();
    }
    for (const action of Object.keys(baseSkillIds) as SkillAction[]) {
      const down = this.skillKeys[action]?.isDown ?? false;
      if (down && !this.skillWasDown[action]) {
        const skill = this.skillCatalog.get(this.equippedSkills[action]);
        if (skill && beginSkillCast(this.skillTiming, skill)) {
          this.castMotion.begin(skill);
          this.rangeIndicator?.show(skill);
          if (isBattleEffectId(skill.effectId)) {
            this.fx?.flash(skill.effectId, this.player.x + this.aimDirection.x * 14,
              this.player.y - (skill.effectId === 'mega-flame' ? 44 : 18)
                + this.aimDirection.y * 14, 'charge', skill.castMs);
          }
          this.bridge.emitEvent({ type: 'battle-skill', sceneId: BATTLE_SCENE_ID,
            skillId: skill.id, phase: 'casting' });
          this.emitBattleHud();
        }
      }
      this.skillWasDown[action] = down;
    }
    if (this.playerVisual) {
      const pose = this.castMotion.update(delta, this.aimDirection, playerMoved);
      this.playerVisual.setPosition(this.player.x + pose.x, this.player.y + 14 + pose.y)
        .setScale(battleDigimonScale[this.visibleForm as DigimonSpriteId] * pose.scaleX,
          battleDigimonScale[this.visibleForm as DigimonSpriteId] * pose.scaleY).setRotation(pose.rotation);
    }
    for (const action of ['evolve', 'devolve'] as const) {
      const down = this.formKeys[action]?.isDown ?? false;
      if (down && !this.formWasDown[action]) {
        this.bridge.emitEvent({ type: 'form-request', sceneId: BATTLE_SCENE_ID, action });
      }
      this.formWasDown[action] = down;
    }
    for (const companion of this.companions) {
      if (!isCompanionCombatReady(companion.health)) continue;
      if (companion.style === 'support') {
        const state = { x: companion.sprite.x, y: companion.sprite.y, cooldownMs: companion.cooldownMs };
        const healing = advanceSupportCompanion(state, { x: this.player.x, y: this.player.y,
          currentHp: this.playerHealth.current, maxHp: this.playerHealth.max }, delta, isArenaPositionWalkable);
        companion.sprite.x = state.x;
        companion.sprite.y = state.y;
        companion.cooldownMs = state.cooldownMs;
        if (healing) {
          const previous = this.playerHealth.current;
          this.playerHealth = applyHealing(this.playerHealth,
            healing + companionAffinityBonus(companion.affinity).healing);
          const restored = this.playerHealth.current - previous;
          if (restored > 0) this.fx?.number(`+${restored}`, this.player.x, this.player.y - 28, 'heal');
          this.emitBattleHud();
        }
        continue;
      }
      if (!this.enemy || !companion.targetId) {
        moveEnemyToward(companion.sprite, this.player, delta, isArenaPositionWalkable, 80,
          this.companionOrder === 'rally' ? 28 : 50);
        continue;
      }
      const state = { x: companion.sprite.x, y: companion.sprite.y, cooldownMs: companion.cooldownMs };
      const attack = companion.style === 'melee'
        ? advanceMeleeCompanion(state, this.enemy, delta, isArenaPositionWalkable)
        : advanceRangedCompanion(state, this.enemy, delta, isArenaPositionWalkable);
      companion.sprite.x = state.x;
      companion.sprite.y = state.y;
      companion.cooldownMs = state.cooldownMs;
      if (companion.style === 'melee' && attack && acceptHit(this.enemyHitWindow)) {
        this.applyEnemyDamage(7 + companion.attackBonus + companionAffinityBonus(companion.affinity).attack, 'companion');
      } else if (companion.style === 'ranged' && attack && typeof attack !== 'boolean') {
        const projectile: ProjectileState = { x: state.x, y: state.y, direction: attack, age: 0 };
        this.companionProjectiles.push({ state: projectile,
          attack: 6 + companion.attackBonus + companionAffinityBonus(companion.affinity).attack,
          sprite: this.fx!.projectile('cool-flash', state.x, state.y,
            Math.atan2(attack.y, attack.x)) });
      }
      if (this.outcome) break;
    }
    this.companionProjectiles = this.companionProjectiles.filter((projectile) => {
      const expired = advanceProjectile(projectile.state, delta)
        || !isArenaPositionWalkable(projectile.state.x, projectile.state.y, 2);
      projectile.sprite.x = projectile.state.x;
      projectile.sprite.y = projectile.state.y;
      const hit = !expired && this.enemy ? projectileHits(projectile.state,
        { x: this.enemy.x, y: this.enemy.y - (this.bossPhase ? 30 : 10) },
        this.bossPhase ? 48 : 24) : false;
      if (hit && acceptHit(this.enemyHitWindow)) this.applyEnemyDamage(projectile.attack, 'companion', 'cool-flash');
      if (hit || expired) projectile.sprite.destroy();
      return !hit && !expired;
    });
    this.syncCompanionVisuals();
    this.hudElapsedMs += Math.max(delta, 0);
    if (this.hudElapsedMs >= 100) {
      this.hudElapsedMs = 0;
      if (this.skillTiming.casting || this.skillTiming.cooldowns.size) this.emitBattleHud();
    }
  }

  private emitBattleHud(): void {
    if (!this.context) return;
    const skills: BattleHudView['skills'] = (Object.keys(baseSkillIds) as SkillAction[]).map((action, index) => {
      const id = this.equippedSkills[action];
      const skill = this.skillCatalog.get(id);
      return { slot: (index + 1) as 1 | 2 | 3, id,
        cooldownMs: Math.ceil(this.skillTiming.cooldowns.get(id) ?? 0),
        cooldownDurationMs: skill?.cooldownMs ?? 0,
        castingMs: this.skillTiming.casting?.skillId === id
          ? Math.ceil(this.skillTiming.casting.remainingMs) : 0 };
    });
    this.bridge.emitEvent({ type: 'battle-hud', sceneId: BATTLE_SCENE_ID, view: {
      player: { ...this.playerHealth, level: this.playerLevel, formId: this.visibleForm },
      enemy: { id: this.context.enemyIds[0], ...this.enemyHealth, bossPhase: this.bossPhase }, skills,
    } });
  }

  private applyForm(formId: FormId): void {
    const [one, two, three] = skillsForForm(formId);
    this.equippedSkills = { skillOne: one, skillTwo: two, skillThree: three };
    this.skillTiming.casting = null;
    this.player?.setFillStyle(formId === 'greymon' ? 0xe36e46 : 0xe8b75a);
    if (this.playerVisual) {
      const sheet = partnerSpriteSheets[formId];
      const walkSheet = fieldWalkSpriteSheets[formId];
      this.playerVisual.setTexture(walkSheet.key,
        fieldWalkFrame(this.playerWalk.direction, 0))
        .setOrigin(sheet.footPivot.x / sheet.frameWidth, sheet.footPivot.y / sheet.frameHeight)
        .setScale(battleDigimonScale[formId]).setAlpha(1);
    }
    if (formId !== this.visibleForm) this.playerHealth = rescaleHealthForForm(this.playerHealth, this.playerLevel, formId);
    this.visibleForm = formId;
    this.emitBattleHud();
  }

  private clearEvolution(): void {
    this.evolutionSequence?.dispose();
    this.evolutionSequence = null;
    this.evolutionSound?.stop();
    this.evolutionSound?.destroy();
    this.evolutionSound = null;
  }

  private pauseEvolutionSound(): void { this.evolutionSound?.pause(); }

  private resumeEvolutionSound(): void { this.evolutionSound?.resume(); }

  private syncCompanionVisuals(): void {
    for (const companion of this.companions) {
      const dx = companion.sprite.x - companion.visual.x;
      const dy = companion.sprite.y + 7 - companion.visual.y;
      companion.visual.setPosition(companion.sprite.x, companion.sprite.y + 7);
      if (Math.abs(dx) + Math.abs(dy) > 0.5) companion.visual.setFrame(digimonSpriteFrame(
        Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'));
      companion.visual.setTint(companion.hitWindow.invulnerableMs > 0 ? 0xffcf74 : 0xffffff);
    }
  }

  private emitCompanionHealth(): void {
    this.bridge.emitEvent({ type: 'companion-health', sceneId: BATTLE_SCENE_ID,
      members: this.companions.map(({ roleId, health, level, formId, affinity }) => ({ roleId,
        current: health.current, max: health.max, level, formId, affinity })) });
  }

  private launchPlayerProjectile(attack: number, speed: number, range: number,
    effectId: BattleEffectId): void {
    if (!this.player || !this.fx) return;
    const x = this.player.x + this.aimDirection.x * 18;
    const y = this.player.y - (effectId === 'mega-flame' ? 44 : 22) + this.aimDirection.y * 18;
    const direction = { ...this.aimDirection };
    const state: ProjectileState = { x, y, direction, age: 0 };
    this.projectiles.push({ state, attack, speed,
      maxAgeMs: range / speed * 1000, effectId,
      sprite: this.fx.projectile(effectId, state.x, state.y, Math.atan2(direction.y, direction.x)) });
  }

  private clearProjectiles(): void {
    for (const projectile of [...this.projectiles, ...this.companionProjectiles, ...this.enemyProjectiles]) {
      projectile.sprite.destroy();
    }
    this.projectiles = [];
    this.companionProjectiles = [];
    this.enemyProjectiles = [];
  }

  private applyEnemyDamage(attack: number, source: 'player' | 'companion' = 'player',
    effectId: BattleEffectId = 'impact-flash'): void {
    if (this.outcome) return;
    const previous = this.enemyHealth.current;
    this.enemyHealth = applyDamage(this.enemyHealth,
      calculateDamage(attack + (source === 'player' ? this.playerAttackBonus : 0), 2,
        source === 'player' ? this.damageMultiplier : 1));
    this.enemy?.setFillStyle(0xf7bb5a);
    const dealt = previous - this.enemyHealth.current;
    if (dealt > 0 && this.enemy) {
      this.fx?.flash(effectId, this.enemy.x, this.enemy.y - (this.bossPhase ? 30 : 10), 'impact');
      this.fx?.number(`-${dealt}`, this.enemy.x, this.enemy.y - (this.bossPhase ? 60 : 29));
      this.cameras.main.shake(effectId === 'mega-flame' ? 150 : 80,
        effectId === 'mega-flame' ? 0.004 : 0.002);
    }
    if (this.bossPhase) {
      const next = phaseForHealth(this.enemyHealth.current, this.enemyHealth.max);
      if (next !== this.bossPhase) {
        this.bossPhase = next;
        this.bridge.emitEvent({ type: 'boss-phase', sceneId: BATTLE_SCENE_ID, phase: next });
        if (next === 2 && this.enemyHealth.current > 0 && !this.crisisSeen
          && this.context?.playerPartnerId === 'agumon') {
          this.crisisSeen = true;
          this.crisisPending = true;
          this.bridge.emitEvent({ type: 'boss-crisis', sceneId: BATTLE_SCENE_ID });
        }
      }
    }
    this.emitBattleHud();
    this.finishIfNeeded();
  }

  private finishIfNeeded(): void {
    if (this.outcome || !this.context) return;
    const outcome = decideBattleOutcome(this.playerHealth, this.enemyHealth);
    if (!outcome) return;
    this.outcome = outcome;
    this.rangeIndicator?.clear();
    this.castMotion.clear();
    if (outcome === 'victory') {
      this.fx?.flash('impact-flash', this.enemy?.x ?? 460, this.enemy?.y ?? 180, 'impact');
      this.enemyVisual?.setVisible(false);
      this.warningVisual?.setVisible(false);
      this.bossWarningVisual?.clear();
    }
    this.bridge.emitEvent({ type: 'battle-ended', sceneId: BATTLE_SCENE_ID,
      encounterId: this.context.encounterId, outcome });
  }

  private rotateBossAim(direction: AimDirection, angle: number): AimDirection {
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    return { x: direction.x * cosine - direction.y * sine,
      y: direction.x * sine + direction.y * cosine };
  }

  private bindSkillKeys(): void {
    for (const key of Object.values(this.skillKeys)) this.input.keyboard?.removeKey(key, true, true);
    for (const key of Object.values(this.formKeys)) this.input.keyboard?.removeKey(key, true, true);
    if (this.basicAttackKey) this.input.keyboard?.removeKey(this.basicAttackKey, true, true);
    if (this.secondaryAttackKey) this.input.keyboard?.removeKey(this.secondaryAttackKey, true, true);
    if (this.dodgeKey) this.input.keyboard?.removeKey(this.dodgeKey, true, true);
    this.skillKeys = {};
    this.skillWasDown = {};
    this.attackWasDown = false;
    this.secondaryWasDown = false;
    this.formKeys = {};
    this.formWasDown = {};
    const basicAttack = this.bindings.basicAttack.find((entry) => entry.device === 'keyboard');
    this.basicAttackKey = basicAttack && this.input.keyboard
      ? this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[basicAttack.key]) : null;
    const secondaryAttack = this.bindings.secondaryAttack.find((entry) => entry.device === 'keyboard');
    this.secondaryAttackKey = secondaryAttack && this.input.keyboard
      ? this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[secondaryAttack.key]) : null;
    for (const action of Object.keys(baseSkillIds) as SkillAction[]) {
      const binding = this.bindings[action].find((entry) => entry.device === 'keyboard');
      if (binding && this.input.keyboard) {
        this.skillKeys[action] = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[binding.key]);
      }
    }
    for (const action of ['evolve', 'devolve'] as const) {
      const binding = this.bindings[action].find((entry) => entry.device === 'keyboard');
      if (binding && this.input.keyboard) {
        this.formKeys[action] = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[binding.key]);
      }
    }
    const dodgeBinding = this.bindings.dodge.find((entry) => entry.device === 'keyboard');
    this.dodgeKey = dodgeBinding && this.input.keyboard
      ? this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[dodgeBinding.key]) : null;
    this.dodgeWasDown = false;
  }

  private clearReferences(): void {
    this.clearProjectiles();
    this.fx?.dispose();
    this.fx = null;
    this.rangeIndicator?.dispose();
    this.rangeIndicator = null;
    this.castMotion.clear();
    this.clearEvolution();
    this.unsubscribeCommand?.();
    this.unsubscribeCommand = null;
    this.movementInput?.dispose();
    for (const key of Object.values(this.skillKeys)) this.input.keyboard?.removeKey(key, true, true);
    for (const key of Object.values(this.formKeys)) this.input.keyboard?.removeKey(key, true, true);
    if (this.basicAttackKey) this.input.keyboard?.removeKey(this.basicAttackKey, true, true);
    if (this.secondaryAttackKey) this.input.keyboard?.removeKey(this.secondaryAttackKey, true, true);
    this.basicAttackKey = null;
    this.secondaryAttackKey = null;
    if (this.dodgeKey) this.input.keyboard?.removeKey(this.dodgeKey, true, true);
    this.dodgeKey = null;
    this.skillKeys = {};
    this.skillWasDown = {};
    this.formKeys = {};
    this.formWasDown = {};
    this.skillTiming = { cooldowns: new Map(), casting: null };
    this.movementInput = null;
    this.player = null;
    this.playerVisual = null;
    this.playerShadow = null;
    this.enemy = null;
    this.enemyVisual = null;
    this.companions = [];
    this.focusTargetId = null;
    this.companionOrder = 'auto';
    this.warningVisual = null;
    this.bossWarningVisual = null;
    this.crisisPending = false;
    this.crisisSeen = false;
    this.bossMotionMs = 0;
    this.hudElapsedMs = 0;
    this.events.off(Phaser.Scenes.Events.SHUTDOWN, this.clearReferences, this);
    this.events.off(Phaser.Scenes.Events.DESTROY, this.clearReferences, this);
    this.events.off(Phaser.Scenes.Events.PAUSE, this.pauseEvolutionSound, this);
    this.events.off(Phaser.Scenes.Events.RESUME, this.resumeEvolutionSound, this);
  }
}

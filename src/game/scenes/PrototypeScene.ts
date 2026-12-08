import Phaser from 'phaser';
import type { BindingMap } from '../../domain/keyBindings';
import { resolveActiveTeams, roleTeams, type PartnerId } from '../../domain/characterResolver';
import { PROTOTYPE_SCENE_ID, type GameBridge, type GameCommand } from '../gameBridge';
import { createMovementInput, type MovementInput } from '../systems/movementInput';
import { movePlayer } from '../systems/playerMovement';
import { updateMonsterPatrol, type MonsterPatrol } from '../systems/monsterPatrol';
import { bossEncounterAvailable } from '../../domain/bossEncounter';
import { findEncounter } from '../systems/encounterContact';
import { createFieldSnapshot, type FieldSnapshot } from '../../domain/fieldSnapshot';
import { createBattleContext } from '../../domain/battleContext';
import type { Difficulty } from '../../domain/difficulty';
import { BATTLE_SCENE_ID } from '../gameBridge';
import { advanceWaterAnimation, type WaterAnimationState } from '../systems/waterAnimation';
import { updateAmbientParticles, type AmbientParticle } from '../systems/ambientParticles';
import { advanceStoryActorMovement } from '../systems/storyActorMovement';
import { items, type ItemId } from '../../data/items';
import type { CheckpointId } from '../../data/checkpoints';
import { resolveCheckpoint } from '../../domain/checkpoint';
import { resolveCompanionCandidates } from '../../domain/companionTeams';
import { advanceFieldCompanion, hasCompanionClearance } from '../systems/fieldCompanionFollow';
import { followFieldTrail, type TrailPoint } from '../systems/fieldTrailFollow';
import type { CompanionRoleId } from '../../data/companionTeams';
import { campPrologueCues, resolveSummerCampRoute } from '../../data/summerCamp';
import { digimonSpriteFrame, digimonSpriteSheets, fieldDigimonScale,
  fieldWalkSpriteSheets } from '../../data/digimonSprites';
import { encounters } from '../../data/encounters';
import { explorerAnimation, explorerIdleFrame, explorerWalkFrames } from '../../data/explorerAnimation';
import { fieldLandmarks, type FieldLandmarkId } from '../../data/fieldLandmarks';
import { fieldBackgrounds } from '../../data/fieldBackgrounds';
import { childNpcArt, childNpcSprite } from '../../data/childNpcArt';
import { playerRoleSprite } from '../../data/playerRoleArt';
import type { RoleId } from '../../domain/dialogue';
import { advanceFieldWalk, type FieldWalkState } from '../systems/fieldWalkCycle';

const environmentObjectFrames = { tree: 0, bush: 4, rock: 8, grass: 12,
  flower: 16, reeds: 20, stump: 24, shells: 28 } as const;

export class PrototypeScene extends Phaser.Scene {
  private mapId: FieldSnapshot['mapId'] = 'sample-field';
  private spawn = { x: 320, y: 180 };
  private actor: Phaser.GameObjects.Sprite | null = null;
  private actorShadow: Phaser.GameObjects.Ellipse | null = null;
  private partnerFollower: { x: number; y: number; sprite: Phaser.GameObjects.Image;
    walk: FieldWalkState;
    shadow: Phaser.GameObjects.Ellipse } | null = null;
  private partnerTrail: TrailPoint[] = [];
  private collisionLayer: Phaser.Tilemaps.TilemapLayer | null = null;
  private waterLayer: Phaser.Tilemaps.TilemapLayer | null = null;
  private waterState: WaterAnimationState = { elapsed: 0, frame: 2 };
  private ambientParticles: Array<{ state: AmbientParticle; sprite: Phaser.GameObjects.Rectangle }> = [];
  private campBackground: Phaser.GameObjects.Image | null = null;
  private forestForeground: Array<{ image: Phaser.GameObjects.Image;
    shape: Phaser.GameObjects.Graphics; mask: Phaser.Display.Masks.GeometryMask }> = [];
  private forestWater: Phaser.GameObjects.Graphics | null = null;
  private forestWaterGlints: Array<{ x: number; y: number }> = [];
  private forestWaterElapsed = 0;
  private forestWaterFrame = -1;
  private campRift: Phaser.GameObjects.Image | null = null;
  private campPrompt: Phaser.GameObjects.Text | null = null;
  private campSnow: Array<{ sprite: Phaser.GameObjects.Rectangle; x: number; y: number }> = [];
  private campWeatherMs = 0;
  private campStage: 'snow' | 'aurora' | 'crossing' | 'done' = 'done';
  private exits: Phaser.Types.Tilemaps.TiledObject[] = [];
  private landmarks: Array<{ id: FieldLandmarkId; x: number; y: number }> = [];
  private npcs: Array<{ roleId: string; x: number; y: number;
    sprite: Phaser.GameObjects.Sprite; walk: FieldWalkState;
    target: { x: number; y: number } | null }> = [];
  private fieldItems: Array<{ id: ItemId; x: number; y: number; sprite: Phaser.GameObjects.Image }> = [];
  private followers: Array<{ roleId: CompanionRoleId; x: number; y: number;
    sprite: Phaser.GameObjects.Image; walk: FieldWalkState }> = [];
  private playerEventTarget: { x: number; y: number } | null = null;
  private cameraCueTimer: Phaser.Time.TimerEvent | null = null;
  private transitionTimer: Phaser.Time.TimerEvent | null = null;
  private monsters: Array<{ id: string; y: number; patrol: MonsterPatrol; sprite: Phaser.GameObjects.Image;
    walk: FieldWalkState }> = [];
  private encounterCooldowns = new Map<string, number>();
  private interactKey: Phaser.Input.Keyboard.Key | null = null;
  private interactionWasDown = false;
  private dialogueActive = false;
  private worldSize = { width: 960, height: 640 };
  private facing: 'down' | 'up' | 'left' | 'right' = 'down';
  private playerRoleId: RoleId = 'courage';
  private movementInput: MovementInput | null = null;
  private unsubscribeCommand: (() => void) | null = null;

  constructor(private readonly bridge: GameBridge, private bindings: BindingMap,
    private readonly getDifficulty: () => Difficulty = () => 'normal',
    private readonly getPartnerId: () => PartnerId = () => 'agumon',
    private readonly hasItem: (itemId: ItemId) => boolean = () => false,
    private readonly getCheckpointId: () => CheckpointId | null = () => null,
    private readonly getStartMap: () => FieldSnapshot['mapId'] = () => 'sample-field',
    private readonly hasStoryFlag: (flag: string) => boolean = () => false) {
    super(PROTOTYPE_SCENE_ID);
  }

  init(data?: { mapId?: string; spawnX?: number; spawnY?: number }): void {
    const checkpoint = data?.mapId ? null : resolveCheckpoint(this.getCheckpointId());
    const requested = data?.mapId;
    this.mapId = requested === 'summer-camp' || requested === 'sample-field' || requested === 'sample-grove'
      ? requested : checkpoint?.mapId ?? this.getStartMap();
    this.spawn = {
      x: typeof data?.spawnX === 'number' && Number.isFinite(data.spawnX) ? data.spawnX
        : checkpoint?.x ?? (this.mapId === 'summer-camp' ? 400 : 320),
      y: typeof data?.spawnY === 'number' && Number.isFinite(data.spawnY) ? data.spawnY
        : checkpoint?.y ?? (this.mapId === 'summer-camp' ? 368 : 180),
    };
  }

  preload(): void {
    this.load.tilemapTiledJSON('sample-field', 'assets/maps/sample-field.json');
    this.load.tilemapTiledJSON('sample-grove', 'assets/maps/sample-grove.json');
    this.load.tilemapTiledJSON('summer-camp', 'assets/maps/summer-camp.json');
    this.load.image('field-tiles', 'assets/tiles/environment-ground-32.png');
    for (const background of Object.values(fieldBackgrounds))
      this.load.image(background.key, background.path);
    this.load.image('summer-camp-aurora', 'assets/backgrounds/summer-camp-aurora-v1.png');
    this.load.image('summer-camp-rift', 'assets/effects/camp-rift-v1.png');
    for (const item of Object.values(items)) this.load.svg(item.artKey, item.artPath);
    this.load.spritesheet('environment-objects', 'assets/tiles/environment-objects-32.png',
      { frameWidth: 32, frameHeight: 32 });
    for (const team of roleTeams) {
      const sprite = childNpcSprite(team.roleId);
      this.load.spritesheet(sprite.key, sprite.path,
        { frameWidth: childNpcArt.frameWidth, frameHeight: childNpcArt.frameHeight });
    }
    for (const team of roleTeams) {
      const sprite = playerRoleSprite(team.roleId);
      this.load.spritesheet(sprite.key, sprite.path,
        { frameWidth: explorerAnimation.frameWidth, frameHeight: explorerAnimation.frameHeight });
    }
    for (const sheet of Object.values(digimonSpriteSheets)) {
      this.load.spritesheet(sheet.key, sheet.path,
        { frameWidth: sheet.frameWidth, frameHeight: sheet.frameHeight });
    }
    for (const sheet of Object.values(fieldWalkSpriteSheets))
      this.load.spritesheet(sheet.key, sheet.path,
        { frameWidth: sheet.frameWidth, frameHeight: sheet.frameHeight });
  }

  create(): void {
    this.dialogueActive = false;
    this.followers = [];
    this.partnerFollower = null;
    this.partnerTrail = [];
    this.playerEventTarget = null;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.clearSceneReferences, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.clearSceneReferences, this);

    const map = this.make.tilemap({ key: this.mapId });
    const tiles = map.addTilesetImage('field-tiles', 'field-tiles');
    const groundLayer = tiles && map.createLayer('ground', tiles);
    if (!groundLayer) {
      throw new Error('Sample field map is missing the ground layer or tileset');
    }
    groundLayer.visible = this.mapId === 'sample-field' || this.mapId === 'sample-grove';
    if (groundLayer.visible) groundLayer.setAlpha?.(this.mapId === 'sample-grove' ? 0.28 : 0.4);
    const background = fieldBackgrounds[this.mapId];
    this.campBackground = this.add.image(background.x, background.y, background.key).setDepth(-1);
    this.forestForeground = [];
    this.forestWater = null;
    this.forestWaterElapsed = 0;
    this.forestWaterFrame = -1;
    this.forestWaterGlints = [];
    this.campRift = this.mapId === 'summer-camp'
      ? this.add.image(400, 150, 'summer-camp-rift').setScale(0.75).setDepth(190).setAlpha(0)
      : null;
    this.campPrompt = this.mapId === 'summer-camp'
      ? this.add.text(400, 190, '', { fontFamily: 'system-ui, sans-serif', fontSize: '11px',
        color: '#fff4c8', backgroundColor: '#17352fe8', padding: { x: 9, y: 5 }, align: 'center' })
        .setOrigin(0.5).setDepth(220).setVisible(false)
      : null;
    this.campSnow = this.mapId === 'summer-camp' ? Array.from({ length: 18 }, (_, index) => {
      const x = 28 + (index * 137) % 710;
      const y = 25 + (index * 89) % 460;
      return { x, y, sprite: this.add.rectangle(x, y, index % 3 === 0 ? 3 : 2, 2,
        0xf4fcff, 0.75).setDepth(210) };
    }) : [];
    this.campWeatherMs = 0;
    this.syncPrologueVisuals();
    this.waterLayer = map.createLayer('water', tiles);
    if (!this.waterLayer) throw new Error('Sample field map is missing the water layer');
    this.waterLayer.visible = this.mapId === 'sample-field';
    if (this.waterLayer.visible) this.waterLayer.setAlpha?.(0.56);
    this.waterState = { elapsed: 0, frame: 2 };
    this.ambientParticles = this.mapId === 'sample-field' ? Array.from({ length: 6 }, (_, index) => {
      const x = 82 + (index % 3) * 35;
      const y = 92 + Math.floor(index / 3) * 38;
      const sprite = this.add.rectangle(x, y, 2, 2, 0xaee4d4, 0.7).setDepth(1);
      return { state: { originX: x, originY: y, x, y, age: index * 170 }, sprite };
    }) : [];
    this.collisionLayer = map.createLayer('collision', tiles);
    if (!this.collisionLayer) throw new Error('Sample field map is missing the collision layer');
    this.collisionLayer.visible = false;
    this.worldSize = { width: map.widthInPixels, height: map.heightInPixels };
    this.spawn = this.findWalkableSpawn(this.spawn);
    const foreground = map.getObjectLayer('foreground');
    if (!foreground) throw new Error('Sample field map is missing the foreground layer');
    if (this.mapId === 'sample-grove') {
      this.forestForeground = foreground.objects.flatMap((object) => {
        if (object.type !== 'canopy' || !object.width || !object.height) return [];
        const depth = object.properties?.find((property: { name: string; value: unknown }) =>
          property.name === 'depth')?.value;
        if (typeof depth !== 'number') return [];
        const shape = this.make.graphics({}, false).fillStyle(0xffffff);
        const left = Math.floor((object.x ?? 0) / 32);
        const top = Math.floor((object.y ?? 0) / 32);
        const right = Math.ceil(((object.x ?? 0) + object.width) / 32);
        const bottom = Math.ceil(((object.y ?? 0) + object.height) / 32);
        for (let row = top; row < bottom; row += 1) for (let column = left; column < right; column += 1) {
          if (this.collisionLayer?.getTileAtWorldXY(column * 32 + 16, row * 32 + 16)?.index === 2)
            shape.fillRect(column * 32, row * 32, 32, 32);
        }
        const mask = shape.createGeometryMask();
        const image = this.add.image(background.x, background.y, background.key)
          .setDepth(depth).setMask(mask);
        return [{ image, shape, mask }];
      });
      this.forestWater = this.add.graphics().setDepth(0);
    }
    const triggers = map.getObjectLayer('triggers');
    if (!triggers) throw new Error('Sample field map is missing the triggers layer');
    this.exits = triggers.objects.filter((object) => object.type === 'exit');
    this.landmarks = triggers.objects.flatMap((object) => {
      if (object.type !== 'landmark') return [];
      const id = object.properties?.find((property: { name: string; value: unknown }) =>
        property.name === 'landmarkId')?.value;
      if (typeof id !== 'string' || !Object.hasOwn(fieldLandmarks, id)) return [];
      return [{ id: id as FieldLandmarkId,
        x: (object.x ?? 0) + (object.width ?? 0) / 2,
        y: (object.y ?? 0) + (object.height ?? 0) / 2 }];
    });
    const actors = map.getObjectLayer('actors');
    if (!actors) throw new Error('Sample field map is missing the actors layer');
    const activeRoles: Set<string> = new Set(this.mapId === 'summer-camp'
      ? resolveSummerCampRoute(this.getPartnerId()).npcRoleIds
      : resolveActiveTeams(this.getPartnerId(), new Set(roleTeams.map((team) => team.roleId)))
        .npcTeams.map((team) => team.roleId));
    this.npcs = actors.objects.flatMap((object) => {
      const roleId = object.properties?.find((property: { name: string; value: unknown }) => property.name === 'roleId')?.value;
      if (typeof roleId !== 'string' || !activeRoles.has(roleId)
        || !roleTeams.some((team) => team.roleId === roleId)) return [];
      const x = (object.x ?? 0) + (object.width ?? 0) / 2;
      const y = (object.y ?? 0) + (object.height ?? 0);
      const sprite = this.add.sprite(x, y, childNpcSprite(roleId as RoleId).key, explorerIdleFrame('down'))
        .setOrigin(childNpcArt.footPivot.x / childNpcArt.frameWidth,
          childNpcArt.footPivot.y / childNpcArt.frameHeight).setScale(0.94).setDepth(y);
      return [{ roleId, x, y, sprite, walk: { direction: 'down' as const, elapsedMs: 0 }, target: null }];
    });
    this.fieldItems = (Object.values(items) as Array<typeof items[ItemId]>)
      .filter((item) => item.mapId === this.mapId && !this.hasItem(item.id))
      .map((item) => ({ ...item, sprite: this.add.image(item.x, item.y, item.artKey)
        .setScale(0.75).setDepth(item.y) }));
    const monsterLayer = map.getObjectLayer('monsters');
    if (!monsterLayer) throw new Error('Sample field map is missing the monsters layer');
    const lighting = map.getObjectLayer('lighting');
    if (!lighting) throw new Error('Sample field map is missing the lighting layer');
    for (const object of lighting.objects) {
      if (this.mapId === 'sample-grove' && object.type === 'water-glint') {
        this.forestWaterGlints.push({ x: object.x ?? 0, y: object.y ?? 0 });
        continue;
      }
      const radius = object.properties?.find((property: { name: string; value: unknown }) => property.name === 'radius')?.value;
      if (typeof radius !== 'number' || radius <= 0) continue;
      this.add.ellipse(object.x ?? 0, object.y ?? 0, radius * 2, radius * 2, 0xffe8ae, 0.12).setDepth(0.5);
    }
    this.monsters = monsterLayer.objects.flatMap((object) => {
      const property = (name: string): unknown => object.properties?.find((entry: { name: string; value: unknown }) => entry.name === name)?.value;
      const id = property('monsterId');
      const minX = property('minX');
      const maxX = property('maxX');
      const speed = property('speed');
      if (typeof id !== 'string' || typeof minX !== 'number' || typeof maxX !== 'number'
        || typeof speed !== 'number' || minX >= maxX || speed <= 0) return [];
      const y = (object.y ?? 0) + (object.height ?? 0) / 2;
      const enemyId = encounters[id as keyof typeof encounters]?.enemyId;
      if (!enemyId) return [];
      const sheet = digimonSpriteSheets[enemyId];
      const walkSheet = enemyId === 'roamer' ? fieldWalkSpriteSheets.roamer : null;
      const sprite = this.add.image(object.x ?? minX, y, walkSheet?.key ?? sheet.key,
        walkSheet ? 12 : digimonSpriteFrame('right'))
        .setOrigin(sheet.footPivot.x / sheet.frameWidth, sheet.footPivot.y / sheet.frameHeight)
        .setScale(fieldDigimonScale[enemyId])
        .setDepth(y + 14);
      return [{ id, y, patrol: { x: object.x ?? minX, minX, maxX, speed, direction: 1 as const }, sprite,
        walk: { direction: 'right' as const, elapsedMs: 0 } }];
    });
    for (const object of foreground.objects) {
      if (object.type === 'canopy') continue;
      // Camp and meadow props are baked into their painted backgrounds.
      if (this.mapId === 'summer-camp' || this.mapId === 'sample-field') continue;
      const width = object.width ?? 0;
      const height = object.height ?? 0;
      if (width <= 0 || height <= 0) continue;
      const environmentId = object.properties?.find((entry: { name: string; value: unknown }) =>
        entry.name === 'objectId')?.value;
      if (object.type === 'environment-object' && typeof environmentId === 'string'
        && Object.hasOwn(environmentObjectFrames, environmentId)) {
        const variant = object.properties?.find((entry: { name: string; value: unknown }) =>
          entry.name === 'variant')?.value;
        const frameOffset = typeof variant === 'number' && Number.isInteger(variant)
          && variant >= 0 && variant < 4 ? variant : 0;
        this.add.sprite(object.x! + width / 2, object.y! + height - 16, 'environment-objects',
          environmentObjectFrames[environmentId as keyof typeof environmentObjectFrames] + frameOffset)
          .setDepth(object.y! + height);
        continue;
      }
      if (object.name === 'stone-pillar') {
        this.add.sprite(object.x! + width / 2, object.y! + height - 16, 'environment-objects', 8)
          .setDepth(object.y! + height);
        continue;
      }
      this.add.rectangle(object.x! + width / 2, object.y! + height / 2, width, height, 0x77877a)
        .setDepth(object.y! + height);
    }
    this.playerRoleId = resolveActiveTeams(this.getPartnerId(),
      new Set(roleTeams.map((team) => team.roleId))).playerTeam.roleId;
    const playerSprite = playerRoleSprite(this.playerRoleId);
    explorerAnimation.directionOrder.forEach((direction) => {
      const key = `${playerSprite.key}-walk-${direction}`;
      if (!this.anims.exists(key)) {
        this.anims.create({ key, frames: this.anims.generateFrameNumbers(playerSprite.key,
          explorerWalkFrames(direction)), frameRate: 7, repeat: -1 });
      }
    });
    this.facing = 'down';
    this.actor = this.add.sprite(this.spawn.x, this.spawn.y, playerSprite.key, explorerIdleFrame('down'))
      .setOrigin(explorerAnimation.footPivot.x / explorerAnimation.frameWidth,
        explorerAnimation.footPivot.y / explorerAnimation.frameHeight).setScale(0.94);
    this.actorShadow = this.add.ellipse(this.actor.x, this.actor.y + 2, 18, 5, 0x12291f, 0.55)
      .setScale(0.94).setDepth(this.actor.y + 13);
    this.actor.setDepth(this.actor.y + 14);
    const sheet = digimonSpriteSheets[this.getPartnerId()];
    const walkSheet = fieldWalkSpriteSheets[this.getPartnerId()];
    const x = this.actor.x;
    const y = this.actor.y - 56;
    const shadow = this.add.ellipse(x, y + 2, 26, 5, 0x12291f, 0.55)
      .setScale(fieldDigimonScale[this.getPartnerId()]).setDepth(y + 13);
    const sprite = this.add.image(x, y, walkSheet.key, 0)
      .setOrigin(sheet.footPivot.x / sheet.frameWidth, sheet.footPivot.y / sheet.frameHeight)
      .setScale(fieldDigimonScale[this.getPartnerId()])
      .setDepth(y + 14);
    this.partnerFollower = { x, y, sprite, shadow,
      walk: { direction: 'down', elapsedMs: 0 } };
    this.partnerTrail = [{ x, y }, { x: this.actor.x, y: this.actor.y }];
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.startFollow(this.actor);
    this.movementInput = createMovementInput(this.input.keyboard, this.bindings);
    this.bindInteractionKey();
    this.unsubscribeCommand?.();
    this.unsubscribeCommand = this.bridge.onCommand((command) => this.handleCommand(command));
    this.bridge.emitEvent({ type: 'scene-ready', sceneId: PROTOTYPE_SCENE_ID });
    this.bridge.emitEvent({ type: 'map-entered', sceneId: PROTOTYPE_SCENE_ID, mapId: this.mapId });
  }

  update(_time: number, delta: number): void {
    if (this.forestWater) {
      this.forestWaterElapsed += Math.min(Math.max(delta, 0), 50);
      const frame = Math.floor(this.forestWaterElapsed / 120);
      if (frame !== this.forestWaterFrame) {
        this.forestWaterFrame = frame;
        this.forestWater.clear();
        for (const [index, glint] of this.forestWaterGlints.entries()) {
          const drift = Math.round(Math.sin(frame * 0.38 + index * 1.7) * 3);
          const alpha = 0.14 + (Math.sin(frame * 0.4 + index) + 1) * 0.08;
          this.forestWater.fillStyle(0xe2fff3, alpha)
            .fillRect(glint.x + drift, glint.y, 10, 2)
            .fillRect(glint.x + drift + 3, glint.y + 3, 6, 1);
        }
      }
    }
    this.campWeatherMs += Math.min(Math.max(delta, 0), 50);
    if (this.campStage === 'snow') for (const flake of this.campSnow) {
      flake.sprite.x = flake.x + Math.sin(this.campWeatherMs / 420 + flake.x) * 5;
      flake.sprite.y = (flake.y + this.campWeatherMs / 18) % 512;
    }
    if (this.campRift && (this.campStage === 'crossing' || this.campStage === 'done'))
      this.campRift.setAlpha(0.8 + Math.sin(this.campWeatherMs / 270) * 0.12);
    updateAmbientParticles(this.ambientParticles.map((particle) => particle.state), delta);
    for (const particle of this.ambientParticles) {
      particle.sprite.x = particle.state.x;
      particle.sprite.y = particle.state.y;
    }
    const actor = this.actor;
    const input = this.movementInput;
    if (!actor || !input) return;
    if (this.dialogueActive) return;

    let movement = { x: 0, y: 0 };
    if (this.playerEventTarget) {
      const result = advanceStoryActorMovement(actor, this.playerEventTarget, delta,
        (x, y) => this.canOccupy(x, y));
      if (result !== 'moving') this.playerEventTarget = null;
    } else movement = movePlayer(actor, input, delta, (x, y) => this.canOccupy(x, y), this.worldSize);
    const previousWaterFrame = this.waterState.frame;
    if (advanceWaterAnimation(this.waterState, delta)) {
      const regionFirstGid = this.mapId === 'sample-field' ? 49 : 1;
      this.waterLayer?.replaceByIndex(regionFirstGid + previousWaterFrame, regionFirstGid + this.waterState.frame);
    }
    actor.setDepth(actor.y + 14);
    if (this.actorShadow) {
      this.actorShadow.x = actor.x;
      this.actorShadow.y = actor.y + 2;
      this.actorShadow.setDepth(actor.y + 13);
    }
    if (movement.x || movement.y) {
      this.facing = Math.abs(movement.x) > Math.abs(movement.y)
        ? movement.x > 0 ? 'right' : 'left'
        : movement.y > 0 ? 'down' : 'up';
    }
    for (const npc of this.npcs) {
      if (!npc.target) continue;
      const oldX = npc.x;
      const oldY = npc.y;
      const result = advanceStoryActorMovement(npc, npc.target, delta,
        (x, y) => this.canOccupy(x, y));
      npc.sprite.x = npc.x;
      npc.sprite.y = npc.y;
      npc.sprite.setDepth(npc.y);
      npc.sprite.setFrame(advanceFieldWalk(npc.walk, npc.x - oldX, npc.y - oldY, delta));
      if (result !== 'moving') {
        npc.target = null;
        npc.sprite.setFrame(advanceFieldWalk(npc.walk, 0, 0, delta));
      }
    }
    const partner = this.partnerFollower;
    if (partner) {
      const oldX = partner.x;
      const oldY = partner.y;
      const target = followFieldTrail(this.partnerTrail, actor, 56);
      if (this.canOccupy(target.x, target.y)) {
        partner.x = target.x;
        partner.y = target.y;
      }
      partner.sprite.setPosition(partner.x, partner.y).setDepth(partner.y + 14);
      partner.shadow.setPosition(partner.x, partner.y + 2).setDepth(partner.y + 13);
      const dx = partner.x - oldX;
      const dy = partner.y - oldY;
      partner.sprite.setFrame(advanceFieldWalk(partner.walk, dx, dy, delta));
    }
    let leader: { x: number; y: number } = partner ?? actor;
    for (const follower of this.followers) {
      const oldX = follower.x;
      const oldY = follower.y;
      advanceFieldCompanion(follower, leader, delta, (x, y) => this.canOccupy(x, y)
        && hasCompanionClearance(x, y, [actor, ...(partner ? [partner] : []),
          ...this.followers.filter((other) => other !== follower)]), 160, 50);
      follower.sprite.x = follower.x;
      follower.sprite.y = follower.y;
      follower.sprite.setDepth(follower.y + 14);
      const dx = follower.x - oldX;
      const dy = follower.y - oldY;
      follower.sprite.setFrame(advanceFieldWalk(follower.walk, dx, dy, delta));
      leader = follower;
    }
    for (const monster of this.monsters) {
      const available = monster.id !== 'boss-001' || bossEncounterAvailable(new Set(
        ['roamer-defeated', 'grove-survey-complete', 'boss-defeated'].filter(this.hasStoryFlag)));
      monster.sprite.visible = available;
      if (!available) continue;
      const oldX = monster.patrol.x;
      updateMonsterPatrol(monster.patrol, delta);
      monster.sprite.x = monster.patrol.x;
      if (monster.id === 'roamer-001')
        monster.sprite.setFrame(advanceFieldWalk(monster.walk, monster.patrol.x - oldX, 0, delta));
      else monster.sprite.setFrame(digimonSpriteFrame(monster.patrol.x >= oldX ? 'right' : 'left'));
    }
    const encounterId = findEncounter(actor,
      this.monsters.filter((monster) => monster.sprite.visible)
        .map((monster) => ({ id: monster.id, x: monster.patrol.x, y: monster.y })),
      this.encounterCooldowns, delta);
    if (encounterId) {
      const snapshot = createFieldSnapshot(this.mapId, actor, this.facing,
        new Map(this.monsters.map((monster) => [monster.id, monster.patrol.x])), this.encounterCooldowns);
      this.bridge.emitEvent({ type: 'encounter', sceneId: PROTOTYPE_SCENE_ID, monsterId: encounterId, snapshot });
      this.scene.pause();
      this.scene.launch(BATTLE_SCENE_ID, createBattleContext(encounterId, this.getDifficulty(), snapshot,
        this.getPartnerId(), new Set(this.followers.map((follower) => follower.roleId))));
      return;
    }
    const interactionDown = this.interactKey?.isDown ?? false;
    if (interactionDown && !this.interactionWasDown) {
      if (this.mapId === 'summer-camp') {
        const cue = Object.entries(campPrologueCues).find(([id, point]) =>
          (id === 'sky-light' && this.campStage === 'aurora'
            || id === 'crossing' && this.campStage === 'crossing')
          && Math.hypot(point.x - actor.x, point.y - actor.y) <= point.radius);
        if (cue) {
          this.bridge.emitEvent({ type: 'prologue-cue', sceneId: PROTOTYPE_SCENE_ID,
            beatId: cue[0] as 'sky-light' | 'crossing' });
          this.interactionWasDown = true;
          return;
        }
      }
      const item = this.fieldItems.filter((candidate) =>
        Math.hypot(candidate.x - actor.x, candidate.y - actor.y) <= 48)
        .sort((a, b) => Math.hypot(a.x - actor.x, a.y - actor.y)
          - Math.hypot(b.x - actor.x, b.y - actor.y))[0];
      const nearby = this.npcs.filter((npc) => Math.hypot(npc.x - actor.x, npc.y - actor.y) <= 48)
        .sort((a, b) => Math.hypot(a.x - actor.x, a.y - actor.y)
          - Math.hypot(b.x - actor.x, b.y - actor.y))[0];
      if (item && (!nearby || Math.hypot(item.x - actor.x, item.y - actor.y)
        <= Math.hypot(nearby.x - actor.x, nearby.y - actor.y))) {
        this.bridge.emitEvent({ type: 'item-collected', sceneId: PROTOTYPE_SCENE_ID, itemId: item.id });
        item.sprite.destroy();
        this.fieldItems = this.fieldItems.filter((candidate) => candidate !== item);
        this.interactionWasDown = interactionDown;
        return;
      }
      if (nearby) this.bridge.emitEvent({ type: 'npc-interaction', sceneId: PROTOTYPE_SCENE_ID, roleId: nearby.roleId });
      else {
        const landmark = this.landmarks.find((entry) => Math.hypot(entry.x - actor.x, entry.y - actor.y) <= 48);
        if (landmark) this.bridge.emitEvent({ type: 'landmark-inspected', sceneId: PROTOTYPE_SCENE_ID,
          landmarkId: landmark.id });
      }
    }
    this.interactionWasDown = interactionDown;
    for (const exit of this.exits) {
      if (actor.x < (exit.x ?? 0) || actor.x >= (exit.x ?? 0) + (exit.width ?? 0)
        || actor.y < (exit.y ?? 0) || actor.y >= (exit.y ?? 0) + (exit.height ?? 0)) continue;
      const target = exit.properties?.find((property: { name: string; value: unknown }) => property.name === 'toMap')?.value;
      const spawnX = exit.properties?.find((property: { name: string; value: unknown }) => property.name === 'spawnX')?.value;
      const spawnY = exit.properties?.find((property: { name: string; value: unknown }) => property.name === 'spawnY')?.value;
      const requiredFlag = exit.properties?.find((property: { name: string; value: unknown }) => property.name === 'requiresFlag')?.value;
      if (typeof requiredFlag === 'string' && !this.hasStoryFlag(requiredFlag)) continue;
      if ((target === 'sample-field' || target === 'sample-grove')
        && typeof spawnX === 'number' && typeof spawnY === 'number') {
        this.exits = [];
        this.scene.restart({ mapId: target, spawnX, spawnY });
        return;
      }
    }
    if (movement.x || movement.y) {
      actor.anims.play(`${playerRoleSprite(this.playerRoleId).key}-walk-${this.facing}`, true);
    } else {
      actor.anims.stop();
      actor.setFrame(explorerIdleFrame(this.facing));
    }
  }

  private canOccupy(x: number, y: number): boolean {
    const layer = this.collisionLayer;
    if (!layer) return false;
    // A narrow, rounded foot area lets the character approach painted foliage edges
    // without allowing the body to pass through trunks or water.
    const footOffsets = this.mapId === 'sample-grove' ? [-6, 0, 6] : [-9, 9];
    const footDepths = this.mapId === 'sample-grove' ? [6, 12] : [5, 12];
    for (const offsetX of footOffsets) {
      for (const offsetY of footDepths) {
        // Tiled JSON stores the solid tile as GID 2. Phaser keeps that GID as Tile.index.
        if (layer.getTileAtWorldXY(x + offsetX, y + offsetY)?.index === 2) return false;
      }
    }
    return true;
  }

  private findWalkableSpawn(spawn: { x: number; y: number }): { x: number; y: number } {
    if (this.canOccupy(spawn.x, spawn.y)) return spawn;
    for (let radius = 8; radius <= 128; radius += 8) {
      for (const [dx, dy] of [[radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
        const x = spawn.x + dx;
        const y = spawn.y + dy;
        if (x < 12 || y < 14 || x > this.worldSize.width - 12
          || y > this.worldSize.height - 14) continue;
        if (this.canOccupy(x, y)) return { x, y };
      }
    }
    const entrance = this.mapId === 'summer-camp' ? { x: 400, y: 368 }
      : this.mapId === 'sample-field' ? { x: 336, y: 180 } : { x: 160, y: 180 };
    if (this.canOccupy(entrance.x, entrance.y)) return entrance;
    throw new Error(`No walkable entrance in ${this.mapId}`);
  }

  private handleCommand(command: GameCommand): void {
    if (command.sceneId !== PROTOTYPE_SCENE_ID) return;
    if (command.type === 'sync-field-companions') {
      const teams = this.mapId === 'summer-camp' ? []
        : resolveCompanionCandidates(this.getPartnerId(), new Set(command.joinedRoleIds));
      const active = new Set(teams.map((team) => team.roleId));
      for (const follower of this.followers.filter((entry) => !active.has(entry.roleId))) follower.sprite.destroy();
      this.followers = this.followers.filter((entry) => active.has(entry.roleId));
      for (const team of teams) {
        if (this.followers.some((entry) => entry.roleId === team.roleId) || !this.actor) continue;
        const x = this.actor.x - 32 - this.followers.length * 30;
        const y = this.actor.y;
        const sheet = digimonSpriteSheets[team.partnerId];
        const walkSheet = fieldWalkSpriteSheets[team.partnerId];
        const sprite = this.add.image(x, y, walkSheet.key, 0)
          .setOrigin(sheet.footPivot.x / sheet.frameWidth, sheet.footPivot.y / sheet.frameHeight)
          .setScale(fieldDigimonScale[team.partnerId])
          .setDepth(y + 14);
        this.followers.push({ roleId: team.roleId, x, y, sprite,
          walk: { direction: 'down', elapsedMs: 0 } });
      }
      return;
    }
    if (command.type === 'set-dialogue-active') {
      this.dialogueActive = command.active;
      return;
    }
    if (command.type === 'sync-prologue-visuals') {
      this.syncPrologueVisuals();
      return;
    }
    if (command.type === 'move-story-actor') {
      if (!Number.isFinite(command.x) || !Number.isFinite(command.y)) return;
      const playerRole = resolveActiveTeams(this.getPartnerId(), new Set(roleTeams.map((team) => team.roleId))).playerTeam.roleId;
      if (command.actor === 'player' && command.actorRoleId === playerRole) {
        this.playerEventTarget = { x: command.x, y: command.y };
      } else if (command.actor === 'npc') {
        const npc = this.npcs.find((candidate) => candidate.roleId === command.actorRoleId);
        if (npc) npc.target = { x: command.x, y: command.y };
      }
      return;
    }
    if (command.type === 'focus-story-actor') {
      const playerRole = resolveActiveTeams(this.getPartnerId(),
        new Set(roleTeams.map((team) => team.roleId))).playerTeam.roleId;
      const target = command.actor === 'player' && command.actorRoleId === playerRole
        ? this.actor : command.actor === 'npc'
          ? this.npcs.find((npc) => npc.roleId === command.actorRoleId) : null;
      if (!target || !Number.isInteger(command.durationMs) || command.durationMs < 100
        || command.durationMs > 5000 || !Number.isInteger(command.holdMs)
        || command.holdMs < 0 || command.holdMs > 5000) return;
      this.cameraCueTimer?.remove(false);
      this.cameras.main.stopFollow();
      this.cameras.main.pan(target.x, target.y, command.durationMs, 'Sine.easeInOut', true);
      this.cameraCueTimer = this.time.delayedCall(command.durationMs + command.holdMs, () => {
        if (this.actor) this.cameras.main.startFollow(this.actor);
        this.cameraCueTimer = null;
      });
      return;
    }
    if (command.type === 'play-story-transition') {
      if (!Number.isInteger(command.durationMs) || command.durationMs < 100
        || command.durationMs > 2000 || !['black', 'white'].includes(command.color)) return;
      this.transitionTimer?.remove(false);
      this.cameras.main.resetFX();
      const channel = command.color === 'white' ? 255 : 0;
      this.cameras.main.fadeOut(command.durationMs, channel, channel, channel);
      this.transitionTimer = this.time.delayedCall(command.durationMs, () => {
        this.cameras.main.fadeIn(command.durationMs, channel, channel, channel);
        this.transitionTimer = null;
      });
      return;
    }
    if (command.type === 'set-bindings') {
      if (this.bindings === command.bindings) return;
      this.bindings = command.bindings;
      this.movementInput?.dispose();
      this.movementInput = createMovementInput(this.input.keyboard, this.bindings);
      this.bindInteractionKey();
    } else if (command.type === 'restart-scene') {
      this.scene.restart();
    }
  }

  private bindInteractionKey(): void {
    if (this.interactKey) this.input.keyboard?.removeKey(this.interactKey, true, true);
    const binding = this.bindings.interact.find((candidate) => candidate.device === 'keyboard');
    this.interactKey = binding && this.input.keyboard
      ? this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[binding.key]) : null;
    this.interactionWasDown = false;
  }

  private syncPrologueVisuals(): void {
    if (this.mapId !== 'summer-camp' || !this.campBackground) return;
    this.campStage = !this.hasStoryFlag('camp-snow-seen') ? 'snow'
      : !this.hasStoryFlag('camp-light-seen') ? 'aurora'
        : !this.hasStoryFlag('camp-party-arrived') ? 'crossing' : 'done';
    this.campBackground.setTexture(this.campStage === 'snow'
      ? fieldBackgrounds['summer-camp'].key : 'summer-camp-aurora');
    for (const flake of this.campSnow) flake.sprite.setVisible(this.campStage === 'snow');
    this.campRift?.setAlpha(this.campStage === 'crossing' || this.campStage === 'done' ? 0.8 : 0);
    const interactKey = this.bindings.interact.find((binding) => binding.device === 'keyboard');
    const key = interactKey?.device === 'keyboard' ? interactKey.key : 'T';
    if (this.campStage === 'aurora') {
      this.campPrompt?.setPosition(campPrologueCues['sky-light'].x, campPrologueCues['sky-light'].y - 18);
      this.campPrompt?.setText(`↓ 북쪽 오로라 · ${key} 조사`);
      this.campPrompt?.setVisible(true);
    } else if (this.campStage === 'crossing') {
      this.campPrompt?.setPosition(campPrologueCues.crossing.x, campPrologueCues.crossing.y - 48);
      this.campPrompt?.setText(`↓ 빛의 틈 · ${key} 이동`);
      this.campPrompt?.setVisible(true);
    } else this.campPrompt?.setVisible(false);
  }

  private clearSceneReferences(): void {
    for (const layer of this.forestForeground) {
      layer.image.destroy();
      layer.mask.destroy();
      layer.shape.destroy();
    }
    this.forestForeground = [];
    this.forestWater?.destroy();
    this.forestWater = null;
    this.forestWaterGlints = [];
    this.transitionTimer?.remove(false);
    this.transitionTimer = null;
    this.cameraCueTimer?.remove(false);
    this.cameraCueTimer = null;
    this.dialogueActive = false;
    this.unsubscribeCommand?.();
    this.unsubscribeCommand = null;
    this.movementInput?.dispose();
    if (this.interactKey) this.input.keyboard?.removeKey(this.interactKey, true, true);
    this.interactKey = null;
    this.npcs = [];
    this.campBackground = null;
    this.campRift = null;
    this.campPrompt = null;
    this.campSnow = [];
    this.followers = [];
    this.fieldItems = [];
    this.playerEventTarget = null;
    this.monsters = [];
    this.actor = null;
    this.actorShadow = null;
    this.partnerFollower = null;
    this.partnerTrail = [];
    this.collisionLayer = null;
    this.waterLayer = null;
    this.ambientParticles = [];
    this.exits = [];
    this.landmarks = [];
    this.movementInput = null;
    this.events.off(Phaser.Scenes.Events.SHUTDOWN, this.clearSceneReferences, this);
    this.events.off(Phaser.Scenes.Events.DESTROY, this.clearSceneReferences, this);
    this.bridge.emitEvent({ type: 'scene-stopped', sceneId: PROTOTYPE_SCENE_ID });
  }
}

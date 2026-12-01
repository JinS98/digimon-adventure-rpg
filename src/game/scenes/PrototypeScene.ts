import Phaser from 'phaser';
export class PrototypeScene extends Phaser.Scene {
 private actor!: Phaser.GameObjects.Rectangle;
 private keys: Record<'W' | 'A' | 'S' | 'D' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT', Phaser.Input.Keyboard.Key> | null = null;
 constructor(){ super('Prototype'); }
 create(){
  const g=this.add.graphics();
  for(let y=0;y<360;y+=32) for(let x=0;x<640;x+=32){g.fillStyle((x/32+y/32)%2===0?0x486c49:0x507650);g.fillRect(x,y,32,32);}
  this.actor=this.add.rectangle(320,180,24,28,0xe8b75a).setStrokeStyle(2,0x684c2d);
  this.keys = null;
  const keyboard = this.input.keyboard;
  if (keyboard) {
   this.keys = {
    W: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
    A: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
    S: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
    D: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    UP: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
    DOWN: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
    LEFT: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
    RIGHT: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
   };
  }
  this.add.text(12,12,'PLACEHOLDER / WASD',{fontSize:'14px',color:'#ffffff'});
 }
 update(_time:number,delta:number){
  const k=this.keys;
  if (!k) return;
  const x=Number(k.D.isDown||k.RIGHT.isDown)-Number(k.A.isDown||k.LEFT.isDown); const y=Number(k.S.isDown||k.DOWN.isDown)-Number(k.W.isDown||k.UP.isDown);
  const v=new Phaser.Math.Vector2(x,y).normalize().scale(130*Math.min(delta,50)/1000);
  this.actor.x=Phaser.Math.Clamp(this.actor.x+v.x,12,628); this.actor.y=Phaser.Math.Clamp(this.actor.y+v.y,14,346);
 }
}

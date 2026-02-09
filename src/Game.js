// src/Game.js
import { Player } from './entities/Player.js';
import { Enemy } from './entities/Enemy.js';
import { Projectile } from './entities/Projectile.js';
import { ExperienceGem } from './entities/ExperienceGem.js'; // <-- ĐỪNG QUÊN DÒNG NÀY

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width = window.innerWidth;
        this.height = canvas.height = window.innerHeight;
        
        this.player = new Player(0, 0); 
        this.enemies = [];
        this.projectiles = [];
        this.gems = []; // <-- Mảng chứa ngọc
        this.mouse = { x: 0, y: 0 };
        
        this.time = 0;
        this.score = 0;
        this.zoneRadius = 2000;
        this.shake = 0;
        this.isPaused = false;
        this.lastSpawnTime = 0;
        this.waveTimer = 0;

        // Upgrade List
        this.availableUpgrades = [
            { id: 'dmg_up', icon: '⚔️', name: 'Tăng Sát Thương', desc: '+15 Damage' },
            { id: 'atk_spd', icon: '🏹', name: 'Mưa Tên', desc: '+20% Tốc bắn' },
            { id: 'multi_front', icon: '🔱', name: 'Đa Tên (Trước)', desc: '+1 Mũi tên' },
            { id: 'multi_side', icon: '🦀', name: 'Đa Tên (Chéo)', desc: '+2 Mũi tên' },
            { id: 'multi_back', icon: '🦂', name: 'Đa Tên (Sau)', desc: '+1 Mũi tên' },
            { id: 'ricochet', icon: '🎱', name: 'Đạn Nảy', desc: 'Nảy 1 lần' },
            { id: 'speed_up', icon: '⚡', name: 'Thần Tốc', desc: '+1.5 Speed' },
            { id: 'magnet', icon: '🧲', name: 'Nam Châm', desc: '+100 Tầm hút' },
            { id: 'elem_fire', icon: '🔥', name: 'Đạn Lửa', desc: 'Đốt cháy' },
            { id: 'circle_fire', icon: '☀️', name: 'Vòng Lửa', desc: 'Bảo vệ' },
            { id: 'clone', icon: '👥', name: 'Phân Thân', desc: 'Bắn phụ' }
        ];

        window.addEventListener('mousemove', e => { this.mouse.x = e.clientX; this.mouse.y = e.clientY; });
        window.addEventListener('resize', () => { this.width = this.canvas.width = window.innerWidth; this.height = this.canvas.height = window.innerHeight; });
        
        setInterval(() => this.spawnLogic(), 50); 
    }

    spawnLogic() {
        if (this.isPaused) return;
        const now = Date.now();
        let spawnInterval = Math.max(100, 1000 - (this.player.level * 40)); 

        if (now - this.lastSpawnTime > spawnInterval) {
            const packChance = Math.min(0.9, this.player.level * 0.05); 
            if (Math.random() < packChance) {
                this.spawnPack(3 + Math.floor(this.player.level / 3)); 
            } else {
                this.spawnEnemy();
            }
            this.lastSpawnTime = now;
        }

        if (this.time > 10 && Math.floor(this.time) % 45 === 0 && Math.floor(this.time) !== this.waveTimer) {
            this.spawnHorde();
            this.waveTimer = Math.floor(this.time);
        }
    }

    spawnEnemy(overrideX, overrideY) {
        let type = 'wolf';
        const lv = this.player.level;
        if (lv > 3 && Math.random() < 0.3) type = 'orc';
        if (lv > 6 && Math.random() < 0.3) type = 'goblin';
        if (lv > 10 && Math.random() < 0.1) type = 'boss';

        let ex = overrideX, ey = overrideY;
        if (ex === undefined) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 700 + Math.random() * 200; 
            ex = this.player.x + Math.cos(angle) * dist;
            ey = this.player.y + Math.sin(angle) * dist;
        }

        const enemy = new Enemy(ex, ey, type, this.player);
        const multiplier = 1 + (this.player.level * 0.2);
        enemy.maxHp = Math.floor(enemy.maxHp * multiplier);
        enemy.hp = enemy.maxHp;
        enemy.speed = Math.min(enemy.speed * (1 + this.player.level * 0.02), 8);
        this.enemies.push(enemy);
    }

    spawnPack(amount) {
        const angle = Math.random() * Math.PI * 2;
        const cx = this.player.x + Math.cos(angle) * 600;
        const cy = this.player.y + Math.sin(angle) * 600;
        for (let i = 0; i < amount; i++) this.spawnEnemy(cx + (Math.random()-0.5)*150, cy + (Math.random()-0.5)*150);
    }

    spawnHorde() {
        this.shake = 20;
        const amount = 20 + this.player.level * 2;
        for (let i = 0; i < amount; i++) {
            const angle = (Math.PI * 2 / amount) * i;
            this.spawnEnemy(this.player.x + Math.cos(angle)*900, this.player.y + Math.sin(angle)*900);
        }
    }

    triggerLevelUp() {
        this.isPaused = true;
        const menu = document.getElementById('upgrade-menu');
        const container = document.getElementById('options-container');
        container.innerHTML = '';
        menu.classList.remove('hidden');

        const options = [];
        while(options.length < 3) {
            const rand = this.availableUpgrades[Math.floor(Math.random() * this.availableUpgrades.length)];
            if (!options.includes(rand)) options.push(rand);
        }

        options.forEach(opt => {
            const div = document.createElement('div');
            div.className = 'upgrade-btn';
            div.innerHTML = `<div class="card-icon">${opt.icon}</div><div class="card-title">${opt.name}</div><div class="card-desc">${opt.desc}</div>`;
            div.onclick = () => this.selectUpgrade(opt.id);
            container.appendChild(div);
        });
    }

    selectUpgrade(id) {
        const p = this.player;
        switch(id) {
            case 'dmg_up': p.dmg += 15; break;
            case 'atk_spd': p.atkSpeed *= 0.8; break; 
            case 'multi_front': p.shotConfig.front++; break;
            case 'multi_side': p.shotConfig.side++; break;
            case 'multi_back': p.shotConfig.back++; break;
            case 'ricochet': p.bulletEffects.ricochet++; break;
            case 'speed_up': p.speed += 1.5; break;
            case 'magnet': p.magnetRange = (p.magnetRange || 150) + 100; break;
            case 'elem_fire': p.bulletEffects.fire = true; break;
            case 'circle_fire': p.orbitals.count++; p.orbitals.type.push('#e67e22'); break;
            case 'clone': p.hasCloneSkill = true; break;
        }
        p.hp = p.maxHp; 
        document.getElementById('upgrade-menu').classList.add('hidden');
        this.isPaused = false;
    }

    update() {
        if (this.isPaused) return;
        this.time += 1/60;
        if (this.shake > 0) this.shake *= 0.9;

        this.player.update(this.mouse, this.width, this.height);

        // --- CẬP NHẬT & ĂN NGỌC ---
        this.gems.forEach(g => {
            g.update(this.player);
            if (Math.hypot(g.x - this.player.x, g.y - this.player.y) < g.radius + 20) { 
                g.markedForDeletion = true;
                if (this.player.gainExp(g.value)) this.triggerLevelUp();
            }
        });
        this.gems = this.gems.filter(g => !g.markedForDeletion);

        // Logic bắn
        const now = Date.now();
        if (now - this.player.lastShot > this.player.atkSpeed * 1000) {
            const target = this.findNearestEnemy(this.player);
            if (target) { this.fireSpread(this.player, target); this.player.lastShot = now; this.shake = 2; }
        }
        this.player.clones.forEach(c => {
            if (!c.lastShot || now - c.lastShot > 300) {
                const target = this.findNearestEnemy(c);
                if (target) {
                    const angle = Math.atan2(target.y - c.y, target.x - c.x);
                    this.projectiles.push(new Projectile(c.x, c.y, c.x+Math.cos(angle)*100, c.y+Math.sin(angle)*100, false, this.player.bulletEffects));
                    c.lastShot = now;
                }
            }
        });

        this.enemies.forEach(e => {
            e.update(Date.now());
            if (e.shouldShoot(Date.now())) this.projectiles.push(new Projectile(e.x, e.y, this.player.x, this.player.y, true));
        });
        this.projectiles.forEach(p => p.update());

        // Collision
        this.projectiles.forEach(p => {
            if (p.markedForDeletion) return;
            if (p.isEnemy) {
                if (Math.hypot(p.x - this.player.x, p.y - this.player.y) < 15) {
                    if (Math.random() > (this.player.dodgeChance || 0)) { this.player.hp -= (10 + this.player.level); this.shake = 8; }
                    p.markedForDeletion = true;
                }
            } else {
                this.enemies.forEach(e => {
                    if (!e.dead && !p.markedForDeletion && Math.hypot(p.x - e.x, p.y - e.y) < e.size/2 + p.radius) {
                        let dmg = this.player.dmg;
                        if (Math.random() < (this.player.critChance || 0)) dmg *= 2;
                        e.hp -= dmg;
                        
                        if (p.effects.ice) e.status.frozen = 30;
                        if (p.effects.fire) e.status.burnTimer = 60;
                        if (p.bouncesLeft > 0) {
                             const next = this.findNextTarget(e);
                             if (next) {
                                 const bp = new Projectile(e.x, e.y, next.x, next.y, false, p.effects);
                                 bp.bouncesLeft = p.bouncesLeft - 1;
                                 this.projectiles.push(bp);
                             }
                        }
                        p.markedForDeletion = true;

                        // --- TẠO NGỌC KHI QUÁI CHẾT ---
                        if (e.hp <= 0) {
                            e.dead = true;
                            this.player.kills++;
                            this.score++;
                            this.gems.push(new ExperienceGem(e.x, e.y, e.xpValue || 1));
                        }
                    }
                });
            }
        });

        // Vòng lửa
        if (this.player.orbitals.count > 0) {
             const r = 70;
             for(let i=0; i<this.player.orbitals.count; i++){
                 const a = this.player.orbitals.angle + (Math.PI*2/this.player.orbitals.count)*i;
                 const ox = this.player.x + Math.cos(a)*r, oy = this.player.y + Math.sin(a)*r;
                 this.enemies.forEach(e => {
                     if (Math.hypot(ox - e.x, oy - e.y) < e.size/2 + 10) {
                         e.hp -= 5;
                         if (e.hp <= 0 && !e.dead) {
                             e.dead = true;
                             this.gems.push(new ExperienceGem(e.x, e.y, e.xpValue || 1));
                         }
                     }
                 });
             }
        }

        this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);
        this.enemies = this.enemies.filter(e => !e.dead);
        this.updateZone();
    }

    // Helpers
    fireSpread(source, target) {
        const baseAngle = Math.atan2(target.y - source.y, target.x - source.x);
        const conf = this.player.shotConfig;
        const fx = this.player.bulletEffects;
        for(let i=0; i<conf.front; i++) this.fireBullet(source, baseAngle + (i-(conf.front-1)/2)*0.1, fx);
        for(let i=0; i<conf.back; i++) this.fireBullet(source, baseAngle + Math.PI + (i-(conf.back-1)/2)*0.1, fx);
        for(let i=0; i<conf.side; i++) { this.fireBullet(source, baseAngle+Math.PI/4, fx); this.fireBullet(source, baseAngle-Math.PI/4, fx); }
    }
    fireBullet(s, a, fx) {
        this.projectiles.push(new Projectile(s.x, s.y, s.x+Math.cos(a)*100, s.y+Math.sin(a)*100, false, fx));
    }
    findNearestEnemy(s) {
        let n = null, d = 700;
        this.enemies.forEach(e => { const dst = Math.hypot(e.x-s.x, e.y-s.y); if(dst<d){d=dst;n=e;} });
        return n;
    }
    findNextTarget(exc) {
        let n = null, d = 400;
        this.enemies.forEach(e => { if(e!==exc){const dst = Math.hypot(e.x-exc.x, e.y-exc.y); if(dst<d){d=dst;n=e;}} });
        return n;
    }
    updateZone() {
        const tr = 200, sr = 2000;
        this.zoneRadius = sr - ((sr - tr) * (this.time / 600)); 
        if (this.zoneRadius < tr) this.zoneRadius = tr;
        if (Math.hypot(this.player.x, this.player.y) > this.zoneRadius) this.player.hp -= 0.5;
    }
    
    draw() {
        this.ctx.fillStyle = "#1a1a1a"; this.ctx.fillRect(0, 0, this.width, this.height);
        this.ctx.save();
        const sx = (Math.random()-0.5)*this.shake, sy = (Math.random()-0.5)*this.shake;
        this.ctx.translate(-this.player.x + this.width/2 + sx, -this.player.y + this.height/2 + sy);
        
        this.ctx.fillStyle = "#2c3e50"; this.ctx.fillRect(-2500, -2500, 5000, 5000);
        this.drawGrid(); this.drawZone();
        
        // --- VẼ NGỌC (QUAN TRỌNG) ---
        this.gems.forEach(g => g.draw(this.ctx));
        
        this.player.draw(this.ctx);
        this.enemies.forEach(e => e.draw(this.ctx));
        this.projectiles.forEach(p => p.draw(this.ctx));
        this.ctx.restore();

        // UI EXP BAR
        this.ctx.fillStyle = "white"; this.ctx.font = "bold 20px Courier New";
        this.ctx.fillText(`LVL: ${this.player.level}`, 20, 40);
        this.ctx.fillText(`Kills: ${this.player.kills}`, 20, 70);
        this.ctx.fillStyle = "#444"; this.ctx.fillRect(0, 0, this.width, 10);
        this.ctx.fillStyle = "#f1c40f"; this.ctx.fillRect(0, 0, this.width * (this.player.exp / this.player.nextLevelExp), 10);
        this.ctx.fillStyle = "red"; this.ctx.fillRect(this.width/2 - 150, this.height - 40, 300, 20);
        this.ctx.fillStyle = "#2ecc71"; this.ctx.fillRect(this.width/2 - 150, this.height - 40, 300 * (this.player.hp/this.player.maxHp), 20);
        this.ctx.strokeStyle = "white"; this.ctx.strokeRect(this.width/2 - 150, this.height - 40, 300, 20);
    }
    drawGrid() {
        this.ctx.strokeStyle = "rgba(255,255,255,0.05)"; this.ctx.lineWidth = 1;
        for(let x=-2500;x<=2500;x+=100){this.ctx.beginPath();this.ctx.moveTo(x,-2500);this.ctx.lineTo(x,2500);this.ctx.stroke();}
        for(let y=-2500;y<=2500;y+=100){this.ctx.beginPath();this.ctx.moveTo(-2500,y);this.ctx.lineTo(2500,y);this.ctx.stroke();}
    }
    drawZone() {
        this.ctx.strokeStyle = "red"; this.ctx.lineWidth = 5; 
        this.ctx.beginPath(); this.ctx.arc(0,0,this.zoneRadius,0,Math.PI*2); this.ctx.stroke();
    }
    start() { const loop = () => { this.update(); this.draw(); requestAnimationFrame(loop); }; loop(); }
}
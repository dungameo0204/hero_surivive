export class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.maxHp = 100;
        this.hp = 100;
        this.speed = 7; // TỐC ĐỘ CAO
        
        // --- STATS CHIẾN ĐẤU ---
        this.dmg = 15;      // Dame khởi điểm to hơn chút
        this.atkSpeed = 0.4; // Bắn nhanh hơn (0.4s / phát)
        this.lastShot = 0;
        
        // --- STATS MỞ RỘNG ---
        this.critChance = 0.05;
        this.dodgeChance = 0.05;
        this.lifesteal = 0;
        this.magnetRange = 150; // Tầm hút ngọc

        // --- LEVEL & EXP ---
        this.level = 1;
        this.exp = 0;
        this.nextLevelExp = 10; // Cần 10 exp để lên cấp 2

        // --- CONFIG KHÁC ---
        this.kills = 0;
        this.dmgPerKill = 0;
        this.hpPerKill = 0;
        this.shotConfig = { front: 1, back: 0, side: 0 };
        this.bulletEffects = { ricochet: 0, fire: false, ice: false };
        this.orbitals = { count: 0, angle: 0, type: [] };
        this.hasCloneSkill = false;
        this.clones = [];
        
        // Animation
        this.isMoving = false;
        this.facingLeft = false; 
        this.animTimer = 0;      
    }

    // Hàm tính exp cần thiết cho cấp tiếp theo (Càng lên cao càng khó)
    calculateNextLevelExp() {
        // Công thức: Cấp trước * 1.5 + 10
        return Math.floor(this.nextLevelExp * 1.2 + 20);
    }

    gainExp(amount) {
        this.exp += amount;
        if (this.exp >= this.nextLevelExp) {
            this.exp -= this.nextLevelExp;
            this.level++;
            this.nextLevelExp = this.calculateNextLevelExp();
            return true; // Báo hiệu lên cấp
        }
        return false;
    }

    update(mouse, screenWidth, screenHeight) {
        // Scaling theo Kill
        const targetMaxHp = 100 + (this.kills * this.hpPerKill);
        if (this.maxHp < targetMaxHp) {
            this.maxHp = targetMaxHp;
            this.hp += (targetMaxHp - this.maxHp); 
        }

        // Logic di chuyển
        const centerX = screenWidth / 2;
        this.facingLeft = mouse.x < centerX;
        const centerY = screenHeight / 2;
        const dx = mouse.x - centerX;
        const dy = mouse.y - centerY;
        const dist = Math.hypot(dx, dy);

        if (dist > 20) {
            this.x += (dx/dist) * this.speed; // Đơn giản hóa vector di chuyển
            this.y += (dy/dist) * this.speed;
            this.isMoving = true;
            this.animTimer += 0.3; // Animation nhanh hơn
        } else {
            this.isMoving = false;
            this.animTimer = 0; 
        }

        // Update Skill
        this.orbitals.angle += 0.1; // Quay nhanh hơn
        
        // Update Clone
        if (this.hasCloneSkill) {
            const now = Date.now();
            if (!this.cloneActive && (!this.cloneTimer || now - this.cloneTimer > 20000)) { // 20s cooldown (nhanh hơn)
                this.clones.push({ x: this.x, y: this.y, birthTime: now });
                this.cloneTimer = now;
            }
        }
        this.clones = this.clones.filter(c => Date.now() - c.birthTime < 5000);
    }

    draw(ctx) {
        // ... (Giữ nguyên phần vẽ của bạn từ bài trước - không cần đổi) ...
        // (Copy lại hàm draw cũ để tiết kiệm chỗ, chỉ cần logic update thay đổi)
        ctx.save();
        ctx.translate(this.x, this.y);
        if (this.facingLeft) ctx.scale(-1, 1);
        let bounce = this.isMoving ? Math.abs(Math.sin(this.animTimer)) * 4 : 0;
        
        ctx.fillStyle = "#2c3e50"; ctx.fillRect(-9, 15, 9, 9); ctx.fillRect(0, 15, 9, 9);
        ctx.fillStyle = "#3498db"; ctx.fillRect(-18, -18 - bounce, 36, 36);
        ctx.fillStyle = "#e74c3c"; ctx.fillRect(-18, -18 - bounce, 36, 9);
        if (this.isMoving) { ctx.beginPath(); ctx.moveTo(-18, -15-bounce); ctx.lineTo(-35, -20-bounce); ctx.lineTo(-18, -10-bounce); ctx.fill(); }
        ctx.fillStyle = "white"; ctx.fillRect(6, -12 - bounce, 9, 9); ctx.fillRect(-3, -12 - bounce, 6, 9);
        ctx.strokeStyle = "#8e44ad"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(21, -bounce, 15, -Math.PI/2, Math.PI/2); ctx.stroke();
        ctx.restore();

        if (this.orbitals.count > 0) {
            const radius = 70;
            for(let i=0; i<this.orbitals.count; i++) {
                const angle = this.orbitals.angle + (Math.PI * 2 / this.orbitals.count) * i;
                ctx.fillStyle = this.orbitals.type[i] || "gold";
                ctx.beginPath(); ctx.arc(this.x + Math.cos(angle)*radius, this.y + Math.sin(angle)*radius, 8, 0, Math.PI*2); ctx.fill();
            }
        }
    }
}
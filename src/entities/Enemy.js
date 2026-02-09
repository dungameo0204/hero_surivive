export class Enemy {
    constructor(x, y, type, player) {
        this.x = x;
        this.y = y;
        this.player = player;
        this.dead = false;
        this.type = type;

        // CẤU HÌNH TỐC ĐỘ CAO & XP (Giữ lại từ bản cập nhật trước)
        if (type === 'wolf') {
            this.speed = 3.5; this.hp = 20; this.maxHp = 20;
            this.size = 30; this.mainColor = '#7f8c8d'; // Xám
            this.xpValue = 1; 
        } else if (type === 'orc') {
            this.speed = 2.5; this.hp = 70; this.maxHp = 70;
            this.size = 48; this.mainColor = '#2ecc71'; // Xanh
            this.xpValue = 5; 
        } else if (type === 'goblin') {
            this.speed = 4.5; this.hp = 35; this.maxHp = 35;
            this.size = 28; this.mainColor = '#d35400'; // Cam
            this.xpValue = 3;
        } else if (type === 'boss') {
            this.speed = 2.0; this.hp = 3000; this.maxHp = 3000;
            this.size = 120; this.mainColor = '#8e44ad'; // Tím
            this.xpValue = 100; 
        }

        this.canShoot = (type === 'orc' || type === 'boss' || type === 'goblin');
        this.lastShot = 0;
        this.shootInterval = type === 'boss' ? 800 : 2500; // Bắn nhanh

        this.status = { frozen: 0, burnTimer: 0 };
        this.animTimer = Math.random() * 10; // Nhún nhảy lệch nhau
    }

    update(currentTime) {
        let currentSpeed = this.speed;
        // Hiệu ứng status
        if (this.status.frozen > 0) {
            currentSpeed *= 0.5;
            this.status.frozen--;
        }
        if (this.status.burnTimer > 0 && currentTime % 30 === 0) {
            this.hp -= 5;
            this.status.burnTimer--;
        }

        // Di chuyển
        const dx = this.player.x - this.x;
        const dy = this.player.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0) {
            this.x += (dx / dist) * currentSpeed;
            this.y += (dy / dist) * currentSpeed;
        }

        this.animTimer += 0.3; // Animation nhanh hơn cho hợp tốc độ
    }

    shouldShoot(currentTime) {
        if (!this.canShoot || this.dead) return false;
        const dist = Math.hypot(this.player.x - this.x, this.player.y - this.y);
        if (dist < 600 && currentTime - this.lastShot > this.shootInterval) {
            this.lastShot = currentTime;
            return true;
        }
        return false;
    }

    // === PHẦN VẼ ĐẸP ĐÃ QUAY TRỞ LẠI ===
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // 1. Lật mặt
        if (this.player.x < this.x) ctx.scale(-1, 1);

        // 2. Nhún nhảy
        const bounce = Math.abs(Math.sin(this.animTimer)) * (this.size * 0.05);
        ctx.translate(0, -bounce);

        // 3. Màu sắc hiệu ứng
        let drawColor = this.mainColor;
        if (this.status.frozen > 0) drawColor = "#3498db";
        else if (this.status.burnTimer > 0) drawColor = "#e74c3c";

        // 4. Vẽ chi tiết
        switch (this.type) {
            case 'wolf': this.drawWolf(ctx, drawColor); break;
            case 'orc': this.drawOrc(ctx, drawColor); break;
            case 'goblin': this.drawGoblin(ctx, drawColor); break;
            case 'boss': this.drawBoss(ctx, drawColor); break;
        }
        
        // 5. Thanh máu
        this.drawHealthBar(ctx);
        ctx.restore();
    }

    // --- CÁC HÀM VẼ CHI TIẾT (KHÔNG ĐỔI) ---
    drawWolf(ctx, color) {
        const s = this.size;
        ctx.fillStyle = color;
        // Thân & Đuôi
        ctx.fillRect(-s/2, -s/4, s/2 + 5, s/2); 
        ctx.beginPath(); ctx.moveTo(-s/2, 0); ctx.lineTo(-s, -s/4); ctx.lineTo(-s/2, s/4); ctx.fill();
        // Đầu
        ctx.fillStyle = this.AdjustColor(color, 20);
        ctx.fillRect(-s/4, -s/3, s/2, s/2 + 5);
        // Tai
        ctx.beginPath(); ctx.moveTo(0, -s/3); ctx.lineTo(s/4, -s/2 - 5); ctx.lineTo(s/3, -s/3); ctx.fill();
        // Mõm & Mắt
        ctx.fillStyle = "#ecf0f1"; ctx.fillRect(s/4, -s/6, s/4, s/3);
        ctx.fillStyle = "yellow"; ctx.fillRect(s/8, -s/4, 4, 4);
    }

    drawOrc(ctx, color) {
        const s = this.size;
        ctx.fillStyle = "#5d4037"; ctx.fillRect(-s/4 - 5, s/3, s/4, s/6); ctx.fillRect(s/4, s/3, s/4, s/6); // Chân
        ctx.fillStyle = color; ctx.fillRect(-s/3, -s/3, s/1.5, s/1.5); // Thân
        ctx.fillStyle = "#34495e"; ctx.fillRect(-s/2, -s/2, s/4, s/4); // Giáp vai
        ctx.fillStyle = color; ctx.fillRect(-s/4, -s/2 - s/6, s/2, s/3); // Đầu
        ctx.fillStyle = "#f1c40f"; ctx.fillRect(-s/4, -s/6, 6, 12); ctx.fillRect(s/4 - 6, -s/6, 6, 12); // Răng
        ctx.fillStyle = "#c0392b"; ctx.fillRect(-s/8, -s/2, 6, 4); ctx.fillRect(s/8, -s/2, 6, 4); // Mắt
    }

    drawGoblin(ctx, color) {
        const s = this.size;
        ctx.fillStyle = color;
        ctx.fillRect(-s/3, 0, s/1.5, s/3); // Thân
        ctx.fillRect(0, -s/3, s/2, s/2); // Đầu
        ctx.beginPath(); ctx.moveTo(s/4, -s/3); ctx.lineTo(s/2 + 10, -s/2); ctx.lineTo(s/2, 0); ctx.fill(); // Tai
        ctx.fillStyle = this.AdjustColor(color, -30); ctx.fillRect(s/2, -s/6, 8, 6); // Mũi
        ctx.fillStyle = "yellow"; ctx.fillRect(s/4, -s/4, 4, 4); // Mắt
    }

    drawBoss(ctx, color) {
        const s = this.size;
        ctx.fillStyle = color; ctx.fillRect(-s/2, -s/2, s, s); // Thân
        ctx.fillStyle = "#2c3e50"; // Gai
        for(let i=0; i<3; i++) {
            ctx.beginPath(); ctx.moveTo(-s/2 + i*(s/3), -s/2); ctx.lineTo(-s/2 + i*(s/3) + s/6, -s/2 - 30); ctx.lineTo(-s/2 + i*(s/3) + s/3, -s/2); ctx.fill();
        }
        ctx.fillStyle = "#f1c40f"; // Vương miện
        ctx.fillRect(-s/4, -s/2 - 20, s/2, 20);
        ctx.beginPath(); ctx.moveTo(-s/4, -s/2-20); ctx.lineTo(-s/4, -s/2-40); ctx.lineTo(0, -s/2-20); ctx.fill();
        ctx.beginPath(); ctx.moveTo(s/4, -s/2-20); ctx.lineTo(s/4, -s/2-40); ctx.lineTo(0, -s/2-20); ctx.fill();
        ctx.shadowBlur = 20; ctx.shadowColor = "red"; ctx.fillStyle = "red"; // Mắt quỷ
        ctx.fillRect(-s/4, -s/8, 20, 10); ctx.fillRect(s/4 - 20, -s/8, 20, 10);
        ctx.shadowBlur = 0;
    }

    drawHealthBar(ctx) {
        if (this.hp < this.maxHp) {
            const barWidth = this.size; const barHeight = 6; const yOffset = -this.size/2 - 20;
            ctx.fillStyle = "#2c3e50"; ctx.fillRect(-barWidth/2, yOffset, barWidth, barHeight);
            ctx.fillStyle = "#e74c3c"; ctx.fillRect(-barWidth/2 + 1, yOffset + 1, (barWidth - 2) * (this.hp / this.maxHp), barHeight - 2);
        }
    }

    AdjustColor(color, amount) {
        return '#' + color.replace(/^#/, '').replace(/../g, c => ('0'+Math.min(255, Math.max(0, parseInt(c, 16) + amount)).toString(16)).substr(-2));
    }
}
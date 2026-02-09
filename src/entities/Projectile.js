export class Projectile {
    constructor(x, y, targetX, targetY, isEnemy = false, effects = {}) {
        this.x = x;
        this.y = y;
        this.isEnemy = isEnemy; // Đạn quái hay đạn người
        this.speed = isEnemy ? 6 : 12; 
        this.radius = isEnemy ? 6 : 4; 
        this.markedForDeletion = false;
        
        // Hiệu ứng đạn
        this.effects = effects; // { ricochet: 1, fire: true... }
        this.bouncesLeft = effects.ricochet || 0;

        const angle = Math.atan2(targetY - y, targetX - x);
        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;
        this.angle = angle;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (Math.abs(this.x) > 4000 || Math.abs(this.y) > 4000) this.markedForDeletion = true;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        if (this.isEnemy) {
            // Đạn quái: Cục đờm xanh
            ctx.fillStyle = "#2ecc71";
            ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle = "#27ae60"; ctx.lineWidth = 2; ctx.stroke();
        } else {
            // Đạn người: Đổi màu theo hệ
            if (this.effects.fire) ctx.fillStyle = "#e74c3c"; // Đỏ
            else if (this.effects.ice) ctx.fillStyle = "#3498db"; // Xanh băng
            else if (this.effects.poison) ctx.fillStyle = "#9b59b6"; // Tím
            else if (this.effects.lightning) ctx.fillStyle = "#f1c40f"; // Vàng
            else ctx.fillStyle = "#d35400"; // Cam thường

            // Vẽ mũi tên
            ctx.fillRect(-10, -1, 20, 2);
            ctx.beginPath(); ctx.moveTo(10, -3); ctx.lineTo(16, 0); ctx.lineTo(10, 3); ctx.fill();
        }
        ctx.restore();
    }
}
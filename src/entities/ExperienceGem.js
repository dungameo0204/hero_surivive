export class ExperienceGem {
    constructor(x, y, value) {
        this.x = x;
        this.y = y;
        this.value = value;
        this.radius = 6; 
        this.markedForDeletion = false;
        
        // Vật lý hút
        this.vx = 0;
        this.vy = 0;
        this.acceleration = 0.5;
        this.isMagnetized = false;

        // Màu sắc (Neon sáng)
        if (value < 10) this.color = "#00d2d3";      // Xanh Neon
        else if (value < 50) this.color = "#8e44ad"; // Tím Đậm
        else this.color = "#f1c40f";                 // Vàng Rực
    }

    update(player) {
        // ... (Giữ nguyên logic hút cũ) ...
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.hypot(dx, dy);
        const range = player.magnetRange || 150;

        if (dist < range || this.isMagnetized) {
            this.isMagnetized = true;
            this.vx += (dx / dist) * this.acceleration;
            this.vy += (dy / dist) * this.acceleration;
            this.x += this.vx;
            this.y += this.vy;
            this.acceleration += 0.5; // Hút nhanh hơn chút
        }
    }

    draw(ctx) {
        // KHÔNG dùng ctx.save/restore hay rotate ở đây để tránh lỗi tọa độ phức tạp
        // Vẽ trực tiếp hình tròn tại x, y
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        
        // Màu nền
        ctx.fillStyle = this.color;
        
        // Hiệu ứng phát sáng (Glow)
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fill();
        
        // Viền trắng cho dễ nhìn
        ctx.lineWidth = 2;
        ctx.strokeStyle = "white";
        ctx.stroke();

        // Reset shadow để không ảnh hưởng cái khác
        ctx.shadowBlur = 0;
    }
}
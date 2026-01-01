const canvas = document.getElementById('fireworksCanvas');
const ctx = canvas.getContext('2d');
let width, height;
let particles = [];
let fireworks = [];

// Resize canvas
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Utility
function random(min, max) {
    return Math.random() * (max - min) + min;
}

// Firework Classes
class Firework {
    constructor(tx, ty) {
        this.x = width / 2;
        this.y = height;
        this.tx = tx;
        this.ty = ty;
        this.speed = 5;
        this.angle = Math.atan2(this.ty - this.y, this.tx - this.x);
        this.vx = Math.cos(this.angle) * this.speed;
        this.vy = Math.sin(this.angle) * this.speed;
        this.alpha = 1;
        this.dead = false;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        
        let dist = Math.hypot(this.tx - this.x, this.ty - this.y);
        
        if (dist < 10) {
            this.dead = true;
            createParticles(this.x, this.y);
        }
    }

    draw() {
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.angle = random(0, Math.PI * 2);
        this.speed = random(1, 6);
        this.friction = 0.95;
        this.gravity = 0.1;
        this.vx = Math.cos(this.angle) * this.speed;
        this.vy = Math.sin(this.angle) * this.speed;
        this.alpha = 1;
        this.decay = random(0.01, 0.03);
        const colors = ['#ff0000', '#ffd700', '#ffffff', '#ff4d4d', '#ffec8b'];
        this.color = colors[Math.floor(random(0, colors.length))];
    }

    update() {
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
    }

    draw() {
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

function createParticles(x, y) {
    for (let i = 0; i < 50; i++) {
        particles.push(new Particle(x, y));
    }
}

function animate() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'; // Trail effect
    ctx.fillRect(0, 0, width, height);

    // Random auto launch
    if (Math.random() < 0.03) {
        fireworks.push(new Firework(random(0, width), random(0, height / 2)));
    }

    fireworks = fireworks.filter(f => !f.dead);
    fireworks.forEach(f => {
        f.update();
        f.draw();
    });

    particles = particles.filter(p => p.alpha > 0);
    particles.forEach(p => {
        p.update();
        p.draw();
    });

    requestAnimationFrame(animate);
}

// Start Animation
animate();

// --- Application Logic ---

const screens = {
    hero: document.getElementById('hero'),
    lixi: document.getElementById('lixi'),
    wishes: document.getElementById('wishes')
};

function switchScreen(from, to) {
    if (screens[from]) {
        screens[from].classList.remove('active');
        screens[from].classList.add('hidden'); // Use hidden to remove layout space
        setTimeout(() => {
            screens[from].style.display = 'none'; // Ensure it's gone
        }, 1000); 
    }
    
    if (screens[to]) {
        screens[to].style.display = 'flex'; // Bring it back
        setTimeout(() => {
            screens[to].classList.remove('hidden');
            setTimeout(() => {
                screens[to].classList.add('active');
            }, 50);
        }, 50);
    }
}

// Initial state correction
document.addEventListener('DOMContentLoaded', () => {
   screens.lixi.style.display = 'none';
   screens.wishes.style.display = 'none';
});

document.getElementById('startBtn').addEventListener('click', () => {
    switchScreen('hero', 'lixi');
});

const wishes = [
    "Chúc em năm mới tiền vào như nước, tình cảm dạt dào, lúc nào cũng xinh đẹp rạng ngời! 💖",
    "Năm mới chúc em hay ăn chóng béo... à nhầm, hay ăn chóng xinh! Mãi yêu em! 🥰",
    "Chúc công chúa của anh một năm mới vạn sự như ý, tỷ sự như mơ, triệu điều bất ngờ! ✨"
];

document.querySelectorAll('.envelope').forEach(env => {
    env.addEventListener('click', function() {
        if (this.classList.contains('opened')) return;
        
        this.classList.add('opened');
        const wishText = wishes[Math.floor(Math.random() * wishes.length)];
        
        const display = document.getElementById('wishDisplay');
        const text = document.getElementById('wishText');
        text.innerText = wishText;
        
        display.classList.remove('hidden');
        
        // Trigger distinct fireworks
        for(let i=0; i<5; i++) {
            setTimeout(() => {
                 fireworks.push(new Firework(random(width/3, width*2/3), random(height/4, height/2)));
            }, i * 300);
        }
    });
});

document.getElementById('nextBtn').addEventListener('click', () => {
    switchScreen('lixi', 'wishes');
});

document.getElementById('replayBtn').addEventListener('click', () => {
    switchScreen('wishes', 'hero');
});

// Music Control
const audio = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicToggle');
let isPlaying = false;

musicBtn.addEventListener('click', () => {
    if (isPlaying) {
        audio.pause();
        musicBtn.innerText = '🎵';
    } else {
        audio.play().catch(e => console.log("Audio play failed, user interaction needed first"));
        musicBtn.innerText = '⏸️';
    }
    isPlaying = !isPlaying;
});

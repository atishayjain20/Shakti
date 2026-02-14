// Game state
let currentScreen = 1;
let totalScreens = 8;
let userAnswers = {};

// Floating decorations background
function createFloatingDecorations() {
    const container = document.getElementById('decorationsContainer');
    const decorations = ['❤️', '💕', '💖', '🌹', '🧸', '🍫', '💐', '🎁'];
    
    setInterval(() => {
        const decoration = document.createElement('div');
        decoration.className = 'floating-decoration';
        decoration.textContent = decorations[Math.floor(Math.random() * decorations.length)];
        decoration.style.left = Math.random() * 100 + '%';
        decoration.style.animationDuration = (Math.random() * 4 + 5) + 's';
        decoration.style.fontSize = (Math.random() * 15 + 20) + 'px';
        
        container.appendChild(decoration);
        
        setTimeout(() => {
            decoration.remove();
        }, 9000);
    }, 400);
}

// Update progress bar
function updateProgress() {
    const progress = ((currentScreen - 1) / (totalScreens - 1)) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
    
    if (currentScreen === 8) {
        document.getElementById('progressText').textContent = 'Complete! 💖';
        document.getElementById('progressContainer').style.opacity = '0';
    } else if (currentScreen === 1) {
        document.getElementById('progressContainer').style.opacity = '0';
    } else {
        document.getElementById('progressContainer').style.opacity = '1';
        let stepText = '';
        if (currentScreen === 2) stepText = 'Question 1 of 5';
        else if (currentScreen === 3) stepText = 'Question 2 of 5';
        else if (currentScreen === 4) stepText = 'Question 3 of 5';
        else if (currentScreen === 5) stepText = 'Question 4 of 5';
        else if (currentScreen === 6) stepText = 'Question 5 of 5';
        else if (currentScreen === 7) stepText = 'The Big Question! 💕';
        
        document.getElementById('progressText').textContent = stepText;
    }
}

// Navigate to next screen
function nextScreen(screenNum) {
    // Hide current screen
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Show new screen
    currentScreen = screenNum;
    document.getElementById('screen' + screenNum).classList.add('active');
    updateProgress();
    
    // Special actions for specific screens
    if (screenNum === 7) {
        initFinalQuestion();
    }
}

// Answer a question and move to next screen
function answerQuestion(currentScreenNum, answer) {
    userAnswers['screen' + currentScreenNum] = answer;
    
    // Determine next screen
    let nextScreenNum = currentScreenNum + 1;
    
    setTimeout(() => {
        nextScreen(nextScreenNum);
    }, 300);
}

// Initialize Final Question (with runaway No button)
function initFinalQuestion() {
    const btnYes = document.getElementById('btnYes');
    const btnNo = document.getElementById('btnNo');
    const hint = document.getElementById('hint');
    
    let noClickCount = 0;
    let currentNoScale = 1;
    let mouseX = 0;
    let mouseY = 0;
    
    // Reset button positions - No button starts to the right of Yes
    btnNo.style.position = 'relative';
    btnNo.style.left = 'auto';
    btnNo.style.top = 'auto';
    btnNo.style.transform = 'scale(1)';
    btnYes.style.transform = 'scale(1)';
    
    // Track mouse position
    const mouseMoveHandler = (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Check if mouse is near the "No" button
        if (btnNo && !btnNo.classList.contains('hidden')) {
            const rect = btnNo.getBoundingClientRect();
            const btnCenterX = rect.left + rect.width / 2;
            const btnCenterY = rect.top + rect.height / 2;
            
            const distance = Math.sqrt(
                Math.pow(mouseX - btnCenterX, 2) + 
                Math.pow(mouseY - btnCenterY, 2)
            );
            
            // If mouse is within 120px, move the button away
            if (distance < 120) {
                moveNoButton();
            }
        }
    };
    
    document.addEventListener('mousemove', mouseMoveHandler);
    
    function moveNoButton() {
        const container = document.getElementById('screen7');
        const containerRect = container.getBoundingClientRect();
        
        const maxX = containerRect.width - btnNo.offsetWidth - 40;
        const maxY = containerRect.height - btnNo.offsetHeight - 40;
        
        // Calculate random position away from mouse
        let newX, newY;
        let attempts = 0;
        do {
            newX = Math.random() * maxX;
            newY = Math.random() * maxY;
            attempts++;
        } while (
            attempts < 10 &&
            Math.abs(newX - (mouseX - containerRect.left)) < 150 && 
            Math.abs(newY - (mouseY - containerRect.top)) < 150
        );
        
        btnNo.style.position = 'absolute';
        btnNo.style.left = newX + 'px';
        btnNo.style.top = newY + 'px';
        
        // Shrink the "No" button
        noClickCount++;
        currentNoScale = Math.max(0.3, 1 - (noClickCount * 0.1));
        btnNo.style.transform = `scale(${currentNoScale})`;
        
        // Grow the "Yes" button
        const yesScale = 1 + (noClickCount * 0.15);
        btnYes.style.transform = `scale(${yesScale})`;
        
        // Update hint
        const hints = [
            "Oops! The button is shy! 🙈",
            "It's running away from you! 😄",
            "You can't catch me! 😜",
            "Maybe the other button? 💕",
            "The Yes button looks nice... 😊",
            "Come on, just say yes! 💖",
            "You know you want to! 😍",
            "YES is the right answer! 💕"
        ];
        
        if (noClickCount <= hints.length) {
            hint.textContent = hints[noClickCount - 1];
        }
    }
    
    // "No" button click (just in case they manage to click it)
    btnNo.addEventListener('click', () => {
        moveNoButton();
    });
    
    // "Yes" button click
    btnYes.addEventListener('click', () => {
        document.removeEventListener('mousemove', mouseMoveHandler);
        nextScreen(8);
        setTimeout(() => {
            launchConfetti();
        }, 100);
    });
}

// Confetti animation
function launchConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const confetti = [];
    const confettiCount = 200;
    const colors = ['#f093fb', '#f5576c', '#feca57', '#48dbfb', '#ff6b6b', '#ee5a6f', '#ff9ff3'];
    
    class Confetto {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height - canvas.height;
            this.size = Math.random() * 10 + 5;
            this.speedY = Math.random() * 3 + 2;
            this.speedX = Math.random() * 2 - 1;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.rotation = Math.random() * 360;
            this.rotationSpeed = Math.random() * 10 - 5;
        }
        
        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            this.rotation += this.rotationSpeed;
            
            if (this.y > canvas.height) {
                this.y = -10;
                this.x = Math.random() * canvas.width;
            }
        }
        
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation * Math.PI / 180);
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            ctx.restore();
        }
    }
    
    // Create confetti
    for (let i = 0; i < confettiCount; i++) {
        confetti.push(new Confetto());
    }
    
    // Animation loop
    let animationFrames = 0;
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        confetti.forEach(c => {
            c.update();
            c.draw();
        });
        
        animationFrames++;
        if (animationFrames < 500) { // Run for about 8 seconds
            requestAnimationFrame(animate);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    
    animate();
}

// Initialize on load
createFloatingDecorations();
updateProgress();

// Handle window resize for confetti
window.addEventListener('resize', () => {
    const canvas = document.getElementById('confettiCanvas');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

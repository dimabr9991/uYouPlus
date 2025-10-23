class TerritoryConquestGame {
    constructor() {
        this.player = {
            coins: 1000,
            balls: 0,
            territory: 0
        };
        
        this.bots = [];
        this.countries = [];
        this.balls = [];
        this.round = 1;
        this.timeLeft = 60;
        this.gameRunning = false;
        
        this.countryData = [
            { name: 'USA', flag: '🇺🇸', x: 20, y: 30, width: 120, height: 80 },
            { name: 'Canada', flag: '🇨🇦', x: 25, y: 15, width: 100, height: 60 },
            { name: 'Brazil', flag: '🇧🇷', x: 35, y: 60, width: 80, height: 70 },
            { name: 'UK', flag: '🇬🇧', x: 50, y: 25, width: 60, height: 50 },
            { name: 'France', flag: '🇫🇷', x: 48, y: 35, width: 60, height: 50 },
            { name: 'Germany', flag: '🇩🇪', x: 52, y: 30, width: 60, height: 50 },
            { name: 'Russia', flag: '🇷🇺', x: 60, y: 20, width: 100, height: 60 },
            { name: 'China', flag: '🇨🇳', x: 70, y: 35, width: 80, height: 60 },
            { name: 'Japan', flag: '🇯🇵', x: 80, y: 40, width: 50, height: 40 },
            { name: 'India', flag: '🇮🇳', x: 65, y: 50, width: 70, height: 60 },
            { name: 'Australia', flag: '🇦🇺', x: 75, y: 70, width: 80, height: 50 },
            { name: 'South Africa', flag: '🇿🇦', x: 55, y: 75, width: 60, height: 50 }
        ];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.createCountries();
        this.createBots();
        this.updateUI();
        this.startGame();
    }
    
    setupEventListeners() {
        document.getElementById('send-coins-btn').addEventListener('click', () => {
            this.sendCoins();
        });
        
        document.getElementById('coin-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendCoins();
            }
        });
    }
    
    createCountries() {
        const map = document.getElementById('world-map');
        map.innerHTML = '';
        
        this.countryData.forEach((country, index) => {
            const countryElement = document.createElement('div');
            countryElement.className = 'country';
            countryElement.style.left = `${country.x}%`;
            countryElement.style.top = `${country.y}%`;
            countryElement.style.width = `${country.width}px`;
            countryElement.style.height = `${country.height}px`;
            countryElement.dataset.countryId = index;
            
            countryElement.innerHTML = `
                <div class="country-flag">${country.flag}</div>
                <div class="country-name">${country.name}</div>
                <div class="country-balls">0 balls</div>
            `;
            
            countryElement.addEventListener('click', () => {
                this.attackCountry(index);
            });
            
            map.appendChild(countryElement);
            
            this.countries.push({
                ...country,
                element: countryElement,
                owner: null,
                balls: 0,
                id: index
            });
        });
    }
    
    createBots() {
        const botNames = ['Bot Alpha', 'Bot Beta', 'Bot Gamma', 'Bot Delta'];
        const botColors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4'];
        
        botNames.forEach((name, index) => {
            this.bots.push({
                name: name,
                color: botColors[index],
                coins: 1000,
                balls: 0,
                territory: 0,
                strategy: Math.random() > 0.5 ? 'aggressive' : 'defensive'
            });
        });
    }
    
    sendCoins() {
        const input = document.getElementById('coin-input');
        const amount = parseInt(input.value);
        
        if (amount && amount > 0 && amount <= this.player.coins) {
            this.player.coins -= amount;
            this.player.balls += amount;
            input.value = '';
            this.updateUI();
            this.createBalls(amount, 'player');
        }
    }
    
    createBalls(count, owner) {
        const map = document.getElementById('world-map');
        const mapRect = map.getBoundingClientRect();
        
        for (let i = 0; i < count; i++) {
            const ball = document.createElement('div');
            ball.className = 'ball';
            
            // Random position within map
            const x = Math.random() * (mapRect.width - 8);
            const y = Math.random() * (mapRect.height - 8);
            
            ball.style.left = `${x}px`;
            ball.style.top = `${y}px`;
            
            if (owner === 'player') {
                ball.style.background = 'radial-gradient(circle, #ff6b6b, #ff5252)';
                ball.style.boxShadow = '0 0 10px rgba(255, 107, 107, 0.8)';
            } else {
                ball.style.background = 'radial-gradient(circle, #00ff88, #00cc6a)';
                ball.style.boxShadow = '0 0 10px rgba(0, 255, 136, 0.8)';
            }
            
            map.appendChild(ball);
            this.balls.push({
                element: ball,
                owner: owner,
                x: x,
                y: y
            });
            
            // Remove ball after 3 seconds
            setTimeout(() => {
                if (ball.parentNode) {
                    ball.parentNode.removeChild(ball);
                }
                this.balls = this.balls.filter(b => b.element !== ball);
            }, 3000);
        }
    }
    
    attackCountry(countryId) {
        if (this.player.balls <= 0) return;
        
        const country = this.countries[countryId];
        const ballsToUse = Math.min(this.player.balls, 5); // Use up to 5 balls per attack
        
        this.player.balls -= ballsToUse;
        country.balls += ballsToUse;
        
        // Check if player captures the country
        if (country.balls > (country.owner ? this.bots[country.owner].balls : 0)) {
            country.owner = 'player';
            country.element.classList.add('owned', 'player');
            this.player.territory++;
            country.element.classList.add('territory-captured');
            
            setTimeout(() => {
                country.element.classList.remove('territory-captured');
            }, 500);
        }
        
        this.updateCountryDisplay(countryId);
        this.updateUI();
    }
    
    updateCountryDisplay(countryId) {
        const country = this.countries[countryId];
        const ballsElement = country.element.querySelector('.country-balls');
        ballsElement.textContent = `${country.balls} balls`;
    }
    
    botAction() {
        this.bots.forEach((bot, botIndex) => {
            if (bot.coins > 0) {
                // Bot sends coins based on strategy
                const coinAmount = bot.strategy === 'aggressive' ? 
                    Math.min(bot.coins, Math.floor(Math.random() * 50) + 10) :
                    Math.min(bot.coins, Math.floor(Math.random() * 20) + 5);
                
                bot.coins -= coinAmount;
                bot.balls += coinAmount;
                
                // Create balls for bot
                this.createBalls(coinAmount, `bot-${botIndex}`);
                
                // Bot attacks random country
                if (bot.balls > 0) {
                    const randomCountryId = Math.floor(Math.random() * this.countries.length);
                    const country = this.countries[randomCountryId];
                    const ballsToUse = Math.min(bot.balls, Math.floor(Math.random() * 3) + 1);
                    
                    bot.balls -= ballsToUse;
                    country.balls += ballsToUse;
                    
                    // Check if bot captures the country
                    if (country.balls > (country.owner === 'player' ? this.player.balls : 
                        (country.owner && country.owner !== 'player' ? this.bots[country.owner].balls : 0))) {
                        country.owner = botIndex;
                        country.element.classList.add('owned');
                        country.element.classList.remove('player');
                        bot.territory++;
                        country.element.classList.add('territory-captured');
                        
                        setTimeout(() => {
                            country.element.classList.remove('territory-captured');
                        }, 500);
                    }
                    
                    this.updateCountryDisplay(randomCountryId);
                }
            }
        });
    }
    
    updateUI() {
        document.getElementById('coin-count').textContent = this.player.coins;
        document.getElementById('ball-count').textContent = this.player.balls;
        document.getElementById('territory-count').textContent = this.player.territory;
        document.getElementById('round-number').textContent = this.round;
        document.getElementById('time-left').textContent = `${this.timeLeft}s`;
        
        this.updateLeaderboard();
    }
    
    updateLeaderboard() {
        const leaderboard = document.getElementById('leaderboard-list');
        const players = [
            { name: 'You', territory: this.player.territory, isPlayer: true },
            ...this.bots.map((bot, index) => ({ name: bot.name, territory: bot.territory, isPlayer: false }))
        ];
        
        players.sort((a, b) => b.territory - a.territory);
        
        leaderboard.innerHTML = players.map((player, index) => `
            <div class="leaderboard-entry ${player.isPlayer ? 'player' : ''}">
                <span class="leaderboard-rank">#${index + 1}</span>
                <span class="leaderboard-name">${player.name}</span>
                <span class="leaderboard-territory">${player.territory} territories</span>
            </div>
        `).join('');
    }
    
    startGame() {
        this.gameRunning = true;
        this.gameLoop();
    }
    
    gameLoop() {
        if (!this.gameRunning) return;
        
        // Bot actions every 2 seconds
        if (this.timeLeft % 2 === 0) {
            this.botAction();
        }
        
        // Update time
        this.timeLeft--;
        
        if (this.timeLeft <= 0) {
            this.endRound();
        } else {
            this.updateUI();
            setTimeout(() => this.gameLoop(), 1000);
        }
    }
    
    endRound() {
        this.round++;
        this.timeLeft = 60;
        
        // Reset some balls but keep territory
        this.player.balls = Math.floor(this.player.balls * 0.5);
        this.bots.forEach(bot => {
            bot.balls = Math.floor(bot.balls * 0.5);
        });
        
        // Give players more coins
        this.player.coins += 200;
        this.bots.forEach(bot => {
            bot.coins += 200;
        });
        
        this.updateUI();
        
        if (this.gameRunning) {
            setTimeout(() => this.gameLoop(), 1000);
        }
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new TerritoryConquestGame();
});
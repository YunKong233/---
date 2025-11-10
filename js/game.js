// 核心游戏逻辑

class Game {
    constructor() {
        this.chambers = []; // 6个弹槽，true=实弹，false=空弹
        this.currentChamber = 0; // 当前弹槽位置
        this.playerHealth = 3;
        this.opponentHealth = 3;
        this.isPlayerTurn = true;
        this.gameOver = false;
        
        // 道具数量
        this.items = {
            flashlight: 1,  // 手电筒：查看当前子弹
            cigarette: 1,   // 香烟：恢复1点生命
            handcuffs: 1,   // 手铐：跳过对手回合
            magnifier: 1,   // 放大镜：查看下一发子弹
            beer: 1         // 啤酒：移除当前子弹
        };
        
        // 已查看的弹槽（用于道具效果）
        this.revealedChambers = new Set();
        this.handcuffed = false; // 是否被手铐束缚
    }
    
    // 初始化游戏
    init() {
        this.reset();
        this.generateChambers();
        
        // 初始化3D场景
        if (typeof initRevolver3D === 'function') {
            initRevolver3D();
        }
        
        this.updateUI();
    }
    
    // 重置游戏状态
    reset() {
        this.chambers = [];
        this.currentChamber = 0;
        this.playerHealth = 3;
        this.opponentHealth = 3;
        this.isPlayerTurn = true;
        this.gameOver = false;
        this.revealedChambers.clear();
        this.handcuffed = false;
        
        // 重置道具
        this.items = {
            flashlight: 1,
            cigarette: 1,
            handcuffs: 1,
            magnifier: 1,
            beer: 1
        };
        
        // 重置3D场景
        const revolver3D = typeof getRevolver3D === 'function' ? getRevolver3D() : null;
        if (revolver3D) {
            revolver3D.reset();
        }
    }
    
    // 生成弹槽（1-2发实弹）
    generateChambers() {
        const liveCount = randomInt(1, 2);
        this.chambers = Array(6).fill(false);
        
        // 随机放置实弹
        const livePositions = [];
        while (livePositions.length < liveCount) {
            const pos = randomInt(0, 5);
            if (!livePositions.includes(pos)) {
                livePositions.push(pos);
            }
        }
        
        livePositions.forEach(pos => {
            this.chambers[pos] = true;
        });
        
        // 随机旋转到起始位置
        this.currentChamber = randomInt(0, 5);
    }
    
    // 旋转弹槽
    rotateChambers() {
        const chambersElement = document.getElementById('chambers');
        if (chambersElement) {
            chambersElement.classList.add('rotating');
        }
        
        // 更新3D场景旋转
        const revolver3D = typeof getRevolver3D === 'function' ? getRevolver3D() : null;
        if (revolver3D) {
            revolver3D.rotateChambers();
        }
        
        setTimeout(() => {
            this.currentChamber = (this.currentChamber + 1) % 6;
            if (chambersElement) {
                chambersElement.classList.remove('rotating');
            }
            this.updateChamberDisplay();
        }, 500);
    }
    
    // 射击自己
    async shootSelf() {
        if (!this.isPlayerTurn || this.gameOver) return;
        
        const isLive = this.chambers[this.currentChamber];
        this.rotateChambers();
        
        await delay(600);
        
        // 触发3D射击效果
        const revolver3D = typeof getRevolver3D === 'function' ? getRevolver3D() : null;
        if (revolver3D) {
            revolver3D.shootEffect();
        }
        
        if (isLive) {
            this.playerHealth--;
            showMessage('💥 你中弹了！-1 生命值', 2000);
        } else {
            showMessage('✓ 安全！空弹', 2000);
        }
        
        this.updateHealth();
        await delay(1000);
        
        if (this.checkGameOver()) return;
        
        // 玩家射击自己后，下一个回合仍然是玩家
        // 不调用 nextTurn()，保持玩家回合
    }
    
    // 射击对手
    async shootOpponent() {
        if (!this.isPlayerTurn || this.gameOver) return;
        
        const isLive = this.chambers[this.currentChamber];
        this.rotateChambers();
        
        await delay(600);
        
        // 触发3D射击效果
        const revolver3D = typeof getRevolver3D === 'function' ? getRevolver3D() : null;
        if (revolver3D) {
            revolver3D.shootEffect();
        }
        
        if (isLive) {
            this.opponentHealth--;
            showMessage('💥 对手中弹！-1 生命值', 2000);
        } else {
            showMessage('✓ 空弹，对手安全', 2000);
        }
        
        this.updateHealth();
        await delay(1000);
        
        if (this.checkGameOver()) return;
        
        this.nextTurn();
    }
    
    // 使用道具
    async useItem(itemName) {
        if (!this.isPlayerTurn || this.gameOver) return;
        if (this.items[itemName] <= 0) return;
        
        this.items[itemName]--;
        this.updateItemsUI();
        
        switch (itemName) {
            case 'flashlight':
                await this.useFlashlight();
                break;
            case 'cigarette':
                await this.useCigarette();
                break;
            case 'handcuffs':
                await this.useHandcuffs();
                break;
            case 'magnifier':
                await this.useMagnifier();
                break;
            case 'beer':
                await this.useBeer();
                break;
        }
        
        // 使用道具后不自动切换回合，玩家可以继续操作
    }
    
    // 手电筒：查看当前子弹
    async useFlashlight() {
        const isLive = this.chambers[this.currentChamber];
        this.revealedChambers.add(this.currentChamber);
        
        if (isLive) {
            showMessage('🔦 当前是实弹！', 2000);
        } else {
            showMessage('🔦 当前是空弹', 2000);
        }
        
        this.updateChamberDisplay();
    }
    
    // 香烟：恢复1点生命
    async useCigarette() {
        if (this.playerHealth < 3) {
            this.playerHealth++;
            showMessage('🚬 恢复 1 点生命值', 2000);
            this.updateHealth();
        } else {
            showMessage('🚬 生命值已满', 2000);
            this.items.cigarette++; // 返还道具
        }
    }
    
    // 手铐：跳过对手一回合
    async useHandcuffs() {
        this.handcuffed = true;
        showMessage('🔗 对手被束缚，将跳过下一回合', 2000);
    }
    
    // 放大镜：查看下一发子弹
    async useMagnifier() {
        const nextChamber = (this.currentChamber + 1) % 6;
        const isLive = this.chambers[nextChamber];
        this.revealedChambers.add(nextChamber);
        
        if (isLive) {
            showMessage('🔍 下一发是实弹！', 2000);
        } else {
            showMessage('🔍 下一发是空弹', 2000);
        }
        
        this.updateChamberDisplay();
    }
    
    // 啤酒：移除当前子弹
    async useBeer() {
        const current = this.chambers[this.currentChamber];
        this.chambers[this.currentChamber] = false;
        
        if (current) {
            showMessage('🍺 移除当前实弹，现在是空弹', 2000);
        } else {
            showMessage('🍺 当前已是空弹', 2000);
        }
        
        this.updateChamberDisplay();
    }
    
    // 下一回合
    nextTurn() {
        if (this.handcuffed && !this.isPlayerTurn) {
            // 对手被手铐束缚，跳过回合
            this.handcuffed = false;
            showMessage('🔗 对手被束缚，跳过回合', 2000);
            this.isPlayerTurn = true;
            this.updateTurnIndicator();
            return;
        }
        
        this.isPlayerTurn = !this.isPlayerTurn;
        this.updateTurnIndicator();
        
        if (!this.isPlayerTurn && !this.gameOver) {
            // AI回合
            setTimeout(() => this.aiTurn(), 1500);
        }
    }
    
    // AI回合逻辑
    async aiTurn() {
        if (this.gameOver) return;
        
        showMessage('对手思考中...', 1000);
        await delay(1500);
        
        // AI简单策略：优先射击玩家，如果生命值低且有香烟则使用
        const decisions = [];
        
        // 如果生命值低于2且有香烟，使用香烟
        if (this.opponentHealth < 2 && Math.random() > 0.5) {
            decisions.push('cigarette');
        }
        
        // 随机选择射击自己或玩家
        if (Math.random() > 0.3) {
            decisions.push('shootPlayer');
        } else {
            decisions.push('shootSelf');
        }
        
        // 执行决策
        for (const decision of decisions) {
            if (this.gameOver) break;
            
            if (decision === 'cigarette') {
                if (this.opponentHealth < 3) {
                    this.opponentHealth++;
                    showMessage('🚬 对手使用香烟，恢复 1 点生命值', 2000);
                    this.updateHealth();
                    await delay(2000);
                }
            } else if (decision === 'shootPlayer') {
                const isLive = this.chambers[this.currentChamber];
                this.rotateChambers();
                await delay(600);
                
                // 触发3D射击效果
                const revolver3D = typeof getRevolver3D === 'function' ? getRevolver3D() : null;
                if (revolver3D) {
                    revolver3D.shootEffect();
                }
                
                if (isLive) {
                    this.playerHealth--;
                    showMessage('💥 你被击中！-1 生命值', 2000);
                } else {
                    showMessage('✓ 对手射击，空弹', 2000);
                }
                
                this.updateHealth();
                await delay(1000);
                
                if (this.checkGameOver()) return;
            } else if (decision === 'shootSelf') {
                const isLive = this.chambers[this.currentChamber];
                this.rotateChambers();
                await delay(600);
                
                // 触发3D射击效果
                const revolver3D = typeof getRevolver3D === 'function' ? getRevolver3D() : null;
                if (revolver3D) {
                    revolver3D.shootEffect();
                }
                
                if (isLive) {
                    this.opponentHealth--;
                    showMessage('💥 对手中弹！-1 生命值', 2000);
                } else {
                    showMessage('✓ 对手射击自己，空弹', 2000);
                }
                
                this.updateHealth();
                await delay(1000);
                
                if (this.checkGameOver()) return;
            }
        }
        
        if (!this.gameOver) {
            this.nextTurn();
        }
    }
    
    // 检查游戏结束
    checkGameOver() {
        if (this.playerHealth <= 0) {
            this.gameOver = true;
            this.endGame(false);
            return true;
        }
        if (this.opponentHealth <= 0) {
            this.gameOver = true;
            this.endGame(true);
            return true;
        }
        return false;
    }
    
    // 结束游戏
    endGame(playerWon) {
        setTimeout(() => {
            switchScreen('game-over-screen');
            const title = document.getElementById('game-over-title');
            const message = document.getElementById('game-over-message');
            
            if (playerWon) {
                title.textContent = '胜利！';
                title.style.color = '#4ade80';
                message.textContent = '恭喜你击败了对手！';
            } else {
                title.textContent = '失败';
                title.style.color = '#ff4757';
                message.textContent = '你的生命值归零，游戏结束。';
            }
        }, 2000);
    }
    
    // 更新UI
    updateUI() {
        this.updateChamberDisplay();
        this.updateHealth();
        this.updateTurnIndicator();
        this.updateItemsUI();
    }
    
    // 更新弹槽显示
    updateChamberDisplay() {
        // 更新2D UI（备用）
        const chambers = document.querySelectorAll('.chamber');
        chambers.forEach((chamber, index) => {
            chamber.classList.remove('active', 'revealed', 'live', 'blank');
            
            if (index === this.currentChamber) {
                chamber.classList.add('active');
            }
            
            if (this.revealedChambers.has(index)) {
                chamber.classList.add('revealed');
                if (this.chambers[index]) {
                    chamber.classList.add('live');
                } else {
                    chamber.classList.add('blank');
                }
            }
        });
        
        // 更新3D场景
        const revolver3D = typeof getRevolver3D === 'function' ? getRevolver3D() : null;
        if (revolver3D) {
            revolver3D.updateChambers(
                this.chambers,
                this.currentChamber,
                this.revealedChambers
            );
        }
    }
    
    // 更新生命值显示
    updateHealth() {
        const playerHearts = document.querySelectorAll('#player-health .heart');
        const opponentHearts = document.querySelectorAll('#opponent-health .heart');
        
        playerHearts.forEach((heart, index) => {
            if (index < this.playerHealth) {
                heart.classList.remove('lost');
            } else {
                heart.classList.add('lost');
            }
        });
        
        opponentHearts.forEach((heart, index) => {
            if (index < this.opponentHealth) {
                heart.classList.remove('lost');
            } else {
                heart.classList.add('lost');
            }
        });
    }
    
    // 更新回合提示
    updateTurnIndicator() {
        const indicator = document.getElementById('turn-indicator');
        const turnText = indicator.querySelector('.turn-text');
        
        if (this.isPlayerTurn) {
            turnText.textContent = '你的回合';
            indicator.style.borderColor = '#4ade80';
            turnText.style.color = '#4ade80';
        } else {
            turnText.textContent = '对手回合';
            indicator.style.borderColor = '#ff4757';
            turnText.style.color = '#ff4757';
        }
    }
    
    // 更新道具UI
    updateItemsUI() {
        Object.keys(this.items).forEach(itemName => {
            const countElement = document.getElementById(`item-${itemName}-count`);
            const itemSlot = document.querySelector(`[data-item="${itemName}"]`);
            
            if (countElement) {
                countElement.textContent = this.items[itemName];
            }
            
            if (itemSlot) {
                if (this.items[itemName] <= 0) {
                    itemSlot.classList.add('disabled');
                } else {
                    itemSlot.classList.remove('disabled');
                }
            }
        });
    }
}

// 创建游戏实例
const game = new Game();


// UI交互处理

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    initMenu();
    initGame();
});

// 初始化主菜单
function initMenu() {
    const startBtn = document.getElementById('start-btn');
    const rulesBtn = document.getElementById('rules-btn');
    const backBtn = document.getElementById('back-btn');
    
    startBtn.addEventListener('click', () => {
        switchScreen('game-screen');
        game.init();
    });
    
    rulesBtn.addEventListener('click', () => {
        switchScreen('rules-screen');
    });
    
    backBtn.addEventListener('click', () => {
        switchScreen('main-menu');
    });
}

// 初始化游戏界面
function initGame() {
    // 射击按钮
    const shootSelfBtn = document.getElementById('shoot-self-btn');
    const shootOpponentBtn = document.getElementById('shoot-opponent-btn');
    
    shootSelfBtn.addEventListener('click', () => {
        if (game.isPlayerTurn && !game.gameOver) {
            game.shootSelf();
        }
    });
    
    shootOpponentBtn.addEventListener('click', () => {
        if (game.isPlayerTurn && !game.gameOver) {
            game.shootOpponent();
        }
    });
    
    // 道具点击事件
    const itemSlots = document.querySelectorAll('.item-slot');
    itemSlots.forEach(slot => {
        slot.addEventListener('click', () => {
            if (game.gameOver || !game.isPlayerTurn) return;
            
            const itemName = slot.getAttribute('data-item');
            if (game.items[itemName] > 0) {
                game.useItem(itemName);
            }
        });
    });
    
    // 游戏结束按钮
    const restartBtn = document.getElementById('restart-btn');
    const menuBtn = document.getElementById('menu-btn');
    
    restartBtn.addEventListener('click', () => {
        switchScreen('game-screen');
        game.init();
    });
    
    menuBtn.addEventListener('click', () => {
        switchScreen('main-menu');
    });
    
    // 禁用按钮状态更新
    setInterval(() => {
        const isPlayerTurn = game.isPlayerTurn && !game.gameOver;
        shootSelfBtn.disabled = !isPlayerTurn;
        shootOpponentBtn.disabled = !isPlayerTurn;
    }, 100);
}


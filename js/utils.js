// 工具函数

// 显示消息
function showMessage(text, duration = 2000) {
    const messageArea = document.getElementById('message-area');
    messageArea.textContent = text;
    messageArea.classList.add('show');
    
    setTimeout(() => {
        messageArea.classList.remove('show');
    }, duration);
}

// 切换屏幕
function switchScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// 随机数生成
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 数组洗牌
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// 延迟函数
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


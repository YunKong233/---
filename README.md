# 恶魔轮盘游戏

一个基于网页的恶魔轮盘（Russian Roulette）游戏，采用像素风格设计，包含完整的道具系统和**3D左轮手枪模型**。

## 游戏特色

- 🎮 经典的轮盘游戏机制
- 🎨 像素风格UI设计
- 🛠️ 丰富的道具系统
- 🤖 AI对手
- 📱 响应式设计，支持移动端
- 🎯 **3D左轮手枪模型**（使用Three.js渲染）
- ✨ **3D动画效果**（转轮旋转、射击闪光、后坐力）

## 游戏规则

### 基本规则
- 左轮手枪有6个弹槽，随机放置1-2发实弹
- 玩家和AI各3点生命值
- 轮流选择射击自己或对手
- 实弹造成1点伤害，空弹安全
- 生命值归零即失败

### 道具说明
- **🔦 手电筒**：查看当前子弹类型（实弹/空弹）
- **🚬 香烟**：恢复1点生命值
- **🔗 手铐**：跳过对手一回合
- **🔍 放大镜**：查看下一发子弹类型
- **🍺 啤酒**：移除当前子弹（变为空弹）

## 技术栈

- HTML5
- CSS3（像素风格动画）
- 原生JavaScript (ES6+)
- **Three.js**（3D渲染引擎）

## 本地运行

1. 克隆或下载项目
2. 直接在浏览器中打开 `index.html` 文件
3. 或者使用本地服务器：
   ```bash
   # 使用Python
   python -m http.server 8000
   
   # 使用Node.js
   npx http-server
   ```

## GitHub Pages 部署

### 方法一：使用根目录部署

1. 将项目推送到GitHub仓库
2. 在仓库设置中：
   - 进入 Settings > Pages
   - Source 选择 "Deploy from a branch"
   - Branch 选择 "main"（或你的主分支）
   - Folder 选择 "/ (root)"
   - 点击 Save

### 方法二：使用 docs 文件夹部署

1. 将项目文件复制到 `docs/` 文件夹
2. 在仓库设置中：
   - 进入 Settings > Pages
   - Source 选择 "Deploy from a branch"
   - Branch 选择 "main"
   - Folder 选择 "/docs"
   - 点击 Save

部署完成后，访问 `https://你的用户名.github.io/仓库名/` 即可。

## 项目结构

```
自创小游戏/
├── index.html          # 主页面
├── css/
│   └── style.css      # 像素风格样式
├── js/
│   ├── game.js        # 核心游戏逻辑
│   ├── ui.js          # UI交互处理
│   ├── utils.js       # 工具函数
│   └── scene3d.js     # 3D场景管理（新增）
├── README.md          # 项目说明
└── .gitignore         # Git忽略文件
```

## 开发说明

- `game.js`: 包含游戏核心逻辑，包括轮盘系统、回合管理、道具系统、AI逻辑等
- `ui.js`: 处理所有UI交互事件
- `utils.js`: 提供工具函数，如消息显示、屏幕切换等
- `style.css`: 像素风格的样式和动画效果
- **`scene3d.js`**: 3D场景管理，使用Three.js创建和渲染3D左轮手枪模型，包括转轮旋转、弹槽状态显示、射击特效等

## 浏览器兼容性

- Chrome/Edge (推荐，完整支持WebGL)
- Firefox (完整支持WebGL)
- Safari (完整支持WebGL)
- 移动端浏览器（支持WebGL的设备）

**注意**：3D功能需要浏览器支持WebGL。如果浏览器不支持WebGL，游戏会自动降级到2D模式。

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！


# 指尖单词 · Kids Typing Game

一款专为小朋友设计的**极简网页版英语打字练习小游戏**。  
结合**标准十指盲打指法**与**小学英语核心词汇**，从基准键到全键盘短语共 8 关由易到难，零依赖、无广告、打开即玩。

> **在线试玩（GitHub Pages）**：[https://scfxp911.github.io/kids-typing-game/](https://scfxp911.github.io/kids-typing-game/)

![游戏主界面预览](assets/preview.png)

---

## 核心特色

- **极简专注，零干扰设计**：暖米白护眼底色，无倒计时压迫、无复杂仪表盘和啰嗦说明，让孩子专注在字母与单词本身。
- **8 关由易到难 × 小学英语词汇**：严格遵循「基准键 → 中排 → 上排 → 下排 → 全键盘长词 → 空格短语」的触打进阶节奏，每关 8 个词，1–2 分钟即可获得闯关成就感。
- **标准手势与放手姿势图示（可一键展开/收起）**：
  - **手指摆放位置图**：俯视展示双手十指在 `A S D F`、`J K L ;`（`F/J` 凸点）及空格键上的标准位置与颜色分区。
  - **手掌搭建姿势图**：侧视展示手腕放平、手指自然微弯如轻握小球的正确手型。
  - **实时双手指形提示**：练习时底部可视化键盘与双手指形会同步高亮当前按键对应的手指。
- **温柔正向的音效与动效**：
  - 敲对触发五声音阶木琴音效 + 星光粒子迸发，敲错仅轻柔震动提示不吓人。
  - 内置英语单词自然朗读（基于浏览器 Web Speech API），支持点击小喇叭重听。
  - 闯关成功触发全屏彩带烟花、通关旋律、三星动画与鼓励语，星级进度自动保存至本地浏览器。
- **中文输入法友好**：基于物理键码（`KeyboardEvent.code`）识别按键，即便忘记切换英文输入法或误开 CapsLock 也能流畅打字。

### 手势与放手图示预览

| 手指摆放位置（俯视） | 手掌搭建姿势（侧视） |
| :---: | :---: |
| ![手指摆放位置](assets/hand-home-row.jpg) | ![手掌搭建姿势](assets/hand-posture-arch.jpg) |

---

## 8 关渐进式课程一览

| 关卡 | 名称 | 训练重点 | 代表词汇 |
| :---: | :--- | :--- | :--- |
| 第 1 关 | 指尖安家 | 基准键起步（`F/J` 凸点定位） | `fj`, `dk`, `sl`, `dad`, `all`, `add`, `ask`, `sad` |
| 第 2 关 | 中排小词 | 中排全键（`A–L`） | `has`, `flag`, `glad`, `fall`, `half`, `glass`, `salad` |
| 第 3 关 | 向上伸展 | 中排 + 上排（3–4 字母） | `red`, `dog`, `hat`, `pig`, `eye`, `tea`, `toy`, `star` |
| 第 4 关 | 快乐果园 | 中排 + 上排进阶（4–5 字母） | `tree`, `fish`, `pear`, `frog`, `girl`, `apple`, `tiger`, `water` |
| 第 5 关 | 向下探险 | 解锁下排键（`Z–M`） | `cat`, `sun`, `bus`, `box`, `zoo`, `milk`, `love`, `moon` |
| 第 6 关 | 校园日常 | 全键盘核心小学词 | `book`, `bird`, `cake`, `hand`, `panda`, `happy`, `music`, `cloud` |
| 第 7 关 | 词汇达人 | 全键盘 6–7 字母长词 | `banana`, `rabbit`, `school`, `orange`, `friend`, `pencil`, `summer`, `rainbow` |
| 第 8 关 | 短语闯关 | 大拇指空格键 + 常用短语 | `my cat`, `red sun`, `big dog`, `blue sky`, `good job`, `ice cream`, `happy day` |

---

## 快速开始

本项目为**纯静态前端项目**（原生 HTML / CSS / JavaScript，零构建、零外部依赖）：

### 方式一：直接在线打开
访问 GitHub Pages 链接：[https://scfxp911.github.io/kids-typing-game/](https://scfxp911.github.io/kids-typing-game/)

### 方式二：下载到本地离线玩
```bash
git clone https://github.com/scfxp911/kids-typing-game.git
```
下载后直接双击打开 `index.html`，或在项目目录启动任意静态服务：
```bash
cd kids-typing-game
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

---

## 自定义词库

所有关卡与词汇均集中在 [`words.js`](words.js) 中，结构清晰，家长或老师可直接按孩子年级增改单词：

```js
{ text: 'apple', zh: '苹果', icon: '🍎', speak: true }
```

## 项目结构

```text
kids-typing-game/
├── index.html                 # 极简页面结构与双手指形矢量图示
├── styles.css                 # 暖米白极简样式、3D 键帽与折叠面板动效
├── words.js                   # 8 关小学英语词汇与十指键位分区映射
├── audio.js                   # Web Audio 五声音阶合成音效与单词朗读引擎
├── app.js                     # 打字状态机、粒子烟花画布与本地进度存储
├── assets/
│   ├── hand-home-row.jpg      # 基准键手指摆放位置俯视图
│   ├── hand-posture-arch.jpg  # 手掌自然拱起姿势侧视图
│   └── preview.png            # 游戏主界面预览图
└── LICENSE                    # MIT 开源协议
```

## 开源协议

本项目基于 [MIT License](LICENSE) 开源，欢迎自由使用、分享和二次创作。

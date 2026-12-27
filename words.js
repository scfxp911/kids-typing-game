// 8-stage progressive elementary English vocabulary & touch-typing curriculum
// Strictly ordered from home-row basics to full keyboard + Spacebar phrases

window.TYPING_DATA = {
  // Finger definitions: id, label, shortLabel, hand, color, softBg
  FINGERS: {
    'L-pinky':  { id: 'L-pinky',  label: '左手 · 小指',   short: '小指', hand: 'left',  color: '#F46B7D', soft: '#FFE4E8' },
    'L-ring':   { id: 'L-ring',   label: '左手 · 无名指', short: '无名指', hand: 'left',  color: '#F59E0B', soft: '#FEF3C7' },
    'L-middle': { id: 'L-middle', label: '左手 · 中指',   short: '中指', hand: 'left',  color: '#10B981', soft: '#D1FAE5' },
    'L-index':  { id: 'L-index',  label: '左手 · 食指',   short: '食指', hand: 'left',  color: '#3B82F6', soft: '#DBEAFE' },
    'R-index':  { id: 'R-index',  label: '右手 · 食指',   short: '食指', hand: 'right', color: '#6366F1', soft: '#E0E7FF' },
    'R-middle': { id: 'R-middle', label: '右手 · 中指',   short: '中指', hand: 'right', color: '#14B8A6', soft: '#CCFBF1' },
    'R-ring':   { id: 'R-ring',   label: '右手 · 无名指', short: '无名指', hand: 'right', color: '#F59E0B', soft: '#FEF3C7' },
    'R-pinky':  { id: 'R-pinky',  label: '右手 · 小指',   short: '小指', hand: 'right', color: '#A855F7', soft: '#F3E8FF' },
    'thumb':    { id: 'thumb',    label: '大拇指 · 空格', short: '大拇指', hand: 'both',  color: '#64748B', soft: '#E2E8F0' }
  },

  // Standard QWERTY finger mapping
  KEY_TO_FINGER: {
    q: 'L-pinky',  a: 'L-pinky',  z: 'L-pinky',
    w: 'L-ring',   s: 'L-ring',   x: 'L-ring',
    e: 'L-middle', d: 'L-middle', c: 'L-middle',
    r: 'L-index',  f: 'L-index',  v: 'L-index',
    t: 'L-index',  g: 'L-index',  b: 'L-index',
    y: 'R-index',  h: 'R-index',  n: 'R-index',
    u: 'R-index',  j: 'R-index',  m: 'R-index',
    i: 'R-middle', k: 'R-middle', ',': 'R-middle',
    o: 'R-ring',   l: 'R-ring',   '.': 'R-ring',
    p: 'R-pinky',  ';': 'R-pinky',
    ' ': 'thumb'
  },

  // Clean keyboard rows (minimal letter keys + spacebar)
  KEYBOARD_ROWS: [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.']
  ],

  // Encouraging stage-clear messages
  PRAISES: [
    '太棒了！小指尖找到家啦！',
    '好厉害！敲字像弹钢琴一样顺！',
    '闯关成功！你的手指越来越灵活啦！',
    '真出色！又记住好多小学单词！',
    '超棒的节奏！小小打字星就是你！',
    '太稳啦！键盘上的字母都听你的！',
    '哇塞！长单词也完全难不倒你！',
    '完美大通关！你是真正的小小打字大师！'
  ],

  // 8 Progressive Stages: Easy -> Hard, paired with elementary English vocabulary
  STAGES: [
    {
      id: 1,
      name: '指尖安家',
      tag: '基准键起步',
      words: [
        { text: 'fj',  zh: '左右食指 · 摸凸点', icon: '👆', speak: false },
        { text: 'dk',  zh: '左右中指',          icon: '✌️', speak: false },
        { text: 'sl',  zh: '左右无名指',        icon: '🖐️', speak: false },
        { text: 'dad', zh: '爸爸',              icon: '👨', speak: true },
        { text: 'all', zh: '全部',              icon: '✨', speak: true },
        { text: 'add', zh: '加法',              icon: '➕', speak: true },
        { text: 'ask', zh: '提问',              icon: '🙋', speak: true },
        { text: 'sad', zh: '难过',              icon: '😢', speak: true }
      ]
    },
    {
      id: 2,
      name: '中排小词',
      tag: '中排全键',
      words: [
        { text: 'has',   zh: '有',     icon: '🎁', speak: true },
        { text: 'flag',  zh: '旗子',   icon: '🚩', speak: true },
        { text: 'glad',  zh: '开心',   icon: '😊', speak: true },
        { text: 'fall',  zh: '秋天',   icon: '🍂', speak: true },
        { text: 'half',  zh: '一半',   icon: '🌗', speak: true },
        { text: 'hall',  zh: '大厅',   icon: '🏛️', speak: true },
        { text: 'glass', zh: '玻璃杯', icon: '🥛', speak: true },
        { text: 'salad', zh: '沙拉',   icon: '🥗', speak: true }
      ]
    },
    {
      id: 3,
      name: '向上伸展',
      tag: '中排 + 上排',
      words: [
        { text: 'red',  zh: '红色', icon: '🔴', speak: true },
        { text: 'dog',  zh: '小狗', icon: '🐶', speak: true },
        { text: 'hat',  zh: '帽子', icon: '🎩', speak: true },
        { text: 'pig',  zh: '小猪', icon: '🐷', speak: true },
        { text: 'eye',  zh: '眼睛', icon: '👀', speak: true },
        { text: 'tea',  zh: '茶',   icon: '🍵', speak: true },
        { text: 'toy',  zh: '玩具', icon: '🧸', speak: true },
        { text: 'star', zh: '星星', icon: '⭐', speak: true }
      ]
    },
    {
      id: 4,
      name: '快乐果园',
      tag: '上排进阶词',
      words: [
        { text: 'tree',  zh: '大树', icon: '🌳', speak: true },
        { text: 'fish',  zh: '小鱼', icon: '🐟', speak: true },
        { text: 'pear',  zh: '梨子', icon: '🍐', speak: true },
        { text: 'frog',  zh: '青蛙', icon: '🐸', speak: true },
        { text: 'girl',  zh: '女孩', icon: '👧', speak: true },
        { text: 'apple', zh: '苹果', icon: '🍎', speak: true },
        { text: 'tiger', zh: '老虎', icon: '🐯', speak: true },
        { text: 'water', zh: '水',   icon: '💧', speak: true }
      ]
    },
    {
      id: 5,
      name: '向下探险',
      tag: '解锁下排键',
      words: [
        { text: 'cat',  zh: '小猫',   icon: '🐱', speak: true },
        { text: 'sun',  zh: '太阳',   icon: '☀️', speak: true },
        { text: 'bus',  zh: '公交车', icon: '🚌', speak: true },
        { text: 'box',  zh: '盒子',   icon: '📦', speak: true },
        { text: 'zoo',  zh: '动物园', icon: '🦁', speak: true },
        { text: 'milk', zh: '牛奶',   icon: '🥛', speak: true },
        { text: 'love', zh: '爱',     icon: '❤️', speak: true },
        { text: 'moon', zh: '月亮',   icon: '🌙', speak: true }
      ]
    },
    {
      id: 6,
      name: '校园日常',
      tag: '全键盘单词',
      words: [
        { text: 'book',  zh: '书本', icon: '📖', speak: true },
        { text: 'bird',  zh: '小鸟', icon: '🐦', speak: true },
        { text: 'cake',  zh: '蛋糕', icon: '🍰', speak: true },
        { text: 'hand',  zh: '小手', icon: '✋', speak: true },
        { text: 'panda', zh: '熊猫', icon: '🐼', speak: true },
        { text: 'happy', zh: '开心', icon: '😄', speak: true },
        { text: 'music', zh: '音乐', icon: '🎵', speak: true },
        { text: 'cloud', zh: '白云', icon: '☁️', speak: true }
      ]
    },
    {
      id: 7,
      name: '词汇达人',
      tag: '进阶长单词',
      words: [
        { text: 'banana',  zh: '香蕉', icon: '🍌', speak: true },
        { text: 'rabbit',  zh: '兔子', icon: '🐰', speak: true },
        { text: 'school',  zh: '学校', icon: '🏫', speak: true },
        { text: 'orange',  zh: '橙子', icon: '🍊', speak: true },
        { text: 'friend',  zh: '朋友', icon: '🤝', speak: true },
        { text: 'pencil',  zh: '铅笔', icon: '✏️', speak: true },
        { text: 'summer',  zh: '夏天', icon: '🏖️', speak: true },
        { text: 'rainbow', zh: '彩虹', icon: '🌈', speak: true }
      ]
    },
    {
      id: 8,
      name: '短语闯关',
      tag: '空格键挑战',
      words: [
        { text: 'my cat',    zh: '我的小猫',   icon: '🐱', speak: true },
        { text: 'red sun',   zh: '红太阳',     icon: '☀️', speak: true },
        { text: 'big dog',   zh: '大狗',       icon: '🐶', speak: true },
        { text: 'blue sky',  zh: '蓝天',       icon: '🌤️', speak: true },
        { text: 'good job',  zh: '干得好',     icon: '👏', speak: true },
        { text: 'new book',  zh: '新书',       icon: '📖', speak: true },
        { text: 'ice cream', zh: '冰淇淋',     icon: '🍦', speak: true },
        { text: 'happy day', zh: '开心的一天', icon: '🎉', speak: true }
      ]
    }
  ]
};

// 大屏和手机页共用的资料
const HEROES=[
 {id:'tiger',name:'虎魄',role:'拳师',c:'#ff8a3c',from:'马来亚虎',lines:['题目再凶，也凶不过我。','老虎不发威，你当我来睡觉？','今天这一章，我一拳一题。']},
 {id:'bird',name:'犀翎',role:'弓手',c:'#ffd447',from:'犀鸟',lines:['看准了才放箭，看懂了才下笔。','飞过整片雨林，就为了坐这个位子。','目标锁定：最后一题。']},
 {id:'flower',name:'霸王花',role:'法师',c:'#ff5d6c',from:'莱佛士花',lines:['我一开花，全场都闻到……是知识的味道。','一年开一次花，一周上一次课。','别靠太近，我在专心。']},
 {id:'wau',name:'月鸢',role:'剑客',c:'#3fdcc4',from:'月亮风筝',lines:['风往哪里吹，我的分数就往哪里飞。','线在我手上，今天也飞得稳。','放心，我不是来放风筝的。']},
 {id:'rock',name:'神山',role:'守卫',c:'#8fb4d9',from:'京那巴鲁山',lines:['四千零九十五米我都站得稳，何况一张考卷。','有我挡着，你们慢慢想。','山不会走，我也不会走神。']},
 {id:'storm',name:'小霆',role:'伞客',c:'#a98bff',from:'下午的雷阵雨',lines:['外面下大雨？那是我的出场音乐。','伞可以忘记带，功课不可以。','轰隆一声，我到了。']}
];
const MOODS=['精神不错','普通','有点累'];
const MARKS=[['ok','听懂了'],['re','再讲一次'],['up','我要发言']];
// 老师没有填“今天的题目”时，按科目给学生选
const TOPICS=[[/数学|math|MM/i,['代数','几何','概率统计','应用题','清掉功课']],[/科学|science|物理|physic|化学|chem|生物|bio/i,['新概念','实验题','计算题','背重点','清掉功课']],[/历史|sejarah/i,['新课文','背重点','选择题','论述题','清掉功课']],[/./,['语法','作文','阅读理解','生词','清掉功课']]];
const topicsFor=sub=>TOPICS.find(([re])=>re.test(sub||'华文'))[1];
// “中二 / Form 2 / F2 / Tingkatan 2” → 2；不是中学就是 0
const level=g=>{const m=String(g||'').trim().match(/^(?:中学?|form|f|tingkatan|t)\s*([一二三四五1-5])/i);return m?'一二三四五'.indexOf(m[1])+1||+m[1]:0};
const styleOf=g=>{const l=level(g);return l&&l<3?'hero':'night'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const API_OK=/^https:\/\/script\.google\.com\/(?:a\/)?macros\/(?:[\w.-]+\/)?s\/[\w-]+\/exec(?:\?key=\w+)?$/;

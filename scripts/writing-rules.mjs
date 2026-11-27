/**
 * 写作词表：能机械检查的写法只写在这一处，每条带改法与正反例句。
 * 来源：临听月八字站 `tools/writing-rules.mjs` 与 README「写文字和做设计的规则」中的通用条目，
 * 以及本库 DESIGN_PRINCIPLES.md 第一章。纠正过一次的写法，能写成规则的就加进来。
 *
 * where: "copy" 只查界面与组件源码（src/），其余规则文档、脚本、测试也查。
 * except: 先把命中的技术术语或日常用法替换为空白，再查词。
 */
const BODY_FIX = "过程用读取、生成、输入、输出、筛选、匹配、切换；担责任写“担着”；拖拽、碰撞、吞吐这类技术术语照常写";

export const WORD_RULES = [
  {
    name: "身体感动词",
    words: ["盯", "啃", "喂", "喷", "吐", "筛", "撞", "憋", "绷", "扛", "砸", "拽", "咬", "揪", "掐", "捅"],
    except: /筛选|拖拽|拉拽|吞吐|吐鲁番|掐丝|碰撞|喷砂|咬合/g,
    fix: BODY_FIX,
    bad: "先把参考图喂给模型，再筛出结果。",
    good: "先读取参考图，再筛选生成结果。",
  },
  {
    name: "身体感动词",
    words: ["吃"],
    except: /吃(饭|顿|点|喝|完|的东西|东西|一顿|好的|饱|早饭|午饭|晚饭|药)|好吃|多吃|少吃/g,
    fix: BODY_FIX,
    bad: "这个组件吃掉了所有点击。",
    good: "周末一起吃顿饭。",
  },
  {
    name: "促销用语",
    words: ["立即", "限时", "最划算", "早鸟", "爆款", "必备"],
    where: "copy",
    fix: "删掉促销词，按钮直接写动作：获取、解锁、创建、开始使用",
    bad: "限时早鸟价，立即获取。",
    good: "获取完整源码。",
  },
  {
    name: "打包票",
    words: ["一定会", "包你", "神器", "零门槛", "一键搞定"],
    where: "copy",
    fix: "不打包票，写清楚具体能做什么、适用于什么情形",
    bad: "提效神器，一键搞定所有表单。",
    good: "内置校验与错误提示，适用于常见表单。",
  },
  {
    name: "网感词",
    words: ["绝绝子", "yyds", "宝子", "干货满满", "建议收藏", "种草"],
    fix: "用自然、平实的中文，不追求刻意生动",
    bad: "干货满满，建议收藏。",
    good: "本页列出全部属性与默认值。",
  },
  {
    name: "负面标签",
    words: ["差生", "后进生", "学困生", "没出息", "控制欲强"],
    fix: "不贴标签，写成情况描述，如“基础还没有打完整”“这一步容易漏掉”",
    bad: "后进生总是看不懂。",
    good: "这一步容易漏掉。",
  },
  {
    name: "模板句",
    words: ["总的来说", "换句话说", "具体来说", "让我们一起"],
    patterns: [/不是[^。；，！？\n]{0,20}，?而是/g],
    fix: "删掉分析模板和升华句，直接写事实与做法",
    bad: "总的来说，这不是动画问题，而是渲染问题。",
    good: "指针移动时每帧调用 setState，导致整棵子树重渲染。",
  },
  {
    name: "提到 AI 起草",
    words: ["AI 起草", "由 AI 整理", "AI 制作", "由人工智能生成", "人工智能工具起草"],
    fix: "对外文字不写起草时用过 AI，删掉这句",
    bad: "本页说明由 AI 整理。",
    good: "本页列出组件的全部属性。",
  },
];

const blank = (s) => s.replace(/[^\n]/g, "　");

export function wordHits(text, { scope = "docs", allow = [] } = {}) {
  const out = [];
  for (const rule of WORD_RULES) {
    if (rule.where === "copy" && scope !== "copy") continue;
    const plain = rule.except ? String(text).replace(rule.except, blank) : String(text);
    for (const word of rule.words) {
      if (allow.includes(word)) continue;
      for (let i = plain.indexOf(word); i !== -1; i = plain.indexOf(word, i + word.length)) {
        out.push({ rule: rule.name, word, index: i, fix: rule.fix });
      }
    }
    for (const re of rule.patterns || []) {
      for (const m of plain.matchAll(re)) out.push({ rule: rule.name, word: m[0], index: m.index, fix: rule.fix });
    }
  }
  return out.sort((a, b) => a.index - b.index);
}

/** 词表自检：每条的反例必须命中、正例不得命中，返回不满足的规则名。 */
export function selfCheck() {
  return WORD_RULES.filter(
    (r) =>
      !wordHits(r.bad, { scope: "copy" }).some((h) => h.rule === r.name) ||
      wordHits(r.good, { scope: "copy" }).some((h) => h.rule === r.name)
  ).map((r) => r.name);
}

/**
 * Rule-based smart suggestions per domain.
 * Structure allows swapping to LLM-driven suggestions later (e.g. call getSuggestionsLLM(domain, userText)).
 */

export const DOMAINS = ['video', 'image', 'writing', 'code', 'other'];

/** @typedef {{ label: string, template: string, options?: string[] }} Suggestion */

/**
 * @param {string} domain
 * @returns {Suggestion[]}
 */
export function getSuggestions(domain) {
  const packs = {
    video: [
      { label: '镜头运动', template: '镜头运动：', options: ['推轨', '摇镜', '跟拍', '航拍', '固定机位'] },
      { label: '时长', template: '时长：', options: ['5秒', '15秒', '30秒', '1分钟', '3分钟'] },
      { label: '光线', template: '光线：', options: ['自然光', '暖光', '冷光', '逆光', '柔光'] },
      { label: '氛围', template: '氛围：', options: ['温馨', '紧张', '梦幻', '写实', '复古'] },
      { label: '主体', template: '主体：' },
      { label: '动作', template: '动作：' },
      { label: '风格参考', template: '风格参考：', options: ['电影感', '纪录片', '广告片', '短视频'] },
    ],
    image: [
      { label: '构图', template: '构图：', options: ['特写', '中景', '全景', '对称', '三分法'] },
      { label: '风格', template: '风格：', options: ['写实', '插画', '赛博朋克', '极简', '复古'] },
      { label: '光线', template: '光线：', options: ['自然光', '戏剧光', '柔光', '剪影'] },
      { label: '色调', template: '色调：', options: ['暖色', '冷色', '高对比', '低饱和'] },
      { label: '主体', template: '主体：' },
      { label: '背景', template: '背景：' },
    ],
    writing: [
      { label: '体裁', template: '体裁：', options: ['故事', '散文', '诗歌', '说明文', '议论文'] },
      { label: '语气', template: '语气：', options: ['正式', '口语', '幽默', '严肃', '轻松'] },
      { label: '长度', template: '长度：', options: ['简短', '中等', '长篇'] },
      { label: '受众', template: '受众：' },
      { label: '主题', template: '主题：' },
    ],
    code: [
      { label: '语言', template: '语言：', options: ['JavaScript', 'Python', 'TypeScript', 'Go', 'Rust'] },
      { label: '用途', template: '用途：', options: ['函数', 'API', 'CLI', '前端组件', '后端服务'] },
      { label: '风格', template: '风格：', options: ['简洁', '带注释', '带测试', '生产级'] },
      { label: '约束', template: '约束：' },
    ],
    other: [
      { label: '类型', template: '类型：' },
      { label: '风格', template: '风格：' },
      { label: '细节', template: '细节：' },
    ],
  };
  return packs[domain] || packs.other;
}

/**
 * Revision intents per domain (for "Make it more detailed" etc.)
 */
export const REVISION_BUTTONS = {
  video: ['更详细', '更简短', '更电影感', '更写实'],
  image: ['更详细', '更简短', '更写实', '更艺术感'],
  writing: ['更详细', '更简短', '更正式', '更口语化'],
  code: ['更详细', '更简短', '加注释', '加示例'],
  other: ['更详细', '更简短'],
};

/** Bilingual copy for the agent-personalization settings section. */

/** English strings (the key-set source of truth for this pair). */
export const en = {
  nav: 'Personalization',
  title: 'Personalization',
  description: 'Standing instructions and typed long-term memories applied to every chat.',
  instructionsLabel: 'Custom instructions',
  instructionsPlaceholder: 'How the agent should behave, e.g. act like an autonomous coding agent: explore the codebase first, implement, run tests, and fix errors in a loop.',
  memoryEnableLabel: 'Enable local memory',
  memoryEnableDescription: 'Create memories from chats on this computer and use them to personalize future chats on this computer.',
  memoryHint: 'Statements like "remember…", "I like…", "I prefer…" are saved automatically.',
  memoriesSearchPlaceholder: 'Search memories…',
  memoriesTypePlaceholder: 'A fact to remember…',
  memoriesAdd: 'Add',
  memoriesRemove: 'Delete',
  memoriesArchive: 'Archive',
  memoriesUnarchive: 'Restore',
  memoriesEmpty: 'No saved memories.',
  typeFact: 'fact',
  typePreference: 'preference',
  typeDecision: 'decision',
  typeTodo: 'todo',
  typeInsight: 'insight',
  readOnly: 'The settings document is read-only in this deployment.',
} as const

export type PersonalizationKey = keyof typeof en

export const zh: Record<PersonalizationKey, string> = {
  nav: '个性化',
  title: '个性化',
  description: '应用于每个会话的固定指令与长期记忆。',
  instructionsLabel: '自定义指令',
  instructionsPlaceholder: '希望 agent 如何行事，例如：像自主编码 agent 一样——先探查代码库、直接实现、运行测试、遇错修复循环。',
  memoryEnableLabel: '启用本地记忆',
  memoryEnableDescription: '根据此电脑上的聊天创建记忆，并用于个性化此电脑上的未来聊天。',
  memoryHint: '识别“记住…”“我喜欢…”“我偏好…”等句式会自动存入。',
  memoriesSearchPlaceholder: '搜索记忆…',
  memoriesTypePlaceholder: '要记住的一条事实…',
  memoriesAdd: '添加',
  memoriesRemove: '删除',
  memoriesArchive: '归档',
  memoriesUnarchive: '恢复',
  memoriesEmpty: '尚未保存任何记忆。',
  typeFact: '事实',
  typePreference: '偏好',
  typeDecision: '决定',
  typeTodo: '待办',
  typeInsight: '洞察',
  readOnly: '当前部署的设置文档为只读。',
}

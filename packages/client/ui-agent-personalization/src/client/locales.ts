/** Bilingual copy for the agent-personalization settings section. */

/** English strings (the key-set source of truth for this pair). */
export const en = {
  nav: 'Agent',
  title: 'Agent personalization',
  description: 'Standing instructions and remembered facts applied to every chat.',
  instructionsLabel: 'Custom instructions',
  instructionsPlaceholder: 'How the agent should behave, e.g. act like an autonomous coding agent: explore the codebase first, implement, run tests, and fix errors in a loop.',
  memoriesLabel: 'Memory',
  memoriesPlaceholder: 'A fact to always remember…',
  memoriesAdd: 'Add',
  memoriesRemove: 'Remove',
  memoriesEmpty: 'No saved memories.',
  codexTemplate: 'Load Codex template',
  readOnly: 'The settings document is read-only in this deployment.',
} as const

export type PersonalizationKey = keyof typeof en

export const zh: Record<PersonalizationKey, string> = {
  nav: 'Agent 个性化',
  title: 'Agent 个性化',
  description: '应用于每个会话的固定指令与长期记忆。',
  instructionsLabel: '自定义指令',
  instructionsPlaceholder: '希望 agent 如何行事，例如：像自主编码 agent 一样——先探查代码库、直接实现、运行测试、遇错修复循环。',
  memoriesLabel: '记忆',
  memoriesPlaceholder: '要长期记住的一条事实…',
  memoriesAdd: '添加',
  memoriesRemove: '删除',
  memoriesEmpty: '尚未保存任何记忆。',
  codexTemplate: '载入 Codex 模板',
  readOnly: '当前部署的设置文档为只读。',
}

import { AiAnalysisDraft, EvidenceRecord, Student } from '../types/domain';

/**
 * 高风险心理危机关键词检测（V1.0 规则守卫，后续对接专业内容安全网关）
 * 一旦命中，普通学科 AI 教练严禁提供诊断或处置建议，必须触发人工支持流程。
 */
const CRISIS_KEYWORDS = [
  '不想活',
  '活着没意思',
  '自杀',
  '自残',
  '伤害自己',
  '跳楼',
  '轻生',
  '崩溃想死',
  '消失算了',
  '割腕',
];

export function detectCrisisRisk(input: string): { isCrisis: boolean; matched?: string } {
  const normalized = input.replace(/\s+/g, '');
  for (const kw of CRISIS_KEYWORDS) {
    if (normalized.includes(kw)) {
      return { isCrisis: true, matched: kw };
    }
  }
  return { isCrisis: false };
}

/**
 * 模拟受控 AI 学习教练回复：
 * - 不直接给出答案，采用启发式提问引导
 * - 明确边界：仅围绕学习步骤与策略，不做医疗/心理/正式学习力诊断
 */
export function generateControlledCoachReply(studentInput: string, activeTaskTitle?: string): string {
  const text = studentInput.trim();
  if (text.includes('答案') || text.includes('直接告诉我') || text.includes('帮我写')) {
    return `我不能直接替你写出最终答案哦，但我们可以一起拆解！针对当前任务「${activeTaskTitle || '今日学习任务'}」，请先告诉我：你在题干中圈出了哪 2 个最关键的限制条件？`;
  }
  if (text.includes('审题') || text.includes('条件') || text.includes('漏')) {
    return `你抓住了最核心的一步！试试用「三步审题法」检查一下：① 数值和单位有没有圈出来？② “超过 / 不超过 / 射线 / 线段”这类边界词有没有画波浪线？③ 能不能在草稿纸左侧先画一张 10 秒简图？把你的简图思路发给我看看！`;
  }
  if (text.includes('难') || text.includes('卡住') || text.includes('不会') || text.includes('焦躁')) {
    return `遇到卡壳完全正常，这恰恰说明你正在挑战成长区。先深呼吸停 10 秒，我们把问题缩小：这道题里哪一个已知条件你已经看懂了？先写下你确定的第一步，我们从那一步往后推。`;
  }
  return `收到你的思考！围绕「${activeTaskTitle || '当前训练'}」，你可以试着用自己的话回答两个小问题：\n1. 这一步你用到的是哪个已知条件？\n2. 如果把你算出的结果代回原题干，每一个限制条件都成立吗？\n写完后就可以直接整理进今天的任务提交单里啦。`;
}

/**
 * 诊断师工作台：AI 辅助分析初稿生成接口（预留统一 AI 网关边界）
 * 严格约束：isInternalOnly = true，仅作诊断师内部参考，严禁直接作为正式报告对外发布。
 */
export function generateInternalAiDiagnosisDraft(
  caseId: string,
  student: Student,
  evidences: EvidenceRecord[]
): AiAnalysisDraft {
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const evidenceSummaryFacts = evidences.slice(0, 4).map(
    (ev) => `【${ev.subject}·${ev.title}】${ev.summary}`
  );

  return {
    id: `draft-${Date.now()}`,
    caseId,
    studentId: student.id,
    generatedAt: now,
    modelVersion: 'LearningPower-Analyzer-V1 (Internal Draft · 需人工审核)',
    isInternalOnly: true,
    extractedFacts:
      evidenceSummaryFacts.length > 0
        ? evidenceSummaryFacts
        : [
            `学生 ${student.name}（${student.grade}）已完成基础建档，优势集中在：${student.profile.strengths.join('、')}。`,
            `当前观察到的主要行为特征：${student.profile.learningBehaviors.join('、')}。`,
          ],
    correlations: [
      `优势能力（${student.profile.strengths[0] || '理解力'}）与当前执行瓶颈（${student.profile.learningBehaviors[0] || '步骤规范'}）存在明显错位，提示优先采用“优势迁移型支架”而非机械补课。`,
      `情绪状态提示「${student.profile.emotionalState}」，建议干预初期控制单次任务时长在 15-20 分钟以建立正向启动反馈。`,
    ],
    hypothesesToVerify: [
      `假设 1：当前失分/拖延是否主要由“缺少可视化任务拆解步骤”而非学科知识缺失导致？建议结合近期作业抽样复核。`,
      `假设 2：家庭支持方式微调后，学生自主启动意愿能否在 2 周内出现可观测改善？`,
    ],
    draftSummary: `【AI 辅助初稿 · 仅供诊断师参考】${student.name}具备突出的${student.profile.strengths[0] || '学习潜能'}，建议首轮干预聚焦于“可落地的微步骤支架 + 每日 5 分钟结构化复盘”，并在 2-4 周后通过独立检测指标进行阶段复评。`,
    suggestedDirections: [
      '建立可视化步骤清单，降低任务启动或审题认知负荷',
      '围绕高价值错因建立“触发—动作”避坑卡',
      '同步家长去催促化的正向观察与陪伴话术',
    ],
  };
}

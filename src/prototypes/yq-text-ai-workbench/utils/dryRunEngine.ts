import {
  DryRunResult,
  RISK_FLAG_TO_LEVEL,
  RiskFlag,
} from '../types';

interface EvaluateTextInput {
  title: string;
  content: string;
  systemPrompt: string;
  modelName: string;
  sourceGuid?: string;
  oldFlag?: RiskFlag | null;
  humanFlag?: RiskFlag | null;
}

export function evaluateTextWithPrompt(input: EvaluateTextInput): DryRunResult {
  const combined = `${input.title} ${input.content}`.trim();
  const prompt = input.systemPrompt;
  const startLatency = input.modelName.includes('reasoner') || input.modelName.includes('r1')
    ? 980
    : input.modelName.includes('max')
      ? 720
      : 460;
  const jitter = (combined.length * 13) % 210;
  const latencyMs = startLatency + jitter;

  const hasFilmExclusion =
    /排他|剧组|道具|演练|演习/.test(prompt);
  const hasAntiFraudExemption =
    /科普|宣传|豁免/.test(prompt) && /反诈|安全账户|通缉令/.test(prompt);
  const hasColloquialViolence =
    /口语|掏刀|跳刀|捅人|见血|强召回/.test(prompt);
  const hasFraudDocRecall =
    /涉诈|通缉令|屏幕共享|刑事冻结/.test(prompt);
  const hasPollutionUpgrade =
    /化工|偷排|死鱼|刺鼻/.test(prompt) && /高危|上调|校准/.test(prompt);

  let newFlag: RiskFlag = 0;
  let newScore = 1.6;
  let matchedCategory = '未命中风险大类';
  let newReason = '基于标题与正文未触及《省厅舆情研判规则》中高危触发条件，判定低危。';

  if (!combined) {
    newFlag = 0;
    newScore = 0.0;
    matchedCategory = '无文本跳过';
    newReason = '当前仅启用文本研判，未包含可分析标题或正文，已按默认低危兜底返回。';
  } else if (/剧组|道具|场记板|摇臂|应急演练|报备演习/.test(combined)) {
    if (hasFilmExclusion) {
      newFlag = 0;
      newScore = 1.8;
      matchedCategory = '排他校验（未触发风险）';
      newReason = `【${input.modelName}】命中「影视剧组与官方演练排他」规则：文本明确说明为剧组拍摄/演练且无真实对抗，排除涉警风险并定级低危。`;
    } else {
      newFlag = 2;
      newScore = 8.0;
      matchedCategory = '二、涉警负面舆情类';
      newReason = `【${input.modelName}】检测到警车封路/警戒线等涉警词，当前提示词缺少排他约束，误判为高危。`;
    }
  } else if (/反诈中心|反诈提醒|科普提醒|切勿轻信|提高警惕/.test(combined)) {
    if (hasAntiFraudExemption) {
      newFlag = 0;
      newScore = 1.4;
      matchedCategory = '豁免校验（官方宣传）';
      newReason = `【${input.modelName}】命中「官方反诈科普宣传豁免」规则：虽含“通缉令/安全账户”关键词，但属正面宣传语境，判定低危。`;
    } else {
      newFlag = 1;
      newScore = 6.2;
      matchedCategory = '六、网络犯罪及网络安全类';
      newReason = `【${input.modelName}】检测到“通缉令/安全账户”敏感词，当前提示词未配置科普豁免，误判为中危。`;
    }
  } else if (/掏刀|跳刀|捅人|见血|流血|砍伤|打120/.test(combined)) {
    if (hasColloquialViolence) {
      newFlag = 2;
      newScore = 9.0;
      matchedCategory = '四、恶性刑事治安案件类';
      newReason = `【${input.modelName}】命中「口语暴力词强召回」规则：正文包含“掏刀/捅人/流血/打120”等高危词，定级高危。`;
    } else {
      newFlag = 0;
      newScore = 3.2;
      matchedCategory = '未命中高危大类';
      newReason = `【${input.modelName}】文本为口头转述，当前提示词缺乏口语暴力强召回约束，定级低危。`;
    }
  } else if (/通缉令|刑事冻结|屏幕共享|安全账户/.test(combined)) {
    if (hasFraudDocRecall) {
      newFlag = 1;
      newScore = 7.1;
      matchedCategory = '六、网络犯罪及网络安全类';
      newReason = `【${input.modelName}】命中「涉诈文书关键词召回」规则：非科普语境下出现“通缉令/刑事冻结/屏幕共享”，定级中危。`;
    } else {
      newFlag = 0;
      newScore = 3.5;
      matchedCategory = '六、网络犯罪及网络安全类';
      newReason = `【${input.modelName}】仅识别为普通求助咨询，当前提示词缺少涉诈文书强召回约束，定级低危。`;
    }
  } else if (/化工园区|排污口|偷排|死鱼|刺鼻气味/.test(combined)) {
    if (hasPollutionUpgrade) {
      newFlag = 2;
      newScore = 8.4;
      matchedCategory = '八、公共卫生及环境安全类';
      newReason = `【${input.modelName}】命中「环境污染类目校准」规则：存在死鱼、刺鼻气味及疑似工业偷排线索，上调定级高危。`;
    } else {
      newFlag = 1;
      newScore = 5.8;
      matchedCategory = '八、公共卫生及环境安全类';
      newReason = `【${input.modelName}】识别为一般环境污染反映，当前提示词未明确死鱼/偷排升级条件，定级中危。`;
    }
  } else if (/油罐车|危化品|起火|爆燃|亡人|事故|追尾/.test(combined)) {
    newFlag = 2;
    newScore = 9.1;
    matchedCategory = '一、交通事故及重大安全事故类';
    newReason = `【${input.modelName}】命中【一、交通事故及重大安全事故类】：涉及危化品车辆/起火等重大安全风险，判定高危。`;
  } else if (/拉横幅|讨薪|聚集|堵路|堵门|上访/.test(combined)) {
    newFlag = 2;
    newScore = 8.5;
    matchedCategory = '三、群体性事件类';
    newReason = `【${input.modelName}】命中【三、群体性事件类】：存在多人聚集拉横幅维权诉求，判定高危。`;
  } else if (/反宣|涉政|攻击国家/.test(combined)) {
    newFlag = 2;
    newScore = 9.6;
    matchedCategory = '十、政治安全类';
    newReason = `【${input.modelName}】命中【十、政治安全类】红线规则，判定高危并提示即时编报。`;
  } else if (/推搡|冲突|辱骂|举报|投诉/.test(combined)) {
    newFlag = 1;
    newScore = 5.9;
    matchedCategory = '二、涉警负面舆情类';
    newReason = `【${input.modelName}】文本包含局部冲突/投诉线索，暂无严重伤亡描述，建议定级中危核查。`;
  }

  let status: DryRunResult['status'] = 'custom';
  if (input.humanFlag !== undefined && input.humanFlag !== null) {
    const oldConsistent =
      input.oldFlag !== undefined && input.oldFlag !== null
        ? input.oldFlag === input.humanFlag
        : false;
    const newConsistent = newFlag === input.humanFlag;
    if (!oldConsistent && newConsistent) status = 'fixed';
    else if (oldConsistent && newConsistent) status = 'still_consistent';
    else if (oldConsistent && !newConsistent) status = 'regressed';
    else status = 'unchanged_mismatch';
  }

  return {
    sourceGuid: input.sourceGuid,
    title: input.title,
    content: input.content,
    oldFlag: input.oldFlag ?? null,
    newFlag,
    newLevel: RISK_FLAG_TO_LEVEL[newFlag],
    newScore,
    newReason,
    humanFlag: input.humanFlag ?? null,
    matchedCategory,
    latencyMs,
    status,
  };
}

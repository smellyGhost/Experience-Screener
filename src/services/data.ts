import { Feature } from './feature';

export interface SessionEvent {
  id: string;
  time: string;
  name: string;
  page: 'home' | 'product' | 'cart' | 'checkout';
  timestamp: number; // in seconds
}

export interface Session {
  totalTime: string;
  videoUrl: string;
  events: SessionEvent[];
}

export interface Issue {
  id:string;
  description: string;
  severity: 'S' | 'A' | 'B' | 'C';
  application: { name:string; owner: string };
  affectedServices: string[];
  impactUV: number;
  status: '待处理' | '跟进中' | '已确认' | '已修复' | '已忽略';
  timeline: { status: string; date: string; actor: string; }[];
  session?: Session;
  // Card-related fields from issue
  issueEventTime?: string;
  userVoice?: string;
  screenshotUrl?: string;
  responsibilityAnalysis?: string;
  disposalProgress?: string; // e.g. "已改善"
  detailedDisposalProgress?: string; // e.g. "人群已完成更新后重新上线"
}

export interface PlanScope {
  type: 'application' | 'page' | 'funnel';
  value: string;
  startPoint?: string;
  endPoint?: string;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  status: '运行中' | '已停用' | '草稿';
  rules: string[];
  scopes: PlanScope[];
  lastUpdateTime: string;
}

export interface InspectionRule {
  id: string;
  name: string;
  description: string;
  category: string;
  creator: string;
  creationDate: string;
  status: '启用' | '停用';
  logic?: string;
}

export interface ApplicationSource {
  id: string;
  name: string;
  appId: string;
  creator: string;
  creationDate: string;
  status: '启用' | '停用';
}

export interface PageSource {
  id: string;
  name: string;
  type: 'URL' | 'SPM';
  value: string;
  creator: string;
  creationDate: string;
}

export interface Punishment {
  id: string;
  target: string;
  issueIds: string[];
  issueDescriptions: string[];
  type: '邮件通报' | '流量处罚' | '绩效扣分';
  details: string;
  status: '待执行' | '执行中' | '已完成' | '已撤销';
  executionDate: string;
  operator: string;
  // Card-specific fields
  sendCard?: boolean;
  cardTitle?: string;
  cardDescription?: string;
  cardIssueEventTime?: string;
  cardMessageId?: string;
  cardContentTitle?: string;
  cardIssueDescription?: string;
  cardUserVoice?: string;
  cardScreenshotUrl?: string;
  cardResponsibilityOwner?: string;
  cardResponsibilityAnalysis?: string;
  cardCurrentProgress?: string;
  cardDetailedProgress?: string;
  cardButtonText?: string;
}

export const issues: Issue[] = [
    { 
      id: '1', 
      description: '发送消息告知用户领积分，实际承接页无法领积分', 
      severity: 'A', 
      application: { name: '芝麻信用', owner: '南烛' }, 
      affectedServices: ['消息中心', '积分模块'], 
      impactUV: 954, 
      status: '已修复',
      timeline: [
        { status: '将问题分配给 李明', date: '2024-05-22 10:31', actor: '王敏' },
        { status: '创建', date: '2024-05-22 10:30', actor: '系统' }
      ],
      session: {
        totalTime: '00:48',
        videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        events: [
          { id: 'e1', time: '9:04:42 pm', name: 'Start Session', page: 'home', timestamp: 1 },
          { id: 'e2', time: '9:05:47 pm', name: 'Search for Items', page: 'home', timestamp: 5 },
          { id: 'e3', time: '9:14:54 pm', name: 'Item Details', page: 'product', timestamp: 12 },
          { id: 'e4', time: '9:21:19 pm', name: 'Add to Cart', page: 'product', timestamp: 21 },
          { id: 'e5', time: '9:23:36 pm', name: 'Checkout Page', page: 'cart', timestamp: 35 },
          { id: 'e6', time: '9:23:36 pm', name: 'Promo Code Failure', page: 'checkout', timestamp: 42 },
        ]
      },
      issueEventTime: '2025-11-12',
      userVoice: '“骗我进来是什么意思？”',
      screenshotUrl: 'https://i.imgur.com/5n295sC.png',
      responsibilityAnalysis: '投放时未剔除黑名单人群，导致投承不一致。',
      disposalProgress: '已改善',
      detailedDisposalProgress: '人群已完成更新后重新上线',
    },
    { id: '2', description: '46名来自健康搜索的用户卡在结果页。触发路径为搜索->跳转->等待，平均等待时长1秒。', severity: 'S', application: { name: '医疗健康岛', owner: '南烛' }, affectedServices: ['进入管家对话', '+24'], impactUV: 1140, status: '待处理', timeline: [{ status: '创建', date: '2024-05-22 09:15', actor: '系统' }] },
    { id: '3', description: '1346名用户在查找特定慢病机构时卡顿。页面弹窗提示“非法访问”。', severity: 'A', application: { name: '医疗健康主页', owner: '南烛' }, affectedServices: ['...'], impactUV: 230, status: '跟进中', timeline: [{ status: '创建', date: '2024-05-21 14:00', actor: '系统' }, { status: '状态变更为 跟进中', date: '2024-05-22 11:00', actor: '李明' }] },
    { id: '4', description: '用户在首页反复点击“返回”按钮，表明犹豫或无法找到下一步操作。', severity: 'B', application: { name: '数字健康APP', owner: '李伟' }, affectedServices: ['用户资料', '首页Feed'], impactUV: 80, status: '已确认', timeline: [] },
    { id: '5', description: '支付页面为15%的用户加载时间超过5秒，导致高跳出率。', severity: 'S', application: { name: '支付网关', owner: '王芳' }, affectedServices: ['订单服务', '支付API'], impactUV: 1500, status: '已修复', timeline: [] },
    { id: '6', description: '“我的套餐”服务价格显示不正确，导致用户困惑和潜在收入损失。', severity: 'A', application: { name: '服务订阅', owner: '陈杰' }, affectedServices: ['计价引擎'], impactUV: 320, status: '已忽略', timeline: [] },
];

export const plans: Plan[] = [
    { id: 'PLN-001', name: '核心转化路径巡检', description: '监控用户从加购到支付成功的关键转化漏斗，识别流失点', status: '运行中', rules: ['支付失败后流失', '购物车放弃', '优惠券使用失败'], scopes: [{ type: 'funnel', value: '商品详情页 -> 支付成功', startPoint: 'ViewProduct', endPoint: 'PaymentSuccess' }], lastUpdateTime: '2025-11-05 10:00' },
    { id: 'PLN-002', name: '移动端应用稳定性监控', description: '实时监控移动应用的崩溃、网络错误和JS异常，保障基础体验', status: '运行中', rules: ['应用崩溃', 'API请求失败率过高', 'JS错误频发'], scopes: [{ type: 'application', value: 'iOS-App-56362812' }, { type: 'application', value: 'Android-App-56368874' }], lastUpdateTime: '2025-11-04 14:20' },
    { id: 'PLN-003', name: '前端性能专项巡检', description: '针对全站页面进行性能巡检，关注加载慢、无响应和高CPU占用问题', status: '运行中', rules: ['页面性能瓶颈', '页面长时间无响应', '页面网络连接异常'], scopes: [{ type: 'application', value: 'WebApp-Main' }], lastUpdateTime: '2025-11-03 16:32' },
    { id: 'PLN-004', name: '用户操作阻断巡检', description: '识别用户在操作中遇到的明显阻碍，如无效点击、返回拦截等', status: '已停用', rules: ['返回拦截', '重复提交表单', '无效点击过多', '愤怒点击'], scopes: [{ type: 'page', value: '/user/profile' }, { type: 'page', value: '/checkout' }], lastUpdateTime: '2025-10-28 11:45' },
    { id: 'PLN-005', name: '营销活动体验巡检', description: '巡检营销弹窗和自动跳转是否对用户造成了干扰', status: '运行中', rules: ['干扰性弹窗', '页面自动跳转', '弹窗文案不友好'], scopes: [{ type: 'page', value: '/promo/summer-sale' }], lastUpdateTime: '2025-11-01 09:00' },
    { id: 'PLN-006', name: '搜索功能体验巡检', description: '监控搜索功能，确保用户能快速找到所需内容', status: '草稿', rules: ['搜索无结果', '页面长时间无响应'], scopes: [{ type: 'page', value: '/search' }], lastUpdateTime: '2025-11-05 15:00' },
    { id: 'PLN-007', name: '新用户注册流程巡检', description: '保障新用户注册流程顺畅，减少早期流失', status: '运行中', rules: ['登录流程异常', '对客报错信息描述不清晰', '用户信息授权'], scopes: [{ type: 'funnel', value: '注册页 -> 注册成功', startPoint: 'RegisterStart', endPoint: 'RegisterSuccess' }], lastUpdateTime: '2025-10-30 18:00' },
    { id: 'PLN-008', name: '全站文案与提示巡检', description: '统一巡检产品中的所有面向用户的文案和错误提示，提升专业性', status: '已停用', rules: ['弹窗文案不友好', '对客报错信息描述不清晰', '信息描述不完全'], scopes: [{ type: 'application', value: 'WebApp-Main' }], lastUpdateTime: '2025-09-15 12:00' },
    { id: 'PLN-009', name: '高流量页面日常巡检', description: '对核心高流量页面进行日常健康度巡检，覆盖性能、稳定性和基础交互', status: '运行中', rules: ['页面性能瓶颈', 'API请求失败率过高', '无效点击过多'], scopes: [{ type: 'page', value: '/home' }, { type: 'page', value: '/product/12345' }], lastUpdateTime: '2025-11-05 08:30' },
];

export const inspectionRules: InspectionRule[] = [
    { id: 'R-001', name: '页面长时间无响应', description: '用户在页面操作后5秒内无任何视觉反馈或状态变化', category: '页面加载状态异常', creator: '李明', creationDate: '2025-11-03', status: '启用', logic: '{\n  "operator": "AND",\n  "conditions": [\n    { "feature": "用户操作" },\n    { "feature": "页面无响应", "parameters": { "duration": ">5s" } }\n  ]\n}' },
    { id: 'R-002', name: '返回拦截', description: '用户在执行返回操作后，被非预期的弹窗或页面逻辑拦截，无法顺利退出', category: '用户操作异常', creator: '李明', creationDate: '2025-11-03', status: '启用', logic: '{\n  "sequence": [\n    { "event": "click", "target": "返回按钮" },\n    { "event": "弹窗出现" },\n    { "event": "页面未跳转" }\n  ]\n}' },
    { id: 'R-003', name: '弹窗文案不友好', description: '系统弹出的模态窗口、提示或对话框中的文案存在歧义、不礼貌或过于技术化', category: '文案与提示', creator: '王敏', creationDate: '2025-11-02', status: '启用' },
    { id: 'R-004', name: '对客报错信息描述不清晰', description: '系统发生异常时，向用户展示的错误信息未能清晰说明问题及解决方案', category: '文案与提示', creator: '王敏', creationDate: '2025-11-01', status: '启用' },
    { id: 'R-005', name: '页面自动跳转', description: '在用户未进行明确导航操作的情况下，页面发生非预期的自动跳转', category: '用户操作异常', creator: '李明', creationDate: '2025-10-30', status: '停用' },
    { id: 'R-006', name: '信息描述不完全', description: '界面上呈现给用户的信息存在关键性遗漏，导致用户无法做出决策', category: '文案与提示', creator: '王敏', creationDate: '2025-10-29', status: '启用' },
    { id: 'R-007', name: '页面网络连接异常', description: '应用在加载页面、请求数据或提交交互时发生4xx或5xx网络错误', category: '服务请求异常', creator: '张伟', creationDate: '2025-10-28', status: '启用' },
    { id: 'R-008', name: '用户信息授权', description: '应用在需要访问用户个人敏感信息时，未提供清晰的授权请求或关闭选项', category: '权限异常', creator: '系统', creationDate: '2025-10-27', status: '停用' },
    { id: 'R-009', name: '愤怒点击', description: '用户在2秒内对同一元素连续点击超过5次，表明用户可能遇到操作无效或卡顿', category: '点击行为异常', creator: '系统', creationDate: '2025-10-26', status: '启用', logic: '{\n  "operator": "AND",\n  "conditions": [\n    { "feature": "连续点击", "parameters": { "count": ">5" } },\n    { "feature": "时间窗口", "parameters": { "duration": "<2s" } }\n  ]\n}' },
    { id: 'R-010', name: '应用崩溃', description: '移动应用发生未捕获的异常导致应用退出', category: '应用稳定性', creator: '系统', creationDate: '2025-10-25', status: '启用' },
    { id: 'R-011', name: 'API请求失败率过高', description: '特定API在5分钟内的失败率超过10%，可能影响核心功能', category: '服务请求异常', creator: '张伟', creationDate: '2025-10-24', status: '启用' },
    { id: 'R-012', name: 'JS错误频发', description: '页面在1小时内捕获到同类JavaScript错误超过100次', category: '应用稳定性', creator: '张伟', creationDate: '2025-10-23', status: '启用' },
    { id: 'R-013', name: '页面性能瓶颈', description: '页面FCP时间超过3秒或CPU占用率持续高于80%', category: '页面加载状态异常', creator: '李明', creationDate: '2025-10-22', status: '启用' },
    { id: 'R-014', name: '重复提交表单', description: '用户在10秒内重复提交同一个表单超过3次，可能因提交状态反馈不清', category: '点击行为异常', creator: '王敏', creationDate: '2025-10-21', status: '启用' },
    { id: 'R-015', name: '支付失败后流失', description: '用户在支付环节遇到失败后，在30秒内关闭应用或退出购买流程', category: '转化漏斗异常', creator: '陈晨', creationDate: '2025-10-20', status: '启用' },
    { id: 'R-016', name: '无效点击过多', description: '用户在单个页面中，点击不可交互元素的次数超过5次', category: '点击行为异常', creator: '系统', creationDate: '2025-10-19', status: '启用' },
    { id: 'R-017', name: '购物车放弃', description: '用户添加商品到购物车，但在24小时内未发起结算', category: '转化漏斗异常', creator: '陈晨', creationDate: '2025-10-18', status: '启用' },
    { id: 'R-018', name: '干扰性弹窗', description: '用户进入页面3秒内即弹出营销类弹窗，且用户在弹出后5秒内关闭页面', category: '弹窗样式异常', creator: '王敏', creationDate: '2025-10-17', status: '停用' },
    { id: 'R-019', name: '迷失滚动', description: '用户在非长内容页面停留超过60秒，并在此期间连续滚动超过10次，可能找不到目标', category: '用户行为异常', creator: '李明', creationDate: '2025-10-16', status: '启用' },
    { id: 'R-020', name: '搜索无结果', description: '用户执行搜索后，返回的结果数量为0', category: '功能可用性', creator: '张伟', creationDate: '2025-10-15', status: '启用' },
    { id: 'R-021', name: '登录流程异常', description: '用户在登录页面密码或验证码错误次数超过5次', category: '功能可用性', creator: '系统', creationDate: '2025-10-14', status: '启用' },
    { id: 'R-022', name: '优惠券使用失败', description: '用户在结算时选择使用优惠券，但系统提示使用失败', category: '转化漏斗异常', creator: '陈晨', creationDate: '2025-10-13', status: '启用' },
];

export const applicationSources: ApplicationSource[] = [
  { id: 'AS-001', name: '医疗健康主应用', appId: '56362812', creator: '王敏', creationDate: '2024-05-10', status: '启用' },
  { id: 'AS-002', name: '数字健康APP', appId: '88340192', creator: '李伟', creationDate: '2024-04-28', status: '启用' },
  { id: 'AS-003', name: '支付网关', appId: '90117345', creator: '王芳', creationDate: '2024-03-15', status: '停用' },
];

export const pageSources: PageSource[] = [
  { id: 'PS-001', name: '用户个人资料页', type: 'URL', value: '/user/profile', creator: '李明', creationDate: '2024-05-21' },
  { id: 'PS-002', name: '商品详情页SPM', type: 'SPM', value: 'a343.b421.c876.d999', creator: '张伟', creationDate: '2024-05-20' },
  { id: 'PS-003', name: '结算页面', type: 'URL', value: '/checkout', creator: '王敏', creationDate: '2024-05-19' },
];

export const punishments: Punishment[] = [
  { id: 'PUN-001', target: '医疗健康主页-业务团队', issueIds: ['3'], issueDescriptions: ['1346名用户在查找特定慢病机构时卡顿。'], type: '邮件通报', details: '因“查找机构卡顿”问题影响用户超千人，现对责任团队进行邮件通报批评，要求在3个工作日内修复。', status: '待执行', executionDate: '2024-05-28', operator: '王敏' },
  { id: 'PUN-002', target: '支付网关-业务团队', issueIds: ['5'], issueDescriptions: ['支付页面为15%的用户加载时间超过5秒...'], type: '流量处罚', details: '因“支付页加载慢”问题导致高跳出率，对“支付网关”应用相关营销入口罚没20%流量，持续一周。', status: '执行中', executionDate: '2024-05-25', operator: '系统' },
  { id: 'PUN-003', target: '南烛', issueIds: ['1', '2'], issueDescriptions: ['选择诊所时遇到“服务不可用”错误...', '健康搜索的用户卡在结果页...'], type: '绩效扣分', details: '负责人南烛在本月内出现2起A级及以上体验问题，根据规定，扣除当月绩效分5分。', status: '已完成', executionDate: '2024-05-23', operator: '王敏' },
  { id: 'PUN-004', target: '数字健康APP-业务团队', issueIds: ['4'], issueDescriptions: ['用户在首页反复点击“返回”按钮...'], type: '邮件通报', details: '因“返回按钮”问题交互不清晰，对相关团队进行通报，要求在下个迭代优化。', status: '已撤销', executionDate: '2024-05-20', operator: '王敏' },
  { 
    id: 'PUN-005', 
    target: '芝麻信用-业务团队', 
    issueIds: ['1'], 
    issueDescriptions: ['发送消息告知用户领积分，实际承接页无法领积分'], 
    type: '邮件通报', 
    details: '因“投承不一致”问题对用户造成困扰，现对责任团队进行邮件通报批评。', 
    status: '待执行', 
    executionDate: '2024-05-30', 
    operator: '王敏',
    sendCard: true,
    cardTitle: '【芝麻信用】端体验违规处罚通知',
    cardDescription: '芝麻信用 新增原则性问题违规1例，将纳入本月端体验月报通报处罚，2025年Q4首次，未触发流量处罚。请确认知晓，并带回至所属团队。如需调整文案或其他问题请群内沟通。\n规则详情：[支付金融域体验管控规则](https://example.com)',
    cardIssueEventTime: '2025-11-12',
    cardMessageId: 'XXXXXXXXXX',
    cardContentTitle: '芝麻信用-消息-投承不一致',
    cardIssueDescription: '发送消息告知用户领积分，实际承接页无法领积分',
    cardUserVoice: '“骗我进来是什么意思？”',
    cardScreenshotUrl: 'https://i.imgur.com/5n295sC.png',
    cardResponsibilityOwner: '芝麻信用',
    cardResponsibilityAnalysis: '投放时未剔除黑名单人群，导致投承不一致。',
    cardCurrentProgress: '已改善',
    cardDetailedProgress: '人群已完成更新后重新上线',
    cardButtonText: '确认知晓',
  },
];

export const features: Feature[] = [
      { id: 'F001', name: '返回拦截', type: '行为序列', description: '用户在3秒内依次点击返回按钮，且未发生页面跳转', scopeConfig: { type: 'session' }, creator: '李明', lastUpdateTime: '2024-05-20 10:30', enabled: true, source: 'Custom', parameters: [{ name: '拦截次数', type: 'number', enabled: true }, { name: '触发页面', type: 'string', enabled: true }, { name: '用户等级', type: 'string', enabled: false }] },
      { id: 'F002', name: '营销弹窗出现', type: '行为特征', description: '用户进入页面后，出现营销类弹窗', scopeConfig: { type: 'page' }, creator: '王敏', lastUpdateTime: '2024-05-19 14:00', enabled: true, source: 'Custom', parameters: [{ name: '弹窗类型', type: 'enum', options: ['营销', '通知', '警告'], enabled: true }, { name: '模型识别置信度', type: 'number', enabled: true }, { name: '弹窗位置', type: 'enum', options: ['居中', '底部', '顶部'], enabled: false }] },
      { id: 'F003', name: '高优弹窗', type: '特征组合', description: '弹窗类型为营销弹窗且模型识别置信度大于80', scopeConfig: { type: 'page' }, creator: '系统', lastUpdateTime: '2024-05-18 09:00', enabled: false, source: 'Platform' },
      { id: 'F004', name: '页面停留时长', type: '属性特征', description: '用户在页面的停留时间', scopeConfig: { type: 'page' }, creator: '系统', lastUpdateTime: '2024-05-17 16:20', enabled: true, source: 'Platform', parameters: [{name: '时长(秒)', type: 'number', enabled: true}] },
      { id: 'F005', name: '网页端搜索背景', type: '行为特征', description: '用户在网页端进行了搜索', scopeConfig: { type: 'session' }, creator: '张伟', lastUpdateTime: '2024-05-16 11:45', enabled: true, source: 'Imported', sourceSystem: '雨燕监控', parameters: [{ name: '搜索关键词', type: 'string', enabled: true }, { name: '搜索结果数', type: 'number', enabled: true }, { name: '搜索来源页面', type: 'string', enabled: false }], importConfig: { yuyanId: 'fe_online_12345', appId: '56362812', monitoringItem: {id: 'item_2', name: '免息优先付款开通结果'}, messageTypes: [{id: 'msg_2_1', name: '开通成功'}], fieldMappings: [{target: '用户 ID', source: 'user_id_source'}, {target: '行为发生时间', source: 'event_time_source'}, {target: '行为名称', source: 'event_name_source'}, {target: 'APP ID', source: 'app_id_source'}, {target: '页面路径（无参数）', source: 'page_url_source'}, {target: '页面名称', source: 'page_name_source'}, {target: '页面SPM', source: 'page_spm_source'}, {target: '点击SPM', source: 'click_spm_source'}], attributes: [{id: 1, sourceField: '来源渠道 (c1)', targetField: '来源渠道', dataType: '枚举'}], filterTree: {id: 0, type: 'group', conjunction: 'AND', children: []} } },
      { id: 'F006', name: 'API请求失败', type: '行为特征', description: '客户端发起的API请求返回4xx或5xx错误码', scopeConfig: { type: 'session' }, creator: '系统', lastUpdateTime: '2024-05-15 10:00', enabled: true, source: 'Platform', parameters: [{ name: '请求URL', type: 'string', enabled: true }, { name: 'HTTP状态码', type: 'number', enabled: true }, { name: '错误信息', type: 'string', enabled: false }] },
      { id: 'F007', name: '页面加载慢', type: '属性特征', description: '页面FCP时间超过3秒', scopeConfig: { type: 'page' }, creator: '系统', lastUpdateTime: '2024-05-14 11:00', enabled: true, source: 'Platform' },
      { id: 'F008', name: '用户连续滑动', type: '行为序列', description: '用户在10秒内连续向上滑动超过5次', scopeConfig: { type: 'page', pages: [{ value: '/home' }, { value: '/feed' }] }, creator: '李明', lastUpdateTime: '2024-05-13 12:00', enabled: true, source: 'Custom', parameters: [{ name: '滑动次数', type: 'number' }, { name: '滑动方向', type: 'enum', options: ['向上', '向下', '向左', '向右'] }, { name: '持续时间(秒)', type: 'number' }] },
      { id: 'F009', name: '支付失败后退出', type: '行为序列', description: '用户触发支付失败事件后，在30秒内关闭应用', scopeConfig: { type: 'session' }, creator: '王敏', lastUpdateTime: '2024-05-12 13:00', enabled: false, source: 'Custom', parameters: [{ name: '支付渠道', type: 'string' }, { name: '失败原因', type: 'string' }, { name: '订单金额', type: 'number' }] },
      { id: 'F010', name: '高价值用户', type: '属性特征', description: '用户是VIP会员且近30天消费超过1000元', scopeConfig: { type: 'service', services: [{ type: 'existing', value: '商品购买流程' }] }, creator: '张伟', lastUpdateTime: '2024-05-11 14:00', enabled: true, source: 'Imported', sourceSystem: 'ODPS', importConfig: { odpsProject: 'prj_user_profile', odpsTable: 'dws_user_value_30d', fieldMappings: [{target: '用户 ID', source: 'user_id'}, {target: '行为发生时间', source: 'calc_date'}], attributes: [{id: 2, sourceField: 'is_vip', targetField: 'VIP会员', dataType: '布尔值'}, {id: 3, sourceField: 'consumption_last_30d', targetField: '近30天消费', dataType: '数值'}], filterTree: {id: 1, type: 'group', conjunction: 'AND', children: [{id: 2, type: 'condition', dataType: '数值', property: '近30天消费', operator: '>', value: '1000'}]} } },
      { id: 'F011', name: '无效点击', type: '行为特征', description: '用户点击了不可交互的UI元素', scopeConfig: { type: 'page' }, creator: '系统', lastUpdateTime: '2024-05-10 15:00', enabled: true, source: 'Platform', parameters: [{ name: '点击元素XPath', type: 'string', enabled: true }, { name: '点击坐标X', type: 'number', enabled: true }, { name: '点击坐标Y', type: 'number', enabled: true }] },
      { id: 'F012', name: 'JavaScript错误', type: '行为特征', description: '浏览器控制台捕获到JS运行时错误', scopeConfig: { type: 'session' }, creator: '系统', lastUpdateTime: '2024-05-09 16:00', enabled: true, source: 'Platform', parameters: [{ name: '错误消息', type: 'string' }, { name: '错误来源文件', type: 'string' }, { name: '错误行号', type: 'number' }] },
      { id: 'F013', name: '首次访问用户', type: '属性特征', description: '用户的首次会话', scopeConfig: { type: 'session' }, creator: '系统', lastUpdateTime: '2024-05-08 17:00', enabled: true, source: 'Platform' },
      { id: 'F014', name: '添加购物车', type: '行为特征', description: '用户将商品添加入购物车', scopeConfig: { type: 'session' }, creator: '陈晨', lastUpdateTime: '2024-05-07 18:00', enabled: true, source: 'Custom', parameters: [{ name: '商品ID', type: 'string' }, { name: '商品数量', type: 'number' }, { name: '商品价格', type: 'number' }] },
      { id: 'F015', name: '登录成功', type: '行为特征', description: '用户成功完成登录操作', scopeConfig: { type: 'session' }, creator: '系统', lastUpdateTime: '2024-05-06 19:00', enabled: true, source: 'Platform', parameters: [{ name: '登录方式', type: 'enum', options: ['密码', '验证码', '第三方'] }, { name: '登录设备', type: 'string' }, { name: '登录IP', type: 'string' }] },
      { id: 'F016', name: '应用崩溃', type: '行为特征', description: '移动应用发生未捕获的异常导致崩溃', scopeConfig: { type: 'service' }, creator: '系统', lastUpdateTime: '2024-05-05 20:00', enabled: true, source: 'Platform', parameters: [{ name: '崩溃堆栈摘要', type: 'string' }, { name: '应用版本', type: 'string' }, { name: '设备型号', type: 'string' }] },
      { id: 'F017', name: '优惠券使用', type: '行为特征', description: '用户在结算时使用了优惠券', scopeConfig: { type: 'session' }, creator: '运营团队', lastUpdateTime: '2024-05-04 21:00', enabled: true, source: 'Imported', sourceSystem: 'ODPS', parameters: [{ name: '优惠券ID', type: 'string', enabled: true }, { name: '优惠金额', type: 'number', enabled: true }, { name: '适用商品范围', type: 'string', enabled: false }], importConfig: { odpsProject: 'prj_marketing', odpsTable: 'dwd_coupon_usage', fieldMappings: [{target: '用户 ID', source: 'user_id'}], attributes: [], filterTree: {id: 3, type: 'group', conjunction: 'AND', children: []} } },
      { id: 'F018', name: '访问帮助中心', type: '行为序列', description: '用户在遇到错误后5分钟内访问了帮助中心页面', scopeConfig: { type: 'session' }, creator: '李明', lastUpdateTime: '2024-05-03 22:00', enabled: true, source: 'Custom', parameters: [{ name: '前置错误', type: 'string' }, { name: '帮助文档ID', type: 'string' }, { name: '停留时长(秒)', type: 'number' }] },
      { id: 'F019', name: '设备分辨率', type: '属性特征', description: '用户设备的屏幕分辨率', scopeConfig: { type: 'session' }, creator: '系统', lastUpdateTime: '2024-05-02 23:00', enabled: true, source: 'Platform' },
      { id: 'F020', name: '网络类型', type: '属性特征', description: '用户当前使用的网络类型 (WiFi/4G/5G)', scopeConfig: { type: 'session' }, creator: '系统', lastUpdateTime: '2024-05-01 10:00', enabled: true, source: 'Platform' },
      { id: 'F021', name: '重复提交表单', type: '行为序列', description: '用户在10秒内重复提交同一个表单超过3次', scopeConfig: { type: 'page' }, creator: '王敏', lastUpdateTime: '2024-04-30 11:00', enabled: true, source: 'Custom', parameters: [{ name: '表单ID', type: 'string' }, { name: '提交次数', type: 'number' }, { name: '页面URL', type: 'string' }] },
      { id: 'F022', name: '高CPU占用', type: '属性特征', description: '页面导致客户端CPU占用率超过80%', scopeConfig: { type: 'page' }, creator: '系统', lastUpdateTime: '2024-04-29 12:00', enabled: true, source: 'Platform' },
      { id: 'F023', name: '购物车放弃', type: '行为特征', description: '用户添加商品到购物车但24小时内未下单', scopeConfig: { type: 'service' }, creator: '张伟', lastUpdateTime: '2024-04-28 13:00', enabled: true, source: 'Imported', sourceSystem: 'ODPS', importConfig: { odpsProject: 'prj_trade', odpsTable: 'dwd_cart_abandon', fieldMappings: [{target: '用户 ID', source: 'buyer_id'}], attributes: [], filterTree: {id: 4, type: 'group', conjunction: 'AND', children: []} } },
      { id: 'F024', name: '深色模式用户', type: '属性特征', description: '用户设备开启了深色模式', scopeConfig: { type: 'session' }, creator: '系统', lastUpdateTime: '2024-04-27 14:00', enabled: true, source: 'Platform' },
      { id: 'F025', name: '多渠道来源', type: '属性特征', description: '用户通过超过3种不同的市场渠道访问应用', scopeConfig: { type: 'service' }, creator: '运营团队', lastUpdateTime: '2024-04-26 15:00', enabled: false, source: 'Imported', sourceSystem: 'ODPS', importConfig: { odpsProject: 'prj_user_profile', odpsTable: 'dws_user_channels', fieldMappings: [{target: '用户 ID', source: 'user_id'}], attributes: [], filterTree: {id: 5, type: 'group', conjunction: 'AND', children: [{id: 6, type: 'condition', dataType: '数值', property: 'channel_count', operator: '>', value: '3'}]} } },
];
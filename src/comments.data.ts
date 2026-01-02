
export type PageKey = 'issues' | 'plans' | 'rules' | 'features' | 'application-sources' | 'page-sources' | 'feature-sources' | 'product-settings' | 'plan-editor' | 'rule-editor' | 'punishments';

const STORAGE_KEY = 'ux-insight-page-comments';

// The single source of truth for initial data.
// After the first load, localStorage becomes the source of truth.
const initialCommentsData: Record<PageKey, string> = {
  issues: `
# 问题列表 (Issue List)

**产品逻辑:**

此页面是用户体验问题的聚合中心，旨在为运营和产品团队提供一个宏观的、可操作的视图。

- **核心指标卡片:** 顶部的三张卡片（S级问题、待处理、跟进中）是关键健康指标，让管理者能迅速了解当前最紧急和最拥堵的环节。
- **动态筛选:** 提供多维度筛选（严重等级、处理状态），允许不同角色的用户（如开发、产品、运营）快速聚焦于自己关心的子集。
- **列表设计:** 每一行都经过精心设计，以清晰传达问题的核心信息：
  - **严重等级 (Severity):** 通过颜色和字母（S/A/B/C）快速判断优先级。
  - **问题描述 (Description):** 用自然语言清晰概括问题现象和影响。
  - **关联应用/服务:** 帮助定位问题归属和影响范围。
  - **影响 UV (Impact UV):** 这是最关键的量化指标之一，用于评估问题的业务影响大小，是排定优先级的核心依据。
  - **状态 (Status):** 清晰展示问题在生命周期中所处的阶段。
- **交互:** 点击任一问题，即可下钻至详情页，进行深度分析和协作。
  `,
  plans: `
# 巡检计划 (Plan List)

**产品逻辑:**

巡检计划是主动发现问题的核心引擎。它将一系列“巡检规则”绑定到特定的“巡检范围”，从而实现对产品特定模块或流程的自动化、持续性监控。

- **计划即策略:** 每个计划都是一个监控策略，例如“核心转化路径巡检”或“新用户注册流程巡检”。这使得监控目标非常清晰。
- **卡片/列表视图:** 提供两种视图模式，满足不同用户的偏好。
  - **网格视图 (Grid):** 更具视觉冲击力，适合快速概览计划状态。
  - **列表视图 (List):** 信息密度更高，适合进行详细对比和筛选。
- **核心要素:**
  - **状态 (Status):** 运行中、已停用、草稿，清晰管理计划的生命周期。
  - **规则数 (Rules):** 一个计划可以包含多个规则，实现对一个场景的多维度监控。
  - **巡检范围 (Scopes):** 定义了计划在哪个应用、页面或业务流程上生效。
  - **上次更新:** 追踪计划的活跃度。
- **创建流程:** 点击“新建计划”会进入计划编辑器，引导用户完成一个新监控策略的配置。
  `,
  'plan-editor': `
# 巡检计划编辑器 (Plan Editor)

**产品逻辑:**

这是创建和编辑巡检计划的工作台。设计的核心是引导用户清晰地定义一个完整的监控策略。

- **三段式结构:**
  1.  **基本信息:** 定义计划的“身份”，包括名称和描述，使其易于理解和查找。
  2.  **计划配置 (核心):**
      - **巡检规则 (Rules):** 定义“查什么”。用户可以从规则库中选择一个或多个已定义好的规则。
      - **巡检范围 (Scopes):** 定义“在哪里查”。范围可以是整个应用、特定页面，甚至是定义了起点和终点的用户行为动线（漏斗）。
  3.  **绑定钉钉群:** 定义“如何通知”。将监控结果（即发现的问题）直接推送到相关的项目群，实现快速响应和闭环。
- **交互设计:**
  - **规则选择:** 通过弹窗+搜索的方式，让用户能快速从大量规则中找到所需。
  - **范围添加:** 采用引导式、分步的交互，让复杂的范围定义变得简单清晰。
  `,
  rules: `
# 巡检规则 (Rule List)

**产品逻辑:**

巡检规则是体验巡检的原子能力。每一个规则都定义了一种特定的、可被量化的用户体验问题模式。

- **规则的构成:** 一个规则通常由一个或多个“特征”通过逻辑编排（与/或/时序）构成。例如，“返回拦截”规则可能由“短时间内连续点击返回按钮”和“页面未发生跳转”这两个特征组合而成。
- **列表视图:**
  - **分类 (Category):** 对规则进行分类，便于管理和查找。例如“用户操作异常”、“页面加载状态异常”。
  - **状态 (Status):** 规则可以被启用或停用。只有启用的规则才能被添加到巡检计划中并生效。
- **规则编排:** 点击“规则编排”按钮，进入规则编辑器，这是平台最高级的功能之一，允许高级用户创建全新的问题巡检模型。
  `,
  'rule-editor': `
# 规则编排 (Rule Editor)

**产品逻辑:**

规则编排是本平台最高级的核心功能，它提供了一个可视化的逻辑构建器，让高级用户（如产品总监、数据分析师）能够不写代码，通过“拖拉拽”的方式定义一个新的问题模型。

- **核心概念:** 规则 = 特征 + 逻辑。
- **可视化构建器:**
  - **条件组 (Group):** 可以实现 \`AND\` / \`OR\` 的嵌套逻辑，构建复杂的布尔表达式。
  - **特征卡片 (Feature Card):** 每个条件都是一个特征。选择特征后，会展现一个卡片，允许配置该特征的所有参数（例如，对于“页面停留时长”特征，可以配置时长 > 30秒）。
  - **交互:** 整个界面模拟了写代码的逻辑结构，但用UI组件代替了代码语法，极大地降低了使用门槛。
- **适用场景 (Scope):** 与计划类似，规则本身也可以定义一个默认的适用范围，但这通常在计划层面被覆盖。
  `,
  features: `
# 特征管理 (Feature List)

**产品逻辑:**

特征是构成“规则”的基石，是用户行为或状态的最小可描述单元。特征管理模块是整个平台的“数据字典”和“能力中心”。

- **特征的分类:**
  - **属性特征 (Attribute):** 描述用户的静态属性或环境状态，如“网络类型”、“设备分辨率”。
  - **行为特征 (Behavior):** 描述用户的单个瞬时动作，如“点击了购买按钮”、“API请求失败”。
  - **虚拟特征 (Virtual/Composite):** 由多个基础特征通过时序或逻辑组合而成的复杂特征，例如“返回拦截”或“高优弹窗”。这是特征工程的核心产出。
- **特征的来源 (Source):**
  - **平台默认 (Platform):** 由平台内置，开箱即用。
  - **数据导入 (Imported):** 从外部数据源（如雨燕、ODPS）导入。
  - **自定义编排 (Custom):** 通过“新建虚拟特征”功能，由用户在平台上手动创建。
- **核心价值:** 将底层的、原始的埋点数据，抽象和封装成业务人员可以理解和使用的“特征”，是连接数据和业务的桥梁。
  `,
  'application-sources': `
# 应用数据源 (Application Sources)

**产品逻辑:**

这里是管理数据源接入的入口。平台本身不产生原始数据，而是依赖于连接到已有的应用监控系统（如同行的“雨燕”）。

- **核心操作:** 通过输入一个唯一的 App ID，将外部应用的数据流对接到本平台。
- **数据约定:** 成功链接后，平台会按照预设的数据格式规范，开始接收和处理该应用的用户行为数据。这是后续所有分析的基础。
  `,
  'page-sources': `
# 页面数据源 (Page Sources)

**产品逻辑:**

在很多分析场景中，我们需要定义“页面”。此模块用于管理页面级的元数据。

- **两种定义方式:**
  1.  **URL:** 最直观的方式，通过页面的网址来定义。
  2.  **SPM (Super Position Model):** 一种更稳定和通用的埋点方案。SPM码是赋予页面或页面模块的唯一身份ID，不受URL变化的影响，对于前端路由的单页应用（SPA）尤其重要。
- **用途:** 在这里定义的页面，可以在“巡检计划”或“特征”的适用范围配置中被引用。
  `,
  'feature-sources': `
# 特征数据源 (Feature Sources)

**产品逻辑:**

此页面专注于管理从外部导入的特征。很多时候，一些基础特征已经在其他数据平台（如数据仓库）中被计算好了，我们无需重复建设。

- **导入流程:**
  - 点击“特征导入”，会进入一个向导流程。
  - 用户需要选择数据源（如雨燕、ODPS），并完成字段映射（告诉平台哪个源字段对应哪个目标字段，如 \`user_id\` -> \`userId\`）。
  - 用户还可以配置过滤规则，只导入一部分数据。
- **价值:** 实现了特征的复用，打通了公司内部的数据资产，避免重复造轮子。
  `,
  'product-settings': `
# 产品设置 (Product Settings)

**产品逻辑:**

提供对产品本身进行元信息管理和权限控制的功能。

- **基本信息:** 管理产品的名称、描述等。
- **成员管理:** （规划中）未来将支持多用户协作，可在此处添加成员、分配角色（管理员、编辑者、查看者）。
- **危险区域:** 提供高风险操作的入口，如删除整个产品。这需要非常谨慎的二次确认机制。
  `,
  punishments: `
# 处罚管理 (Punishment Management)

**产品逻辑:**

此模块旨在建立体验问题治理的闭环，通过明确的奖惩机制，驱动业务方主动、及时地解决用户体验问题。

- **处罚列表:** 集中展示所有处罚记录，便于追踪和审计。
  - **核心信息:** 清晰展示“处罚对象”、“关联的问题”、“处罚类型”和“执行状态”。
  - **可追溯性:** 每条处罚都必须关联一个或多个具体的问题ID，确保所有处罚都有据可依，上下文清晰。
- **新建处罚:**
  - **结构化表单:** 引导用户填写所有必要信息。
  - **关联问题:** 这是最关键的一步，用户可以从问题列表中搜索并关联问题，确保处罚的合理性。
  - **处罚手段:** 提供多种处罚方式（邮件通报、流量处罚、绩效扣分），以应对不同严重程度和业务场景的问题。
- **价值:** 将“发现问题”转化为“解决问题”的驱动力，建立权责清晰、有奖有罚的体验治理文化。
  `,
};

// Function to load comments from localStorage or initialize it
const loadComments = (): Record<PageKey, string> => {
    try {
        const storedComments = localStorage.getItem(STORAGE_KEY);
        if (storedComments) {
            return JSON.parse(storedComments);
        }
    } catch (error) {
        console.error("Failed to parse comments from localStorage", error);
    }
    // If nothing in storage or parsing fails, initialize with default data
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialCommentsData));
    } catch (error) {
        console.error("Failed to initialize comments in localStorage", error);
    }
    return initialCommentsData;
};

// Load comments from localStorage on module initialization.
export let pageComments = loadComments();

// This function now updates the in-memory state and persists the entire object to localStorage.
export const updatePageComment = (pageId: PageKey, newContent: string) => {
  if (pageId in pageComments) {
    pageComments[pageId] = newContent;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(pageComments));
    } catch (error) {
        console.error("Failed to save comments to localStorage", error);
    }
  }
};

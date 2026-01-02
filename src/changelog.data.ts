import { PageKey } from './comments.data';

export interface ChangeRecord {
    timestamp: string;
    description: string;
}

const featureSourceChanges: ChangeRecord[] = [
    {
        timestamp: '2024-05-25 11:00',
        description: '这个地方的特征导入，改为 + 特征数据源。\n全局注释功能，分为两个Tab，一个是显示页面的产品逻辑注释。另一个将我每次的改动Prompt，涉及到当前页面的按照时间轴展示出来。'
    },
    {
        timestamp: '2024-05-25 10:45',
        description: '相应的特征数据源详情页面展示的内容应该包含特征导入时的信息，编辑也是编辑这些信息，包含字段映射，雨燕监控项（仅雨燕监控导入的类型）等，重新设计数据源的详情和编辑功能，保证与特征导入相匹配'
    },
    {
        timestamp: '2024-05-25 10:30',
        description: '特征数据源中，这是一个数据源的列表，不是特征列表\n如图，不要显示特征类型，而是显示数据源的来源类型（雨燕监控、ODPS）\n点击某个卡片，进入的是数据源详情（XX特征）而不是特征详情'
    },
    {
        timestamp: '2024-05-25 10:15',
        description: '虚拟特征只能从特征管理中进行编排，数据源导入的只能是属性特征与行为特征。特征数据源进入编辑页面，用户编辑的是数据源接入（参考特征导入）信息'
    }
];

const rulePageChanges: ChangeRecord[] = [
    {
        timestamp: '2024-05-25 11:30',
        description: '变更记录只展示与当前页面相关的Prompt,比如这条记录就不应该展示在巡检规则页'
    }
];


// Changelog data is now page-specific.
export const changelogData: Partial<Record<PageKey, ChangeRecord[]>> = {
    'feature-sources': featureSourceChanges,
    'rules': rulePageChanges,
    'issues': [],
    'plans': [],
    'features': [],
    'application-sources': [],
    'page-sources': [],
    'product-settings': [],
    'plan-editor': [],
    'rule-editor': [],
};

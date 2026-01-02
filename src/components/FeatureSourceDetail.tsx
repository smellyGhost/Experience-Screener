import React from 'react';
import { Feature } from '../services/feature';

// --- Type Definitions ---
type DataType = '字符串' | '数值' | '布尔值' | '枚举';
interface FilterCondition { id: number; type: 'condition'; dataType: DataType; isJson: boolean; property: string; operator: any; value: string; }
interface FilterGroup { id: number; type: 'group'; conjunction: 'AND' | 'OR'; children: (FilterCondition | FilterGroup)[]; }


interface FeatureSourceDetailProps {
    feature: Feature;
    onClose: () => void;
    onEdit: (feature: Feature) => void;
}

const ReadOnlyFilterNode: React.FC<{ node: FilterCondition | FilterGroup, isRoot?: boolean }> = ({ node, isRoot = false }) => {
    if (node.type === 'condition') {
        return <div className="flex items-center space-x-2"><span className="font-semibold text-neutral-700">{node.property}</span><span className="font-mono text-indigo-600">{node.operator}</span><span className="font-semibold text-neutral-700 p-1 bg-neutral-200/60 rounded text-xs">{node.value}</span></div>;
    }
    return <div className={`relative ${!isRoot ? 'pl-6' : ''}`}>{!isRoot && <div className="absolute left-2 top-4 bottom-4 w-px bg-neutral-300"></div>}<div className="space-y-2">{node.children.map((child, i) => <div key={child.id} className="flex items-center space-x-3">{i > 0 && <span className={`text-xs font-bold rounded-full px-2 py-0.5 ${node.conjunction === 'AND' ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-800'}`}>{node.conjunction}</span>}<div className={`${child.type === 'group' ? 'p-3 bg-neutral-100/80 border border-neutral-200/80 rounded-lg w-full' : ''}`}><ReadOnlyFilterNode node={child} /></div></div>)}</div></div>;
};

const FeatureSourceDetail: React.FC<FeatureSourceDetailProps> = ({ feature, onEdit, onClose }) => {
    const { importConfig, sourceSystem } = feature;
    const isYuyan = sourceSystem === '雨燕监控';

    if (!importConfig) {
        return <div className="p-8 text-center text-neutral-500">此特征缺少导入配置信息。</div>;
    }

    return (
        <div className="p-8 h-full flex flex-col bg-neutral-50/70">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-6 h-6 text-neutral-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                    </button>
                    <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">数据源详情</h1>
                </div>
                <button onClick={() => onEdit(feature)} className="flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                    <span>编辑配置</span>
                </button>
            </header>
            <div className="flex-1 overflow-y-auto pr-4 -mr-4">
                <div className="max-w-4xl mx-auto space-y-8">
                    <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm"><div className="px-6 py-4 border-b border-neutral-200/80"><h2 className="text-base font-semibold text-neutral-900">数据源信息</h2></div><div className="p-6 grid grid-cols-2 gap-4 text-sm"><div className="p-3 bg-neutral-50/80 rounded-md"> <label className="block text-neutral-500 mb-1">来源系统</label> <p className="font-semibold text-neutral-800">{sourceSystem}</p></div>{isYuyan ? <><div className="p-3 bg-neutral-50/80 rounded-md"><label className="block text-neutral-500 mb-1">雨燕 ID</label><p className="font-semibold text-neutral-800 font-mono">{importConfig.yuyanId}</p></div><div className="p-3 bg-neutral-50/80 rounded-md col-span-2"><label className="block text-neutral-500 mb-1">APP ID</label><p className="font-semibold text-neutral-800 font-mono">{importConfig.appId}</p></div></> : <><div className="p-3 bg-neutral-50/80 rounded-md"><label className="block text-neutral-500 mb-1">ODPS Project</label><p className="font-semibold text-neutral-800 font-mono">{importConfig.odpsProject}</p></div><div className="p-3 bg-neutral-50/80 rounded-md"><label className="block text-neutral-500 mb-1">ODPS Table</label><p className="font-semibold text-neutral-800 font-mono">{importConfig.odpsTable}</p></div></>}</div></div>
                    <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm"><div className="px-6 py-4 border-b border-neutral-200/80"><h2 className="text-base font-semibold text-neutral-900">特征基础信息</h2></div><div className="p-6 space-y-4"><div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-neutral-600 mb-1">特征名称</label><p className="font-semibold text-neutral-800">{feature.name}</p></div><div><label className="block text-sm font-medium text-neutral-600 mb-1">特征类型</label><p className="font-semibold text-neutral-800">{feature.type}</p></div></div><div><label className="block text-sm font-medium text-neutral-600 mb-1">特征说明</label><p className="text-neutral-700">{feature.description || '-'}</p></div></div></div>
                    {isYuyan && importConfig.monitoringItem && <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm"><div className="px-6 py-4 border-b border-neutral-200/80"><h2 className="text-base font-semibold text-neutral-900">监控项配置</h2></div><div className="p-6 space-y-3"><div className="p-3 bg-neutral-50/80 rounded-md"><label className="block text-neutral-500 mb-1">监控项</label><p className="font-semibold text-neutral-800">{importConfig.monitoringItem.name}</p></div><div className="p-3 bg-neutral-50/80 rounded-md"><label className="block text-neutral-500 mb-1">已选消息类型</label><div className="flex flex-wrap gap-2 mt-1">{importConfig.messageTypes?.map(mt => <span key={mt.id} className="text-xs font-medium bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">{mt.name}</span>)}</div></div></div></div>}
                    <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm"><div className="px-6 py-4 border-b border-neutral-200/80"><h2 className="text-base font-semibold text-neutral-900">字段映射</h2></div><div className="p-6"><div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-4"><h3 className="font-semibold text-neutral-800 text-sm">目标字段</h3><h3 className="font-semibold text-neutral-800 text-sm">源字段</h3></div><div className="space-y-3">{importConfig.fieldMappings.map((m, i) => <div key={i} className="grid grid-cols-2 gap-x-8 p-2 bg-neutral-50/70 rounded-md text-sm"><p className="font-medium text-neutral-700">{m.target}</p><p className="font-mono text-neutral-700">{m.source}</p></div>)}</div></div></div>
                    {importConfig.attributes.length > 0 && <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm"><div className="px-6 py-4 border-b border-neutral-200/80"><h2 className="text-base font-semibold text-neutral-900">特征属性</h2></div><div className="p-6"><div className="grid grid-cols-3 gap-x-4 gap-y-2 mb-4"><h3 className="font-semibold text-neutral-800 text-sm">属性名称</h3><h3 className="font-semibold text-neutral-800 text-sm">数据类型</h3><h3 className="font-semibold text-neutral-800 text-sm">源字段</h3></div><div className="space-y-3">{importConfig.attributes.map(attr => <div key={attr.id} className="grid grid-cols-3 gap-x-4 p-2 bg-neutral-50/70 rounded-md text-sm"><p className="font-medium text-neutral-700">{attr.targetField}</p><p className="font-mono text-neutral-700">{attr.dataType}</p><p className="font-mono text-neutral-700">{attr.sourceField}</p></div>)}</div></div></div>}
                    <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm"><div className="px-6 py-4 border-b border-neutral-200/80"><h2 className="text-base font-semibold text-neutral-900">数据过滤</h2></div><div className="p-6 text-sm">{importConfig.filterTree.children.length > 0 ? <ReadOnlyFilterNode node={importConfig.filterTree} isRoot /> : <p className="text-neutral-500">未配置过滤条件，所有数据都将导入。</p>}</div></div>
                </div>
            </div>
        </div>
    );
};

export default FeatureSourceDetail;
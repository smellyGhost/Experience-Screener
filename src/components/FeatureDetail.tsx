import React from 'react';
import { Feature, FeatureSource, FeatureType, FeatureScopeConfig } from '../services/feature';

interface FeatureDetailProps {
    feature: Feature;
    onClose: () => void;
    onEdit: (feature: Feature) => void;
}

type DisplayFeatureType = '虚拟特征' | '行为特征' | '属性特征';

const mapToDisplayType = (type: FeatureType): DisplayFeatureType => {
    if (type === '行为序列' || type === '特征组合') {
        return '虚拟特征';
    }
    return type;
};

const highPriorityPopupLogic = `{
  "operator": "AND",
  "conditions": [
    { "feature": "营销弹窗出现" },
    { "attribute": "模型识别置信度", "operator": ">", "value": "80" }
  ]
}`;
const backInterceptLogic = `{
  "sequence": [
    { "event": "click", "target": "返回按钮", "within": "3s" },
    { "event": "page_stay" }
  ]
}`;

const getFeatureTypeClass = (type: DisplayFeatureType) => {
    switch (type) {
        case '虚拟特征': return 'bg-purple-100 text-purple-800';
        case '行为特征': return 'bg-green-100 text-green-800';
        case '属性特征': return 'bg-yellow-100 text-yellow-800';
        default: return 'bg-neutral-100 text-neutral-800';
    }
};

const getFeatureSourceName = (source: FeatureSource) => {
    switch(source) {
        case 'Platform': return '平台默认';
        case 'Imported': return '数据导入';
        case 'Custom': return '自定义编排';
        default: return '未知';
    }
};

const FeatureDetail: React.FC<FeatureDetailProps> = ({ feature, onEdit, onClose }) => {
    const renderScopeDetails = (scopeConfig: FeatureScopeConfig) => {
        let title = '';
        switch (scopeConfig.type) {
            case 'unlimited': title = '不限定'; break;
            case 'page': title = '页面访问'; break;
            case 'service': title = '服务使用'; break;
            case 'session': title = '会话 (Session)'; break;
            default: title = '未知';
        }

        const pages = scopeConfig.pages ?? [];
        const services = scopeConfig.services ?? [];

        return (
            <>
                <p className="font-semibold text-neutral-800">{title}</p>
                {scopeConfig.type === 'page' && pages.length > 0 && (
                    <ul className="text-xs text-neutral-500 font-mono mt-2 list-disc pl-5 space-y-1">
                        {pages.map((p, i) => <li key={i} className="truncate" title={p.value}>{p.value || '未指定URL'}</li>)}
                    </ul>
                )}
                {scopeConfig.type === 'service' && services.length > 0 && (
                    <ul className="text-xs text-neutral-500 font-mono mt-2 list-disc pl-5 space-y-1">
                        {services.map((s, i) => <li key={i}>{s.value}</li>)}
                    </ul>
                )}
            </>
        );
    };

    const displayType = mapToDisplayType(feature.type);

    return (
        <div className="p-8 h-full flex flex-col bg-neutral-50/70">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-6 h-6 text-neutral-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                    </button>
                    <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">特征详情</h1>
                </div>
                <button onClick={() => onEdit(feature)} className="flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                    <span>编辑</span>
                </button>
            </header>
            <div className="flex-1 overflow-y-auto pr-4 -mr-4">
                <div className="max-w-4xl mx-auto bg-white border border-neutral-200/80 rounded-lg shadow-sm p-8">
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-neutral-800">{feature.name}</h2>
                            <p className="text-neutral-500 mt-1">{feature.description}</p>
                        </div>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getFeatureTypeClass(displayType)}`}>
                            {displayType}
                        </span>
                    </div>
                    <div className="mt-8 border-t border-neutral-200/80 pt-6 grid grid-cols-3 gap-6 text-sm">
                        <div>
                            <label className="block text-neutral-500 mb-1">适用场景</label>
                            {renderScopeDetails(feature.scopeConfig)}
                        </div>
                        <div>
                            <label className="block text-neutral-500 mb-1">创建人</label>
                            <p className="font-semibold text-neutral-800">{feature.creator}</p>
                        </div>
                        <div>
                            <label className="block text-neutral-500 mb-1">来源</label>
                            <p className="font-semibold text-neutral-800">{getFeatureSourceName(feature.source)}</p>
                        </div>
                        <div>
                            <label className="block text-neutral-500 mb-1">最后更新</label>
                            <p className="font-semibold text-neutral-800">{feature.lastUpdateTime}</p>
                        </div>
                        <div>
                            <label className="block text-neutral-500 mb-1">状态</label>
                            <p className={`font-semibold ${feature.enabled ? 'text-green-600' : 'text-red-600'}`}>{feature.enabled ? '已启用' : '已禁用'}</p>
                        </div>
                    </div>
                    
                    {feature.parameters && feature.parameters.length > 0 && (
                        <div className="mt-8 border-t border-neutral-200/80 pt-6">
                            <h3 className="text-lg font-semibold text-neutral-900 mb-4">特征属性</h3>
                            <div className="space-y-3">
                                {feature.parameters.map(param => (
                                    <div key={param.name} className="p-3 bg-neutral-50/70 border border-neutral-200/60 rounded-lg grid grid-cols-3 gap-4 items-center text-sm">
                                        <div className="font-medium text-neutral-800">{param.name}</div>
                                        <div className="font-mono bg-neutral-200 text-neutral-700 px-2 py-0.5 rounded w-fit">{param.type}</div>
                                        {param.options && <div className="text-neutral-500 truncate text-xs">可选值: {param.options.join(', ')}</div>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {(feature.type === '特征组合' || feature.type === '行为序列') && (
                        <div className="mt-8 border-t border-neutral-200/80 pt-6">
                            <h3 className="text-lg font-semibold text-neutral-900 mb-4">编排逻辑</h3>
                            <div className="font-mono text-sm bg-neutral-800 text-neutral-100 rounded-lg p-4 whitespace-pre-wrap">
                                {feature.name === '高优弹窗' ? highPriorityPopupLogic :
                                 feature.name === '返回拦截' ? backInterceptLogic :
                                 <span className="text-neutral-400">此特征无编排逻辑</span>}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FeatureDetail;
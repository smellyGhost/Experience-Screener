import React, { useState, useMemo, useRef, useEffect } from 'react';
import { features as initialFeatures, plans, inspectionRules } from '../services/data';
import { Feature, FeatureSource, FeatureType, FeatureScopeConfig, FeatureSourceSystem } from '../services/feature';

import FeatureSourceDetail from './FeatureSourceDetail';
import FeatureSourceEditor from './FeatureSourceEditor';
import FeatureImport from './FeatureImport';

type View = 'list' | 'detail' | 'import' | 'edit';

const sourceSystems: FeatureSourceSystem[] = ['雨燕监控', 'ODPS'];

const getSourceSystemClass = (system?: FeatureSourceSystem) => {
    switch (system) {
        case '雨燕监控': return { bg: 'bg-cyan-100', text: 'text-cyan-800' };
        case 'ODPS': return { bg: 'bg-slate-100', text: 'text-slate-800' };
        default: return { bg: 'bg-neutral-100', text: 'text-neutral-800' };
    }
};

const getFeatureAttributes = (feature: Feature): string[] => {
    const params = feature.parameters?.filter(p => p.enabled !== false).map(p => p.name) || [];
    const attrs = feature.importConfig?.attributes.map(a => a.targetField) || [];
    return [...new Set([...params, ...attrs])];
};

const FeatureSourceList = () => {
    const [view, setView] = useState<View>('list');
    const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
    const [isFeatureUsed, setIsFeatureUsed] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [features, setFeatures] = useState<Feature[]>(initialFeatures);
    
    // Filtering state
    type SourceSystemFilter = FeatureSourceSystem | '全部';
    const sourceSystemOptions: SourceSystemFilter[] = ['全部', ...sourceSystems];
    const [activeSourceSystem, setActiveSourceSystem] = useState<SourceSystemFilter>('全部');

    const checkUsage = (feature: Feature): boolean => {
        // 1. Find rules that use this feature by name
        const rulesUsingFeature = inspectionRules
            .filter(rule => rule.logic && rule.logic.includes(`"${feature.name}"`))
            .map(rule => rule.name);
        
        if (rulesUsingFeature.length === 0) {
            return false;
        }

        // 2. Check if any active plans use these rules
        const activePlans = plans.filter(plan => plan.status === '运行中');
        return activePlans.some(plan =>
            plan.rules.some(planRuleName =>
                rulesUsingFeature.includes(planRuleName)
            )
        );
    };

    const handleDelete = (e: React.MouseEvent, featureId: string) => {
        e.stopPropagation();
        const featureToDelete = features.find(f => f.id === featureId);
        if (!featureToDelete) return;

        if (checkUsage(featureToDelete)) {
            alert("无法删除。此数据源对应的特征正在一个或多个有效的巡检计划中使用。请先从相关巡检计划和规则中移除引用。");
            return;
        }

        if (window.confirm(`确定要删除数据源 "${featureToDelete.name}" 吗？此操作不可撤销。`)) {
            setFeatures(currentFeatures => currentFeatures.filter(f => f.id !== featureId));
        }
    };

    const importedFeatures = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return features.filter(f => {
            if (f.source !== 'Imported') return false;

            const sourceSystemMatch = activeSourceSystem === '全部' || f.sourceSystem === activeSourceSystem;
            const termMatch = term === '' || f.name.toLowerCase().includes(term) || f.description.toLowerCase().includes(term);

            return sourceSystemMatch && termMatch;
        });
    }, [searchTerm, activeSourceSystem, features]);

    const handleSelectFeature = (feature: Feature) => {
        setSelectedFeature(feature);
        setView('detail');
    };

    const handleEditFeature = (feature: Feature) => {
        setSelectedFeature(feature);
        setIsFeatureUsed(checkUsage(feature));
        setView('edit');
    };

    const handleCloseDetail = () => {
        setSelectedFeature(null);
        setView('list');
    };
    
    if (view === 'detail' && selectedFeature) {
        return <FeatureSourceDetail feature={selectedFeature} onClose={handleCloseDetail} onEdit={handleEditFeature} />;
    }
    if (view === 'edit' && selectedFeature) {
        return <FeatureSourceEditor feature={selectedFeature} isUsed={isFeatureUsed} onClose={handleCloseDetail} />;
    }
    if (view === 'import') {
        return <FeatureImport onClose={handleCloseDetail} />;
    }

    return (
        <div className="p-8 h-full flex flex-col">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">数据源列表</h1>
                    <p className="mt-1 text-neutral-500">管理所有从外部导入的特征及其数据源配置。</p>
                </div>
                <button onClick={() => setView('import')} className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" /></svg>
                    <span>新增特征数据源</span>
                </button>
            </header>

             <div className="mb-4 p-2 bg-white/80 backdrop-blur-sm rounded-xl border border-neutral-200/80 flex items-center justify-between sticky top-4 z-10 shadow-sm">
                 <div className="flex items-center space-x-1">
                    <div className="flex items-center space-x-1 text-sm font-medium">
                        {sourceSystemOptions.map(s => (
                            <button 
                                key={s} 
                                onClick={() => setActiveSourceSystem(s)} 
                                className={`px-3 py-1.5 rounded-md transition-colors ${
                                    activeSourceSystem === s 
                                    ? 'bg-neutral-800 text-white shadow-sm' 
                                    : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-700'
                                }`}>
                                {s === '全部' ? '全部来源系统' : s}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="搜索已导入的特征..."
                            className="w-72 bg-neutral-100 border-transparent rounded-md py-2 px-3 pl-9 text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 -mr-2">
                {importedFeatures.length === 0 ? (
                    <div className="text-center py-20 text-neutral-500">
                        <p className="font-semibold text-neutral-700">没有找到导入的特征</p>
                    </div>
                ) : (
                    <div className="bg-white border border-neutral-200/80 rounded-xl">
                         <table className="w-full text-sm text-left text-neutral-500">
                            <thead className="text-xs text-neutral-700 uppercase bg-neutral-50/70 sticky top-0">
                                <tr>
                                    <th scope="col" className="px-6 py-3">数据源名称</th>
                                    <th scope="col" className="px-6 py-3">关联特征</th>
                                    <th scope="col" className="px-6 py-3">来源系统</th>
                                    <th scope="col" className="px-6 py-3">创建人</th>
                                    <th scope="col" className="px-6 py-3">创建时间</th>
                                    <th scope="col" className="px-6 py-3 text-right">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {importedFeatures.map(feature => {
                                   const sourceSystemClasses = getSourceSystemClass(feature.sourceSystem);
                                   const attributes = feature.sourceSystem === 'ODPS' 
                                     ? [feature.name]
                                     : getFeatureAttributes(feature);
                                   return (
                                        <tr key={feature.id} onClick={() => handleSelectFeature(feature)} className="bg-white border-b hover:bg-neutral-50/70 cursor-pointer">
                                            <th scope="row" className="px-6 py-4 font-bold text-neutral-900 whitespace-nowrap">
                                                {feature.name}
                                                <p className="font-normal text-neutral-500 text-xs mt-1 max-w-xs truncate">{feature.description}</p>
                                            </th>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-1 max-w-xs">
                                                    {attributes.length > 0 ? attributes.map(attr => (
                                                        <button
                                                            key={attr}
                                                            onClick={(e) => { e.stopPropagation(); handleSelectFeature(feature); }}
                                                            className="text-xs bg-neutral-200 text-neutral-700 px-2 py-0.5 rounded hover:bg-indigo-100 hover:text-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                                        >
                                                          {attr}
                                                        </button>
                                                    )) : <span className="text-xs text-neutral-400">-</span>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${sourceSystemClasses.bg} ${sourceSystemClasses.text}`}>{feature.sourceSystem}</span>
                                            </td>
                                            <td className="px-6 py-4">{feature.creator}</td>
                                            <td className="px-6 py-4">{feature.lastUpdateTime.split(' ')[0]}</td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end space-x-4">
                                                    <button onClick={(e) => { e.stopPropagation(); handleEditFeature(feature); }} className="font-medium text-indigo-600 hover:text-indigo-800 transition-colors">编辑</button>
                                                    <button onClick={(e) => handleDelete(e, feature.id)} className="font-medium text-red-600 hover:text-red-800 transition-colors">删除</button>
                                                </div>
                                            </td>
                                       </tr>
                                   );
                                })}
                            </tbody>
                         </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FeatureSourceList;
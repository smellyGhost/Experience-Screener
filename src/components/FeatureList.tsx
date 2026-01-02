import React, { useState, useMemo, useRef, useEffect } from 'react';
import { features as initialFeatures } from '../services/data';
import { Feature, FeatureSource, FeatureType, FeatureScopeConfig } from '../services/feature';

import FeatureDetail from './FeatureDetail';
import FeatureEditor from './FeatureEditor';
import FeatureImport from './FeatureImport';
import ToggleSwitch from './ToggleSwitch';

type View = 'list' | 'detail' | 'edit' | 'import';
type ListViewMode = 'grid' | 'list';
type StatusFilter = '全部' | '启用' | '停用';
const statusFilters: StatusFilter[] = ['全部', '启用', '停用'];

type DisplayFeatureType = '虚拟特征' | '行为特征' | '属性特征';
const displayFeatureTypes: DisplayFeatureType[] = ['虚拟特征', '行为特征', '属性特征'];

const mapToDisplayType = (type: FeatureType): DisplayFeatureType => {
    if (type === '行为序列' || type === '特征组合') {
        return '虚拟特征';
    }
    return type;
};

const getFeatureTypeClass = (type: DisplayFeatureType) => {
    switch (type) {
        case '虚拟特征': return { bg: 'bg-purple-100', text: 'text-purple-800' };
        case '行为特征': return { bg: 'bg-green-100', text: 'text-green-800' };
        case '属性特征': return { bg: 'bg-yellow-100', text: 'text-yellow-800' };
        default: return { bg: 'bg-neutral-100', text: 'text-neutral-800' };
    }
};

const getFeatureSourceName = (source: FeatureSource) => {
    switch(source) {
        case 'Platform': return '平台通用特征';
        case 'Imported': return '数据导入';
        case 'Custom': return '自定义编排';
        default: return '未知';
    }
};

const getScopeSummary = (scopeConfig: FeatureScopeConfig) => {
    if (!scopeConfig) return '未知';
    switch (scopeConfig.type) {
        case 'unlimited': return '不限定';
        case 'page': return `页面访问 ${scopeConfig.pages?.length ? `(${scopeConfig.pages.length})` : ''}`;
        case 'service': return `服务使用 ${scopeConfig.services?.length ? `(${scopeConfig.services.length})` : ''}`;
        case 'session': return '会话';
        default: return '未知';
    }
};

const FeatureList = () => {
    const [view, setView] = useState<View>('list');
    const [listViewMode, setListViewMode] = useState<ListViewMode>('list');
    const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
    const [features, setFeatures] = useState<Feature[]>(initialFeatures);

    // State for filtering
    const [searchTerm, setSearchTerm] = useState('');
    const [activeStatus, setActiveStatus] = useState<StatusFilter>('启用');
    
    const [activeTypes, setActiveTypes] = useState<DisplayFeatureType[]>([]);
    const [isTypeDropdownOpen, setTypeDropdownOpen] = useState(false);
    const typeDropdownRef = useRef<HTMLDivElement>(null);
    
    const uniqueSources = useMemo(() => [...new Set(features.map(f => f.source))], [features]);
    const [activeSources, setActiveSources] = useState<FeatureSource[]>([]);
    const [isSourceDropdownOpen, setSourceDropdownOpen] = useState(false);
    const sourceDropdownRef = useRef<HTMLDivElement>(null);
    
    const handleStatusChange = (featureId: string, enabled: boolean) => {
        setFeatures(currentFeatures =>
            currentFeatures.map(f => (f.id === featureId ? { ...f, enabled } : f))
        );
    };

    const handleDeleteFeature = (e: React.MouseEvent, featureId: string) => {
        e.stopPropagation();
        if (window.confirm('确定要删除此特征吗？此操作不可撤销。')) {
            setFeatures(currentFeatures => currentFeatures.filter(f => f.id !== featureId));
        }
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (typeDropdownRef.current && !typeDropdownRef.current.contains(event.target as Node)) {
                setTypeDropdownOpen(false);
            }
            if (sourceDropdownRef.current && !sourceDropdownRef.current.contains(event.target as Node)) {
                setSourceDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredFeatures = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return features.filter(f => {
            const statusMatch = activeStatus === '全部' || (f.enabled && activeStatus === '启用') || (!f.enabled && activeStatus === '停用');
            const typeMatch = activeTypes.length === 0 || activeTypes.some(activeType => {
                if (activeType === '虚拟特征') {
                    return f.type === '行为序列' || f.type === '特征组合';
                }
                return f.type === activeType;
            });
            const sourceMatch = activeSources.length === 0 || activeSources.includes(f.source);
            const termMatch = term === '' || f.name.toLowerCase().includes(term) || f.description.toLowerCase().includes(term);

            return statusMatch && typeMatch && sourceMatch && termMatch;
        });
    }, [searchTerm, activeStatus, activeTypes, activeSources, features]);
    
    const handleTypeChange = (type: DisplayFeatureType, isChecked: boolean) => {
        setActiveTypes(prev => isChecked ? [...prev, type] : prev.filter(t => t !== type));
    };

    const handleSourceChange = (source: FeatureSource, isChecked: boolean) => {
        setActiveSources(prev => isChecked ? [...prev, source] : prev.filter(s => s !== source));
    };

    const handleSelectFeature = (feature: Feature) => {
        setSelectedFeature(feature);
        setView('detail');
    };

    const handleEditFeature = (feature: Feature) => {
        setSelectedFeature(feature);
        setView('edit');
    };

    const handleCreateFeature = () => {
        setSelectedFeature(null);
        setView('edit');
    };

    const handleCloseDetail = () => {
        setSelectedFeature(null);
        setView('list');
    };

    if (view === 'detail' && selectedFeature) {
        return <FeatureDetail feature={selectedFeature} onClose={handleCloseDetail} onEdit={handleEditFeature} />;
    }
    if (view === 'edit') {
        return <FeatureEditor feature={selectedFeature} onClose={handleCloseDetail} />;
    }
    if (view === 'import') {
        return <FeatureImport onClose={handleCloseDetail} />;
    }

    // List View
    return (
        <div className="p-8 h-full flex flex-col">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">特征管理</h1>
                    <p className="mt-1 text-neutral-500">管理和编排用于识别用户行为和属性的特征。</p>
                </div>
                <div className="flex items-center space-x-3">
                    <button onClick={handleCreateFeature} className="flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" /></svg>
                        <span>新增虚拟特征</span>
                    </button>
                </div>
            </header>

            <div className="mb-4 p-2 bg-white/80 backdrop-blur-sm rounded-xl border border-neutral-200/80 flex items-center justify-between sticky top-4 z-10 shadow-sm">
                <div className="flex items-center space-x-1">
                     <div className="flex items-center space-x-1 text-sm font-medium">
                        {statusFilters.map(s => (
                            <button key={s} onClick={() => setActiveStatus(s)} className={`px-4 py-1.5 rounded-md transition-colors ${activeStatus === s ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-700'}`}>{s}</button>
                        ))}
                    </div>
                    <div className="w-px h-5 bg-neutral-200 mx-2"></div>
                    <div ref={typeDropdownRef} className="relative">
                        <button onClick={() => setTypeDropdownOpen(!isTypeDropdownOpen)} className="flex items-center space-x-2 text-sm font-medium text-neutral-700 hover:bg-neutral-200/60 p-2 rounded-md transition-colors">
                            <span>{activeTypes.length > 0 ? `分类 (${activeTypes.length})` : '全部分类'}</span>
                            <svg className={`w-4 h-4 text-neutral-500 transition-transform ${isTypeDropdownOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" /></svg>
                        </button>
                        {isTypeDropdownOpen && (
                            <div className="absolute z-20 mt-2 w-56 origin-top-left rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                                <div className="p-2 space-y-1">
                                    {displayFeatureTypes.map(c => (
                                        <label key={c} className="flex items-center space-x-2 p-2 rounded-md hover:bg-neutral-100 cursor-pointer">
                                            <input type="checkbox" checked={activeTypes.includes(c)} onChange={(e) => handleTypeChange(c, e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                                            <span className="text-sm text-neutral-700">{c}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                     <div ref={sourceDropdownRef} className="relative">
                        <button onClick={() => setSourceDropdownOpen(!isSourceDropdownOpen)} className="flex items-center space-x-2 text-sm font-medium text-neutral-700 hover:bg-neutral-200/60 p-2 rounded-md transition-colors">
                            <span>{activeSources.length > 0 ? `来源 (${activeSources.length})` : '全部来源'}</span>
                            <svg className={`w-4 h-4 text-neutral-500 transition-transform ${isSourceDropdownOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" /></svg>
                        </button>
                        {isSourceDropdownOpen && (
                            <div className="absolute z-20 mt-2 w-56 origin-top-left rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                                <div className="p-2 space-y-1">
                                    {uniqueSources.map(s => (
                                        <label key={s} className="flex items-center space-x-2 p-2 rounded-md hover:bg-neutral-100 cursor-pointer">
                                            <input type="checkbox" checked={activeSources.includes(s)} onChange={(e) => handleSourceChange(s, e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                                            <span className="text-sm text-neutral-700">{getFeatureSourceName(s)}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}
                     </div>
                </div>
                <div className="flex items-center space-x-3">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="搜索特征名称..."
                            className="w-72 bg-neutral-100 border-transparent rounded-md py-2 px-3 pl-9 text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
                    </div>
                     <div className="flex items-center p-1 bg-neutral-200/70 rounded-lg">
                        <button onClick={() => setListViewMode('grid')} title="网格视图" className={`p-1.5 rounded-md ${listViewMode === 'grid' ? 'bg-white shadow-sm' : 'text-neutral-500 hover:text-neutral-800'}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M6.5 2A1.5 1.5 0 0 0 5 3.5v2A1.5 1.5 0 0 0 6.5 7h2A1.5 1.5 0 0 0 10 5.5v-2A1.5 1.5 0 0 0 8.5 2h-2ZM5 9.5A1.5 1.5 0 0 1 6.5 8h2A1.5 1.5 0 0 1 10 9.5v2A1.5 1.5 0 0 1 8.5 13h-2A1.5 1.5 0 0 1 5 11.5v-2Z" /></svg>
                        </button>
                        <button onClick={() => setListViewMode('list')} title="列表视图" className={`p-1.5 rounded-md ${listViewMode === 'list' ? 'bg-white shadow-sm' : 'text-neutral-500 hover:text-neutral-800'}`}>
                             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M2 3.5A1.5 1.5 0 0 1 3.5 2h9A1.5 1.5 0 0 1 14 3.5v1A1.5 1.5 0 0 1 12.5 6h-9A1.5 1.5 0 0 1 2 4.5v-1ZM2 10.5A1.5 1.5 0 0 1 3.5 9h9A1.5 1.5 0 0 1 14 10.5v1A1.5 1.5 0 0 1 12.5 13h-9A1.5 1.5 0 0 1 2 11.5v-1Z" /></svg>
                        </button>
                    </div>
                </div>
            </div>
            
            {listViewMode === 'grid' ? (
                <div className="flex-1 overflow-y-auto pr-2 -mr-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {filteredFeatures.map(feature => {
                            const displayType = mapToDisplayType(feature.type);
                            const typeClasses = getFeatureTypeClass(displayType);
                            return (
                                <div key={feature.id} onClick={() => handleSelectFeature(feature)} className="bg-white border border-neutral-200/80 rounded-xl p-5 flex flex-col cursor-pointer hover:shadow-lg hover:border-indigo-200 transition-all duration-200 hover:-translate-y-1">
                                    <div className="flex justify-between items-start">
                                        <h2 className="text-base font-bold text-neutral-800 flex-1 pr-2">{feature.name}</h2>
                                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${typeClasses.bg} ${typeClasses.text}`}>{displayType}</span>
                                    </div>
                                    <p className="text-xs text-neutral-500 mt-2 flex-grow h-10">{feature.description}</p>
                                    <div className="mt-4 pt-4 border-t border-neutral-200/60 text-xs text-neutral-500 flex justify-between items-center">
                                        <div>
                                            <p>创建人: {feature.creator}</p>
                                            <p>更新于: {feature.lastUpdateTime.split(' ')[0]}</p>
                                        </div>
                                        <div className={`w-2.5 h-2.5 rounded-full ${feature.enabled ? 'bg-green-500' : 'bg-neutral-400'}`} title={feature.enabled ? '已启用' : '已禁用'}></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                     {filteredFeatures.length === 0 && (
                        <div className="text-center py-20 text-neutral-500">
                            <p className="font-semibold text-neutral-700">没有找到特征</p>
                        </div>
                     )}
                </div>
            ) : (
                <div className="flex-1 overflow-y-auto pr-2 -mr-2 bg-white border border-neutral-200/80 rounded-xl">
                 <table className="w-full text-sm text-left text-neutral-500">
                    <thead className="text-xs text-neutral-700 uppercase bg-neutral-50/70 sticky top-0">
                        <tr>
                            <th scope="col" className="px-6 py-3">特征名称</th>
                            <th scope="col" className="px-6 py-3">特征类型</th>
                            <th scope="col" className="px-6 py-3">适用场景</th>
                            <th scope="col" className="px-6 py-3">创建方式</th>
                            <th scope="col" className="px-6 py-3">创建人</th>
                            <th scope="col" className="px-6 py-3">最后更新</th>
                            <th scope="col" className="px-6 py-3">状态</th>
                            <th scope="col" className="px-6 py-3 text-right">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredFeatures.map((feature, index) => {
                           const displayType = mapToDisplayType(feature.type);
                           const typeClasses = getFeatureTypeClass(displayType);
                           const isPlatformFeature = feature.source === 'Platform';
                           return (
                                <tr key={feature.id} onClick={() => handleSelectFeature(feature)} className={`group border-b hover:bg-indigo-50/50 cursor-pointer ${index % 2 === 0 ? 'bg-white' : 'bg-neutral-50/50'}`}>
                                    <th scope="row" className="px-6 py-4 font-bold text-neutral-900 whitespace-nowrap">
                                        {feature.name}
                                        <p className="font-normal text-neutral-500 text-xs mt-1 max-w-xs truncate">{feature.description}</p>
                                    </th>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${typeClasses.bg} ${typeClasses.text}`}>{displayType}</span>
                                    </td>
                                    <td className="px-6 py-4">{getScopeSummary(feature.scopeConfig)}</td>
                                    <td className="px-6 py-4">{getFeatureSourceName(feature.source)}</td>
                                    <td className="px-6 py-4">{feature.creator}</td>
                                    <td className="px-6 py-4">{feature.lastUpdateTime.split(' ')[0]}</td>
                                    <td className="px-6 py-4">
                                         <ToggleSwitch 
                                             enabled={feature.enabled} 
                                             onChange={(enabled) => handleStatusChange(feature.id, enabled)}
                                         />
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {!isPlatformFeature ? (
                                            <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleEditFeature(feature); }}
                                                    className="p-2 rounded-md text-neutral-500 hover:bg-indigo-100 hover:text-indigo-600 transition-colors"
                                                    title="编辑"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M13.488 2.513a1.75 1.75 0 0 0-2.475 0L3 10.536V13h2.464L13.488 4.988a1.75 1.75 0 0 0 0-2.474Z" /><path d="M14.24 5.732 10.268 1.76a.75.75 0 0 0-1.06 1.06L12.939 6.56a.25.25 0 0 1 0 .354l-.353.353a.75.75 0 0 0 1.06 1.06l.354-.353a1.75 1.75 0 0 0 0-2.475Z" /></svg>
                                                </button>
                                                <button 
                                                    onClick={(e) => handleDeleteFeature(e, feature.id)}
                                                    className="p-2 rounded-md text-neutral-500 hover:bg-red-100 hover:text-red-600 transition-colors"
                                                    title="删除"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M5 3.25V4H2.75a.75.75 0 0 0 0 1.5h.5v6.5A1.75 1.75 0 0 0 5 13.75h6a1.75 1.75 0 0 0 1.75-1.75V5.5h.5a.75.75 0 0 0 0-1.5H11v-.75A2.25 2.25 0 0 0 8.75 1h-1.5A2.25 2.25 0 0 0 5 3.25Zm2.25-.75a.75.75 0 0 0-.75.75V4h3v-.75a.75.75 0 0 0-.75-.75h-1.5Z" clipRule="evenodd" /></svg>
                                                </button>
                                            </div>
                                        ) : null}
                                    </td>
                               </tr>
                           );
                        })}
                    </tbody>
                 </table>
                 {filteredFeatures.length === 0 && (
                    <div className="text-center py-20 text-neutral-500">
                        <p className="font-semibold text-neutral-700">没有找到特征</p>
                    </div>
                 )}
            </div>
            )}
        </div>
    );
};

export default FeatureList;
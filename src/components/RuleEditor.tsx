import React, { useState, useMemo } from 'react';
import { InspectionRule, inspectionRules, features } from '../services/data';
import { Feature, FeatureParameter, FeatureType } from '../services/feature';

// --- State & Type Definitions for Rule Orchestration ---

type ConditionType = 'feature';
type LogicalOperator = 'AND' | 'OR';
type FeatureOccurrence = '发生' | '未发生';
type NumericOperator = '=' | '!=' | '>' | '<' | '>=' | '<=';

interface ConditionParameterValue {
    name: string;
    operator?: NumericOperator;
    value: any;
}

interface RuleCondition {
    id: number;
    type: ConditionType;
    featureId: string | null;
    occurrence?: FeatureOccurrence;
    parameterValues?: ConditionParameterValue[];
}

interface RuleGroup {
    id: number;
    type: 'group';
    operator: LogicalOperator;
    children: (RuleCondition | RuleGroup)[];
}

let nextNodeId = 0;
const createCondition = (): RuleCondition => ({ id: nextNodeId++, type: 'feature', featureId: null, parameterValues: [] });
const createGroup = (): RuleGroup => ({ id: nextNodeId++, type: 'group', operator: 'AND', children: [createCondition()] });


// --- Component Props ---

interface RuleEditorProps {
    rule?: InspectionRule | null;
    onClose: () => void;
}

// --- Scope Configuration Types ---
type ScopeType = 'unlimited' | 'page' | 'service' | 'session';

interface PageUrl { id: number; value: string; }
let nextPageUrlId = 0;

interface ServiceFunnel {
  id: number;
  type: 'existing' | 'manual';
  value: string; // name for existing, or start->end for manual
}
let nextFunnelId = 0;

const existingServices = [
  { id: 'S01', name: '用户注册流程' },
  { id: 'S02', name: '商品购买流程' },
  { id: 'S03', name: '售后服务申请' },
  { id: 'S04', name: '会员中心任务' },
];

// --- Main Editor Component ---

const RuleEditor: React.FC<RuleEditorProps> = ({ rule, onClose }) => {
    const isEditing = !!rule;
    const [conditionTree, setConditionTree] = useState<RuleGroup>(createGroup());
    const [isFeatureModalOpen, setFeatureModalOpen] = useState(false);
    const [featureSearchTerm, setFeatureSearchTerm] = useState('');
    const [activeConditionUpdater, setActiveConditionUpdater] = useState<((featureId: string) => void) | null>(null);

    // Scope State
    const [scope, setScope] = useState<ScopeType>('page');
    const [pageUrls, setPageUrls] = useState<PageUrl[]>([]);
    const [serviceFunnels, setServiceFunnels] = useState<ServiceFunnel[]>([]);
    
    const [isAddingFunnel, setIsAddingFunnel] = useState(false);
    const [newFunnelType, setNewFunnelType] = useState<'existing' | 'manual'>('existing');
    const [newFunnelExistingId, setNewFunnelExistingId] = useState('');
    const [newFunnelStart, setNewFunnelStart] = useState('');
    const [newFunnelEnd, setNewFunnelEnd] = useState('');

    const uniqueCategories = useMemo(() => [...new Set(inspectionRules.map(r => r.category))], []);
    
    const filteredModalFeatures = useMemo(() => features.filter(f => f.name.toLowerCase().includes(featureSearchTerm.toLowerCase())), [featureSearchTerm]);
    
    const groupedModalFeatures = useMemo(() => {
        const typeOrder: FeatureType[] = ['行为序列', '特征组合', '行为特征', '属性特征'];
        const grouped = new Map<FeatureType, Feature[]>();

        for (const feature of filteredModalFeatures) {
            if (!grouped.has(feature.type)) {
                grouped.set(feature.type, []);
            }
            grouped.get(feature.type)!.push(feature);
        }

        return typeOrder
            .map(type => ({ type, features: grouped.get(type) || [] }))
            .filter(group => group.features.length > 0);

    }, [filteredModalFeatures]);

    const handleTreeChange = (newTree: RuleGroup) => setConditionTree(newTree);

    const handleSelectFeature = (featureId: string) => {
        if (activeConditionUpdater) activeConditionUpdater(featureId);
        setFeatureModalOpen(false);
        setActiveConditionUpdater(null);
    };

    const openFeatureSelector = (updater: (featureId: string) => void) => {
        setFeatureSearchTerm('');
        setActiveConditionUpdater(() => updater);
        setFeatureModalOpen(true);
    };

    const addPageUrl = () => setPageUrls(prev => [...prev, { id: nextPageUrlId++, value: '' }]);
    const updatePageUrl = (id: number, value: string) => setPageUrls(prev => prev.map(p => p.id === id ? { ...p, value } : p));
    const removePageUrl = (id: number) => setPageUrls(prev => prev.filter(p => p.id !== id));
    
    const removeServiceFunnel = (id: number) => setServiceFunnels(prev => prev.filter(f => f.id !== id));
    const cancelAddFunnel = () => {
        setIsAddingFunnel(false);
        setNewFunnelExistingId('');
        setNewFunnelStart('');
        setNewFunnelEnd('');
    };
    const confirmAddFunnel = () => {
        let funnel: ServiceFunnel | null = null;
        if (newFunnelType === 'existing' && newFunnelExistingId) {
            const serviceName = existingServices.find(s => s.id === newFunnelExistingId)?.name;
            if (serviceName) {
                funnel = { id: nextFunnelId++, type: 'existing', value: serviceName };
            }
        } else if (newFunnelType === 'manual' && newFunnelStart && newFunnelEnd) {
            funnel = { id: nextFunnelId++, type: 'manual', value: `${newFunnelStart} -> ${newFunnelEnd}` };
        }
        
        if (funnel) setServiceFunnels(prev => [...prev, funnel!]);
        cancelAddFunnel();
    };

    return (
        <>
        <div className="p-8 h-full flex flex-col bg-neutral-50/70">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-6 h-6 text-neutral-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                    </button>
                    <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">
                        {isEditing ? '编辑规则' : '新增自定义规则'}
                    </h1>
                </div>
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">{isEditing ? '确认修改' : '确认新增'}</button>
                </div>
            </header>
            <div className="flex-1 overflow-y-auto pr-4 -mr-4 -mx-8 px-8">
                <div className="max-w-5xl mx-auto space-y-8 py-8">
                    {/* Basic Info Card */}
                    <div className="bg-white border border-neutral-200/80 rounded-xl shadow-sm">
                        <div className="px-6 py-4 border-b border-neutral-200/80 bg-neutral-50/30"><h2 className="text-base font-bold text-neutral-900">基本信息</h2></div>
                        <div className="p-6 space-y-5">
                           <div className="grid grid-cols-2 gap-6">
                                <div><label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">规则名称 <span className="text-red-500">*</span></label><input type="text" placeholder="例如：充电错误提示异常导入" className="w-full bg-white border border-neutral-300 rounded-lg py-2.5 px-3 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all" /></div>
                                <div>
                                    <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">所属分类 <span className="text-red-500">*</span></label>
                                    <select className="w-full bg-white border border-neutral-300 rounded-lg py-2.5 px-3 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all">
                                        {uniqueCategories.map(c => <option key={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div><label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">规则说明</label><textarea rows={2} className="w-full bg-white border border-neutral-300 rounded-lg py-2.5 px-3 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all" placeholder="清晰地描述此规则的触发条件和目的..."></textarea></div>
                        </div>
                    </div>
                    
                    {/* Unified Configuration Card */}
                    <div className="bg-white border border-neutral-200/80 rounded-xl shadow-sm overflow-hidden flex flex-col">
                         {/* Scope Section ("Island") */}
                         <div className="p-2">
                             <div className="bg-neutral-50 rounded-lg p-6 border border-neutral-100/50 relative">
                                {/* Segmented Control - Centered & Floating */}
                                <div className="flex justify-center mb-8">
                                    <div className="bg-white p-1 rounded-xl border border-neutral-200 shadow-sm inline-flex">
                                        {(['page', 'service'] as ScopeType[]).map(s => (
                                            <button 
                                                key={s} 
                                                onClick={() => setScope(s)} 
                                                className={`px-5 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 focus:outline-none ${
                                                    scope === s 
                                                    ? 'bg-neutral-900 text-white shadow-md' 
                                                    : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
                                                }`}
                                            >
                                                {s === 'page' && '页面访问'}
                                                {s === 'service' && '服务使用'}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Scope Details List */}
                                <div className="max-w-3xl mx-auto space-y-3">
                                    {scope === 'page' && (
                                        <div className="animate-fade-in-down space-y-3">
                                            {pageUrls.map(url => (
                                                <div key={url.id} className="flex items-center group bg-white border border-neutral-200 rounded-lg p-1 pr-2 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
                                                    <div className="p-2 text-neutral-400 bg-neutral-50 rounded-md mr-2">
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M8 1a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-1.5 0V1.75A.75.75 0 0 1 8 1ZM4.475 2.822a.75.75 0 0 1 .53.931l-3 9.5a.75.75 0 0 1-1.432-.453l3-9.5a.75.75 0 0 1 .902-.478ZM12.03 2.322a.75.75 0 0 1 .902.478l3 9.5a.75.75 0 0 1-1.432.453l-3-9.5a.75.75 0 0 1 .53-.93Z" clipRule="evenodd" /></svg>
                                                    </div>
                                                    <input 
                                                        type="text" 
                                                        value={url.value} 
                                                        onChange={e => updatePageUrl(url.id, e.target.value)} 
                                                        placeholder="输入页面 URL 或 SPM 埋点" 
                                                        className="flex-1 bg-transparent border-none text-sm text-neutral-800 placeholder-neutral-400 focus:ring-0" 
                                                    />
                                                    <button onClick={() => removePageUrl(url.id)} className="p-1.5 text-neutral-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors">
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M3.75 7.25a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5Z" /></svg>
                                                    </button>
                                                </div>
                                            ))}
                                            {pageUrls.length === 0 && <div className="text-center py-4 text-sm text-neutral-400 bg-white/50 border border-dashed border-neutral-200 rounded-lg">暂未指定页面，将匹配所有页面访问</div>}
                                            
                                            <button onClick={addPageUrl} className="w-full py-2.5 border-2 border-dashed border-neutral-200 rounded-lg text-sm font-medium text-neutral-500 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all flex items-center justify-center space-x-1">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg>
                                                <span>添加页面范围</span>
                                            </button>
                                        </div>
                                    )}

                                    {scope === 'service' && (
                                        <div className="animate-fade-in-down space-y-3">
                                            {serviceFunnels.map(funnel => (
                                                <div key={funnel.id} className="flex items-center space-x-3 p-3 bg-white border border-neutral-200 rounded-lg shadow-sm">
                                                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${funnel.type === 'existing' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                                        {funnel.type === 'existing' ? 
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M2 3.75A.75.75 0 0 1 2.75 3h10.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 3.75ZM2 8a.75.75 0 0 1 .75-.75h10.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 8Zm.75 3.5a.75.75 0 0 0 0 1.5h10.5a.75.75 0 0 0 0-1.5H2.75Z" clipRule="evenodd" /></svg> : 
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M8 1a.75.75 0 0 1 .75.75v6.5a.75.75 0 0 1-1.5 0v-6.5A.75.75 0 0 1 8 1ZM4.475 2.822a.75.75 0 0 1 .53.931l-3 9.5a.75.75 0 0 1-1.432-.453l3-9.5a.75.75 0 0 1 .902-.478ZM12.03 2.322a.75.75 0 0 1 .902.478l3 9.5a.75.75 0 0 1-1.432.453l-3-9.5a.75.75 0 0 1 .53-.93Z" clipRule="evenodd" /></svg>
                                                        }
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-medium text-neutral-800">{funnel.value}</p>
                                                        <p className="text-xs text-neutral-500">{funnel.type === 'existing' ? '现有服务' : '自定义动线'}</p>
                                                    </div>
                                                    <button onClick={() => removeServiceFunnel(funnel.id)} className="p-1.5 text-neutral-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors">
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M3.75 7.25a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5Z" /></svg>
                                                    </button>
                                                </div>
                                            ))}
                                            
                                            {isAddingFunnel ? (
                                                <div className="p-4 bg-white border border-neutral-200 rounded-lg shadow-sm animate-fade-in-down">
                                                    <div className="flex items-center space-x-1 bg-neutral-100 p-1 rounded-lg w-max mb-3">
                                                        <button onClick={() => setNewFunnelType('existing')} className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${newFunnelType === 'existing' ? 'bg-white shadow text-indigo-700' : 'text-neutral-600 hover:bg-neutral-200/50'}`}>选择服务</button>
                                                        <button onClick={() => setNewFunnelType('manual')} className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${newFunnelType === 'manual' ? 'bg-white shadow text-indigo-700' : 'text-neutral-600 hover:bg-neutral-200/50'}`}>自定义动线</button>
                                                    </div>
                                                    {newFunnelType === 'existing' ? (
                                                        <select value={newFunnelExistingId} onChange={e => setNewFunnelExistingId(e.target.value)} className="w-full bg-neutral-50 border border-neutral-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500">
                                                            <option value="" disabled>请选择一个服务</option>
                                                            {existingServices.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                                        </select>
                                                    ) : (
                                                        <div className="flex items-center space-x-2">
                                                            <input value={newFunnelStart} onChange={e => setNewFunnelStart(e.target.value)} type="text" placeholder="起点事件" className="flex-1 bg-neutral-50 border border-neutral-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500" />
                                                            <span className="text-neutral-400 font-bold">→</span>
                                                            <input value={newFunnelEnd} onChange={e => setNewFunnelEnd(e.target.value)} type="text" placeholder="终点事件" className="flex-1 bg-neutral-50 border border-neutral-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500" />
                                                        </div>
                                                    )}
                                                    <div className="flex justify-end space-x-2 mt-3">
                                                        <button onClick={cancelAddFunnel} className="px-3 py-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-800 transition-colors">取消</button>
                                                        <button onClick={confirmAddFunnel} className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-sm transition-colors">确认添加</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <button onClick={() => setIsAddingFunnel(true)} className="w-full py-2.5 border-2 border-dashed border-neutral-200 rounded-lg text-sm font-medium text-neutral-500 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all flex items-center justify-center space-x-1">
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg>
                                                    <span>添加服务动线</span>
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                             </div>
                         </div>

                         {/* Visual Connector */}
                         <div className="flex justify-center -my-3 relative z-10">
                            <span className="bg-white border border-neutral-200 text-neutral-400 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm flex items-center space-x-1">
                                <span>MATCHING</span>
                            </span>
                         </div>

                         {/* Conditions Section */}
                         <div className="p-6 pt-8 bg-white flex-1">
                            <ConditionGroupNode group={conditionTree} onChange={handleTreeChange} onSelectFeature={openFeatureSelector} isRoot />
                         </div>
                    </div>
                </div>
            </div>
        </div>
        {isFeatureModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in-down" style={{animationDuration: '0.2s'}}>
                <div className="relative bg-white w-full max-w-2xl rounded-lg shadow-xl flex flex-col max-h-[80vh]">
                    <header className="p-4 border-b border-neutral-200/80 flex justify-between items-center"><h3 className="text-lg font-semibold text-neutral-800">选择特征</h3><button onClick={() => setFeatureModalOpen(false)} className="p-1.5 rounded-md hover:bg-neutral-200/60"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-neutral-500"><path d="M2.22 2.22a.75.75 0 0 1 1.06 0L8 6.94l4.72-4.72a.75.75 0 1 1 1.06 1.06L9.06 8l4.72 4.72a.75.75 0 1 1-1.06 1.06L8 9.06l-4.72 4.72a.75.75 0 0 1-1.06-1.06L6.94 8 2.22 3.28a.75.75 0 0 1 0-1.06Z" /></svg></button></header>
                    <div className="p-4"><input type="text" placeholder="搜索特征..." className="w-full bg-neutral-100 border-transparent rounded-md py-2 px-3 text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={featureSearchTerm} onChange={e => setFeatureSearchTerm(e.target.value)} /></div>
                    <div className="flex-1 overflow-y-auto px-4 pb-4">
                        {groupedModalFeatures.map(group => (
                            <div key={group.type}>
                                <h4 className="text-sm font-semibold text-neutral-500 px-3 py-2 sticky top-0 bg-white/80 backdrop-blur-sm">{group.type}</h4>
                                <div className="space-y-1">
                                    {group.features.map(f => (
                                        <div key={f.id} onClick={() => handleSelectFeature(f.id)} className="p-3 rounded-lg hover:bg-neutral-100/70 transition-colors cursor-pointer border border-transparent hover:border-neutral-200">
                                            <p className="font-medium text-neutral-800">{f.name}</p>
                                            <p className="text-sm text-neutral-500">{f.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}
        </>
    );
};

// --- Recursive Sub-components for Condition Tree UI ---

interface ConditionGroupProps {
    group: RuleGroup;
    onChange: (newGroup: RuleGroup) => void;
    onSelectFeature: (updater: (featureId: string) => void) => void;
    isRoot?: boolean;
}

const ConditionGroupNode: React.FC<ConditionGroupProps> = ({ group, onChange, onSelectFeature, isRoot = false }) => {
    const handleChildChange = (index: number, newChild: RuleGroup | RuleCondition) => onChange({ ...group, children: group.children.map((c, i) => i === index ? newChild : c) });
    const addCondition = () => onChange({ ...group, children: [...group.children, createCondition()] });
    const addGroup = () => onChange({ ...group, children: [...group.children, createGroup()] });
    const removeNode = (nodeId: number) => onChange({ ...group, children: group.children.filter(c => c.id !== nodeId) });
    const toggleOperator = () => onChange({ ...group, operator: group.operator === 'AND' ? 'OR' : 'AND' });

    return (
      <div className={`relative ${!isRoot ? 'pl-8 pt-4 pb-2 bg-neutral-50/50 border border-neutral-200/80 rounded-lg' : ''}`}>
            {!isRoot && <div className="absolute left-3 top-0 bottom-0 w-px bg-neutral-300/50"></div>}
            <div className="space-y-3">
                {group.children.map((item, i) => (
                    <React.Fragment key={item.id}>
                        {i > 0 && (
                            <div className="relative h-6 flex items-center ml-[-12px]">
                                <div className="absolute left-[-19px] top-1/2 w-4 h-px bg-neutral-300/50"></div>
                                <div className="relative z-10 bg-white p-0.5 border border-neutral-100 rounded-full shadow-sm">
                                    <div className={`inline-flex items-center text-xs font-semibold rounded-full p-0.5 ${group.operator === 'AND' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-700'}`}>
                                        <button onClick={toggleOperator} className={`px-2 py-0.5 rounded-full transition-all ${group.operator === 'AND' ? 'bg-white shadow ring-1 ring-black/5' : 'hover:bg-black/5'}`}>且</button>
                                        <button onClick={toggleOperator} className={`px-2 py-0.5 rounded-full transition-all ${group.operator === 'OR' ? 'bg-white shadow ring-1 ring-black/5' : 'hover:bg-black/5'}`}>或</button>
                                    </div>
                                </div>
                            </div>
                        )}
                        {item.type === 'group' ? (
                            <ConditionGroupNode group={item} onChange={(newChild) => handleChildChange(i, newChild)} onSelectFeature={onSelectFeature} />
                        ) : (
                            <ConditionNode condition={item} onChange={(newChild) => handleChildChange(i, newChild)} onRemove={() => removeNode(item.id)} onSelectFeature={onSelectFeature} />
                        )}
                    </React.Fragment>
                ))}
                 <div className={`pt-2 flex items-center space-x-3 ${!isRoot ? 'pl-2' : ''}`}>
                    <button onClick={addCondition} className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1 group"><span className="p-0.5 rounded bg-indigo-100 group-hover:bg-indigo-200 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg></span><span>添加条件</span></button>
                    <button onClick={addGroup} className="text-xs font-medium text-neutral-500 hover:text-neutral-700 flex items-center space-x-1 group"><span className="p-0.5 rounded bg-neutral-200 group-hover:bg-neutral-300 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path fillRule="evenodd" d="M2 4.75A2.75 2.75 0 0 1 4.75 2h6.5A2.75 2.75 0 0 1 14 4.75v6.5A2.75 2.75 0 0 1 11.25 14h-6.5A2.75 2.75 0 0 1 2 11.25v-6.5ZM4.75 3.5a1.25 1.25 0 0 0-1.25 1.25v6.5a1.25 1.25 0 0 0 1.25 1.25h6.5a1.25 1.25 0 0 0 1.25-1.25v-6.5a1.25 1.25 0 0 0-1.25-1.25h-6.5Z" clipRule="evenodd" /></svg></span><span>添加嵌套分组</span></button>
                </div>
            </div>
      </div>
    );
};


interface ConditionProps {
    condition: RuleCondition;
    onChange: (newCondition: RuleCondition) => void;
    onRemove: () => void;
    onSelectFeature: (updater: (featureId: string) => void) => void;
}

const ConditionNode: React.FC<ConditionProps> = ({ condition, onChange, onRemove, onSelectFeature }) => {
    const feature = useMemo(() => features.find(f => f.id === condition.featureId), [condition.featureId]);
    const isBehavioral = feature && ['行为特征', '行为序列', '特征组合'].includes(feature.type);
    
    const handleFeatureSelect = () => {
        onSelectFeature((featureId: string) => {
            const selectedFeature = features.find(f => f.id === featureId);
            const isBehavioral = selectedFeature && ['行为特征', '行为序列', '特征组合'].includes(selectedFeature.type);
            onChange({ ...condition, featureId: featureId, occurrence: isBehavioral ? '发生' : undefined, parameterValues: [] });
        });
    };

    const handleParamChange = (p: FeatureParameter, value: any, operator?: NumericOperator) => {
        const newParamValues = [...(condition.parameterValues || [])];
        const existingParamIndex = newParamValues.findIndex(pv => pv.name === p.name);
        
        let newParamValue: ConditionParameterValue;
        if(existingParamIndex > -1) {
            const oldParam = newParamValues[existingParamIndex];
            newParamValue = {
                name: p.name,
                value: value !== undefined ? value : oldParam.value,
                operator: operator !== undefined ? operator : oldParam.operator,
            };
        } else {
             newParamValue = { name: p.name, value, operator: operator || (p.type === 'number' ? '=' : undefined) };
        }
       
        if (existingParamIndex > -1) newParamValues[existingParamIndex] = newParamValue;
        else newParamValues.push(newParamValue);

        onChange({ ...condition, parameterValues: newParamValues });
    };

    return (
        <div className="flex items-start space-x-2 group">
            <div className="flex-1 bg-white p-3 rounded-lg border border-neutral-200 shadow-sm hover:border-indigo-300 transition-colors space-y-3">
                <div className="flex items-center space-x-2">
                    {isBehavioral && (
                        <select value={condition.occurrence || '发生'} onChange={e => onChange({ ...condition, occurrence: e.target.value as FeatureOccurrence })} className="text-sm bg-neutral-50 border-transparent rounded-md py-1.5 px-2 focus:ring-2 focus:ring-indigo-500 font-medium text-neutral-700 hover:bg-neutral-100 cursor-pointer">
                            <option>发生</option><option>未发生</option>
                        </select>
                    )}
                    <button onClick={handleFeatureSelect} className={`flex-1 text-left text-sm p-1.5 rounded-md transition-colors flex items-center justify-between ${feature ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'bg-neutral-50 text-neutral-400 hover:bg-neutral-100 border border-dashed border-neutral-300'}`}>
                        <span>{feature ? feature.name : '选择一个特征...'}</span>
                        {!feature && <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 opacity-50"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg>}
                    </button>
                </div>
                {feature?.parameters && feature.parameters.length > 0 && (
                    <div className="pl-2 space-y-2 pt-2 border-t border-neutral-100">
                        {feature.parameters.map(p => {
                           const paramValue = condition.parameterValues?.find(pv => pv.name === p.name);
                           return (
                               <div key={p.name} className="flex items-center space-x-2 text-sm">
                                   <label className="text-neutral-500 w-20 truncate text-right font-medium">{p.name}</label>
                                   <div className="flex-1 flex items-center space-x-2">
                                       {p.type === 'number' && (
                                         <select value={paramValue?.operator || '='} onChange={e => handleParamChange(p, paramValue?.value, e.target.value as NumericOperator)} className="bg-neutral-50 border-transparent rounded-md py-1 px-2 text-xs focus:ring-indigo-500 font-mono text-neutral-600">
                                           <option>=</option><option>!=</option><option>&gt;</option><option>&lt;</option><option>&gt;=</option><option>&lt;=</option>
                                         </select>
                                       )}
                                       {p.type === 'enum' ? (
                                         <select value={paramValue?.value || ''} onChange={e => handleParamChange(p, e.target.value)} className="flex-1 bg-white border border-neutral-200 rounded-md py-1 px-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-neutral-800">
                                           <option value="" disabled>-- 选择 --</option>
                                           {p.options?.map(o => <option key={o}>{o}</option>)}
                                         </select>
                                       ) : (
                                         <input type={p.type === 'number' ? 'number' : 'text'} value={paramValue?.value || ''} onChange={e => handleParamChange(p, e.target.value, paramValue?.operator)} className="flex-1 bg-white border border-neutral-200 rounded-md py-1 px-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-neutral-800 placeholder-neutral-300" placeholder="输入值" />
                                       )}
                                   </div>
                               </div>
                           );
                        })}
                    </div>
                )}
            </div>
            <button onClick={onRemove} className="p-2 rounded-md text-neutral-300 hover:text-red-500 hover:bg-red-50 transition-colors mt-1 opacity-0 group-hover:opacity-100"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M5 3.25V4H2.75a.75.75 0 0 0 0 1.5h.5v6.5A1.75 1.75 0 0 0 5 13.75h6a1.75 1.75 0 0 0 1.75-1.75V5.5h.5a.75.75 0 0 0 0-1.5H11v-.75A2.25 2.25 0 0 0 8.75 1h-1.5A2.25 2.25 0 0 0 5 3.25Zm2.25-.75a.75.75 0 0 0-.75.75V4h3v-.75a.75.75 0 0 0-.75-.75h-1.5Z" clipRule="evenodd" /></svg></button>
        </div>
    );
};


export default RuleEditor;
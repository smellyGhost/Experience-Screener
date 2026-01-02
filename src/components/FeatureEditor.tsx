import React, { useState, useMemo } from 'react';
import { Feature, FeatureParameter, FeatureType } from '../services/feature';
import { features } from '../services/data';

// --- Scope Configuration Types ---
type ScopeType = 'unlimited' | 'page' | 'service' | 'session';

interface PageUrl { id: number; value: string; }
let nextPageUrlId = 0;

interface ServiceFunnel {
  id: number;
  type: 'existing' | 'manual';
  value: string;
}
let nextFunnelId = 0;

const existingServices = [
  { id: 'S01', name: '用户注册流程' },
  { id: 'S02', name: '商品购买流程' },
  { id: 'S03', name: '售后服务申请' },
  { id: 'S04', name: '会员中心任务' },
];


// --- State & Type Definitions for Orchestration ---

type OrchestrationType = '时序编排' | '逻辑组合';
type FeatureOccurrence = '发生' | '未发生';

// For Behavior Sequence
interface SequenceStep {
    id: number;
    occurrence: FeatureOccurrence;
    featureId: string | null;
    parameterValues: { name: string; value: any }[];
}
interface SequenceGroup {
    id: number;
    timeValue: number;
    timeUnit: '秒' | '分钟' | '小时';
    logic: '依次发生' | '同时发生';
    steps: SequenceStep[];
}

// For Feature Combination (reusing Rule Editor's structure)
type LogicalOperator = 'AND' | 'OR';
type NumericOperator = '=' | '!=' | '>' | '<' | '>=' | '<=';
interface ConditionParameterValue {
    name: string;
    operator?: NumericOperator;
    value: any;
}
interface CombinationCondition {
    id: number;
    type: 'feature';
    featureId: string | null;
    occurrence?: FeatureOccurrence;
    parameterValues?: ConditionParameterValue[];
}
interface CombinationGroup {
    id: number;
    type: 'group';
    operator: LogicalOperator;
    children: (CombinationCondition | CombinationGroup)[];
}

// Universal Configurable Parameter
interface ConfigurableParameter {
    id: string; // Composite key: `${node.id}-${param.name}`
    nodeId: number;
    paramName: string;
    alias: string;
    dataType: 'string' | 'number' | 'enum';
    options?: string[];
    defaultValue: string;
}

let nextNodeId = 1;
const createSequenceStep = (): SequenceStep => ({ id: nextNodeId++, occurrence: '发生', featureId: null, parameterValues: [] });
const createSequenceGroup = (): SequenceGroup => ({ id: nextNodeId++, timeValue: 1, timeUnit: '秒', logic: '依次发生', steps: [createSequenceStep()] });
const createCombinationCondition = (): CombinationCondition => ({ id: nextNodeId++, type: 'feature', featureId: null });
const createCombinationGroup = (): CombinationGroup => ({ id: nextNodeId++, type: 'group', operator: 'AND', children: [] });


interface FeatureEditorProps {
    feature?: Feature | null;
    onClose: () => void;
}

const FeatureEditor: React.FC<FeatureEditorProps> = ({ feature, onClose }) => {
    const isEditing = !!feature;
    const [orchestrationType, setOrchestrationType] = useState<OrchestrationType>(
        feature?.type === '行为序列' ? '时序编排' :
        feature?.type === '特征组合' ? '逻辑组合' : '时序编排'
    );
    
    // State for different orchestration types
    const [sequenceGroups, setSequenceGroups] = useState<SequenceGroup[]>([createSequenceGroup()]);
    const [combinationTree, setCombinationTree] = useState<CombinationGroup>(createCombinationGroup());

    // Common state
    const [isFeatureModalOpen, setFeatureModalOpen] = useState(false);
    const [featureSearchTerm, setFeatureSearchTerm] = useState('');
    const [activeNodeUpdater, setActiveNodeUpdater] = useState<((featureId: string) => void) | null>(null);
    const [configurableParams, setConfigurableParams] = useState<ConfigurableParameter[]>([]);
    const [hoveredParamId, setHoveredParamId] = useState<string | null>(null);

     // Scope State
    const [scope, setScope] = useState<ScopeType>(feature?.scopeConfig.type ?? 'service');
    const [pageUrls, setPageUrls] = useState<PageUrl[]>(() => {
        nextPageUrlId = 0;
        return feature?.scopeConfig.pages?.map(p => ({ id: nextPageUrlId++, value: p.value })) ?? [];
    });
    const [serviceFunnels, setServiceFunnels] = useState<ServiceFunnel[]>(() => {
        nextFunnelId = 0;
        return feature?.scopeConfig.services?.map(s => ({ id: nextFunnelId++, ...s })) ?? [];
    });
    
    // State for adding a new service funnel
    const [isAddingFunnel, setIsAddingFunnel] = useState(false);
    const [newFunnelType, setNewFunnelType] = useState<'existing' | 'manual'>('existing');
    const [newFunnelExistingId, setNewFunnelExistingId] = useState('');
    const [newFunnelStart, setNewFunnelStart] = useState('');
    const [newFunnelEnd, setNewFunnelEnd] = useState('');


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

    // --- Scope Handlers ---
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


    // --- Handlers for Sequence State ---
    const addSequenceGroup = () => setSequenceGroups(prev => [...prev, createSequenceGroup()]);
    const removeSequenceGroup = (groupId: number) => setSequenceGroups(prev => prev.filter(g => g.id !== groupId));
    const addStepToGroup = (groupId: number) => setSequenceGroups(prev => prev.map(g => g.id === groupId ? { ...g, steps: [...g.steps, createSequenceStep()] } : g));
    const removeStep = (groupId: number, stepId: number) => {
        setSequenceGroups(prev => prev.map(g => g.id === groupId ? { ...g, steps: g.steps.filter(s => s.id !== stepId) } : g));
        setConfigurableParams(prev => prev.filter(p => p.nodeId !== stepId));
    };
    const updateGroup = (groupId: number, field: keyof SequenceGroup, value: any) => setSequenceGroups(prev => prev.map(g => g.id === groupId ? { ...g, [field]: value } : g));
    const updateStep = (groupId: number, stepId: number, field: keyof SequenceStep, value: any) => setSequenceGroups(prev => prev.map(g => g.id === groupId ? { ...g, steps: g.steps.map(s => s.id === stepId ? { ...s, [field]: value } : s) } : g));
    const updateStepParameter = (groupId: number, stepId: number, paramName: string, paramValue: any) => {
        setSequenceGroups(prev => prev.map(g => {
            if (g.id !== groupId) return g;
            return { ...g, steps: g.steps.map(s => {
                if (s.id !== stepId) return s;
                const newParams = [...s.parameterValues];
                const paramIndex = newParams.findIndex(p => p.name === paramName);
                if (paramIndex > -1) newParams[paramIndex].value = paramValue;
                else newParams.push({ name: paramName, value: paramValue });
                return { ...s, parameterValues: newParams };
            })};
        }));
    };

    // --- Common Modal & Parameter Logic ---
    const openFeatureSelector = (updater: (featureId: string) => void) => {
        setFeatureSearchTerm('');
        setActiveNodeUpdater(() => updater);
        setFeatureModalOpen(true);
    };
    const handleSelectFeature = (featureId: string) => {
        if (activeNodeUpdater) activeNodeUpdater(featureId);
        setFeatureModalOpen(false);
        setActiveNodeUpdater(null);
    };
    const handleUnbindParam = (paramId: string) => setConfigurableParams(prev => prev.filter(p => p.id !== paramId));
    
    const handleExportParam = (param: Omit<ConfigurableParameter, 'alias' | 'defaultValue'> & { featureName: string }) => {
        setConfigurableParams(prev => [...prev, { ...param, alias: param.paramName, defaultValue: '' }]);
    };
    
    const updateConfigurableParam = (paramId: string, field: 'alias' | 'defaultValue', value: string) => {
        setConfigurableParams(prev => prev.map(p => p.id === paramId ? { ...p, [field]: value } : p));
    };

    const hasOrchestrationData = useMemo(() => {
        if (orchestrationType === '时序编排') {
            const [group] = sequenceGroups;
            if (sequenceGroups.length > 1 || group?.steps.length > 1 || group?.steps[0]?.featureId) {
                return true;
            }
        } else { // '逻辑组合'
            if (combinationTree.children.length > 0) {
                return true;
            }
        }
        return false;
    }, [orchestrationType, sequenceGroups, combinationTree]);

    const handleTypeChange = (newType: OrchestrationType) => {
        if (newType === orchestrationType) return;
        
        if (hasOrchestrationData) {
            if (window.confirm('切换编排方式会清空当前的草稿，确定继续吗？')) {
                setOrchestrationType(newType);
                setSequenceGroups([createSequenceGroup()]);
                setCombinationTree(createCombinationGroup());
                setConfigurableParams([]);
            }
        } else {
            setOrchestrationType(newType);
        }
    };

    return (
      <>
        <div className="p-8 h-full flex flex-col bg-neutral-50/70">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-6 h-6 text-neutral-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                    </button>
                    <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">{isEditing ? '编辑虚拟特征' : '新增虚拟特征'}</h1>
                </div>
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm">保存</button>
                    <button className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">新增并启用</button>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-6">
                 <div className="bg-white border border-neutral-200/80 rounded-lg p-6">
                    <h2 className="text-lg font-semibold text-neutral-900 mb-4">基本信息</h2>
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-neutral-600 mb-1">特征名称 <span className="text-red-500">*</span></label>
                                <input type="text" defaultValue={feature?.name || ''} className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="例如：高优弹窗" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-600 mb-1">虚拟特征编排方式 <span className="text-red-500">*</span></label>
                                <select value={orchestrationType} onChange={(e) => handleTypeChange(e.target.value as OrchestrationType)} disabled={isEditing} className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-neutral-100 disabled:cursor-not-allowed">
                                    <option>时序编排</option>
                                    <option>逻辑组合</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-neutral-600 mb-1">特征描述</label>
                            <textarea rows={2} defaultValue={feature?.description || ''} className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="清晰地描述这个特征是用来做什么的..."></textarea>
                        </div>
                    </div>
                </div>
                
                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-8 space-y-6">
                         <div className="bg-white border border-neutral-200/80 rounded-lg">
                            <div className="px-6 py-4 border-b border-neutral-200/80">
                                <h2 className="text-lg font-semibold text-neutral-900">虚拟特征编排</h2>
                            </div>
                            <div className="p-6 space-y-6">
                               <div className="space-y-3">
                                    <label className="block text-sm font-medium text-neutral-600">适用场景 <span className="text-red-500">*</span></label>
                                    <div className="p-3 bg-yellow-50 border-l-4 border-yellow-400 text-sm text-yellow-800" role="alert">
                                        <p><span className="font-bold">提示：</span>为特征选择一个适用场景，可以帮助平台更准确地在指定页面或动线内进行计算。</p>
                                    </div>
                                    <div className="rounded-lg border border-neutral-200/80 overflow-hidden">
                                        <div className="grid grid-cols-4 bg-neutral-100/60 p-1 gap-1">
                                            {(['unlimited', 'page', 'service', 'session'] as ScopeType[]).map(s => (
                                                <button 
                                                    key={s} 
                                                    onClick={() => setScope(s)} 
                                                    className={`text-center py-2.5 text-sm font-semibold rounded-md transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-1 z-10 ${
                                                        scope === s 
                                                        ? 'bg-white text-indigo-700 shadow-sm' 
                                                        : 'text-neutral-600 hover:bg-white/70'
                                                    }`}
                                                >
                                                    {s === 'unlimited' && '不限定'}
                                                    {s === 'page' && '页面访问'}
                                                    {s === 'service' && '服务使用'}
                                                    {s === 'session' && '会话 (Session)'}
                                                </button>
                                            ))}
                                        </div>
                                        
                                        {(scope === 'page' || scope === 'service') && (
                                            <div className="p-4 bg-white animate-fade-in-down border-t border-neutral-200/80" style={{animationDuration: '0.3s'}}>
                                                {scope === 'page' && (
                                                    <div>
                                                        <h4 className="text-sm font-medium text-neutral-600 mb-3">页面范围 (选填)</h4>
                                                        <div className="space-y-3">
                                                            {pageUrls.map(url => (
                                                                <div key={url.id} className="flex items-center space-x-2">
                                                                    <input type="text" value={url.value} onChange={e => updatePageUrl(url.id, e.target.value)} placeholder="输入页面URL" className="flex-1 bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                                                                    <button onClick={() => removePageUrl(url.id)} className="p-2 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-100 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M5 3.25V4H2.75a.75.75 0 0 0 0 1.5h.5v6.5A1.75 1.75 0 0 0 5 13.75h6a1.75 1.75 0 0 0 1.75-1.75V5.5h.5a.75.75 0 0 0 0-1.5H11v-.75A2.25 2.25 0 0 0 8.75 1h-1.5A2.25 2.25 0 0 0 5 3.25Zm2.25-.75a.75.75 0 0 0-.75.75V4h3v-.75a.75.75 0 0 0-.75-.75h-1.5Z" clipRule="evenodd" /></svg></button>
                                                                </div>
                                                            ))}
                                                            <button onClick={addPageUrl} className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg><span>添加页面</span></button>
                                                        </div>
                                                    </div>
                                                )}
                                                {scope === 'service' && (
                                                    <div>
                                                        <h4 className="text-sm font-medium text-neutral-600 mb-3">服务动线 (选填)</h4>
                                                        <div className="space-y-3">
                                                            {serviceFunnels.map(funnel => (
                                                            <div key={funnel.id} className="flex items-center space-x-3 p-2 bg-neutral-50/70 border rounded-lg text-sm">
                                                                <div className={`text-xs font-semibold px-2 py-0.5 rounded ${funnel.type === 'existing' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>{funnel.type === 'existing' ? '服务' : '动线'}</div>
                                                                <p className="flex-1 font-mono text-neutral-700">{funnel.value}</p>
                                                                <button onClick={() => removeServiceFunnel(funnel.id)} className="p-1 rounded-full text-neutral-400 hover:text-red-600 hover:bg-red-100 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M5 3.25V4H2.75a.75.75 0 0 0 0 1.5h.5v6.5A1.75 1.75 0 0 0 5 13.75h6a1.75 1.75 0 0 0 1.75-1.75V5.5h.5a.75.75 0 0 0 0-1.5H11v-.75A2.25 2.25 0 0 0 8.75 1h-1.5A2.25 2.25 0 0 0 5 3.25Zm2.25-.75a.75.75 0 0 0-.75.75V4h3v-.75a.75.75 0 0 0-.75-.75h-1.5Z" clipRule="evenodd" /></svg></button>
                                                            </div>
                                                            ))}
                                                            {!isAddingFunnel ? (
                                                            <button onClick={() => setIsAddingFunnel(true)} className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg><span>添加服务动线</span></button>
                                                            ) : (
                                                                <div className="p-3 bg-neutral-50/70 border border-neutral-200/80 rounded-lg space-y-3">
                                                                    <div className="flex items-center space-x-1 bg-neutral-200/70 p-1 rounded-full">
                                                                        <button onClick={() => setNewFunnelType('existing')} className={`w-full text-center px-3 py-1 text-xs font-semibold rounded-full ${newFunnelType === 'existing' ? 'bg-white shadow' : ''}`}>从已有服务选择</button>
                                                                        <button onClick={() => setNewFunnelType('manual')} className={`w-full text-center px-3 py-1 text-xs font-semibold rounded-full ${newFunnelType === 'manual' ? 'bg-white shadow' : ''}`}>手动设置动线</button>
                                                                    </div>
                                                                    {newFunnelType === 'existing' ? (
                                                                        <select value={newFunnelExistingId} onChange={e => setNewFunnelExistingId(e.target.value)} className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500">
                                                                            <option value="" disabled>选择一个服务</option>
                                                                            {existingServices.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                                                        </select>
                                                                    ) : (
                                                                        <div className="space-y-2">
                                                                            <input value={newFunnelStart} onChange={e => setNewFunnelStart(e.target.value)} type="text" placeholder="输入起点事件/埋点" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                                                                            <input value={newFunnelEnd} onChange={e => setNewFunnelEnd(e.target.value)} type="text" placeholder="输入终点事件/埋点" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                                                                        </div>
                                                                    )}
                                                                    <div className="flex justify-end space-x-2 pt-1">
                                                                        <button onClick={cancelAddFunnel} className="px-3 py-1 text-xs font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-md hover:bg-neutral-100/70">取消</button>
                                                                        <button onClick={confirmAddFunnel} className="px-3 py-1 text-xs font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700/90">添加</button>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    {orchestrationType === '时序编排' ? (
                                        <div className="space-y-4">
                                            {sequenceGroups.map((group, groupIndex) => (
                                                <div key={group.id} className="bg-neutral-50/70 border border-neutral-200/80 rounded-lg p-4">
                                                    <div className="flex items-center space-x-2 mb-3">
                                                        <div className="w-8 h-8 flex-shrink-0 bg-indigo-600 text-white rounded-md flex items-center justify-center text-sm font-bold">{String.fromCharCode(65 + groupIndex)}</div>
                                                        <input type="number" value={group.timeValue} onChange={e => updateGroup(group.id, 'timeValue', e.target.valueAsNumber)} className="w-20 bg-white border-neutral-300/80 rounded-md py-1 px-2 text-sm focus:ring-indigo-500 focus:border-indigo-500" />
                                                        <select value={group.timeUnit} onChange={e => updateGroup(group.id, 'timeUnit', e.target.value)} className="bg-white border-neutral-300/80 rounded-md py-1 px-2 text-sm focus:ring-indigo-500 focus:border-indigo-500">
                                                            <option>秒</option><option>分钟</option><option>小时</option>
                                                        </select>
                                                        <span className="font-medium text-neutral-700">内</span>
                                                        <select value={group.logic} onChange={e => updateGroup(group.id, 'logic', e.target.value)} className="bg-white border-neutral-300/80 rounded-md py-1 px-2 text-sm focus:ring-indigo-500 focus:border-indigo-500">
                                                            <option>依次发生</option><option>同时发生</option>
                                                        </select>
                                                        <button onClick={() => removeSequenceGroup(group.id)} className="ml-auto p-1.5 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-100/60 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M5 3.25V4H2.75a.75.75 0 0 0 0 1.5h.5v6.5A1.75 1.75 0 0 0 5 13.75h6a1.75 1.75 0 0 0 1.75-1.75V5.5h.5a.75.75 0 0 0 0-1.5H11v-.75A2.25 2.25 0 0 0 8.75 1h-1.5A2.25 2.25 0 0 0 5 3.25Zm2.25-.75a.75.75 0 0 0-.75.75V4h3v-.75a.75.75 0 0 0-.75-.75h-1.5Z" clipRule="evenodd" /></svg></button>
                                                    </div>
                                                    <div className="space-y-2 pl-10">
                                                        {group.steps.map((step, stepIndex) => {
                                                            const selectedFeature = features.find(f => f.id === step.featureId);
                                                            return (
                                                            <div key={step.id} className="bg-white p-2 rounded-lg border border-neutral-200/80 space-y-2">
                                                                <div className="flex items-center space-x-2">
                                                                    <div className="w-7 h-7 flex-shrink-0 bg-neutral-200 text-neutral-600 rounded-md flex items-center justify-center text-xs font-semibold">{String.fromCharCode(65 + groupIndex)}{stepIndex + 1}</div>
                                                                    <select value={step.occurrence} onChange={e => updateStep(group.id, step.id, 'occurrence', e.target.value)} className="w-24 text-sm bg-neutral-100 border-neutral-200/80 rounded-md py-1 px-2 focus:ring-indigo-500 focus:border-indigo-500">
                                                                        <option>发生</option><option>未发生</option>
                                                                    </select>
                                                                    <button onClick={() => openFeatureSelector(featureId => updateStep(group.id, step.id, 'featureId', featureId))} className="w-full text-left text-sm p-2 rounded-md bg-neutral-100 hover:bg-neutral-200/60 text-neutral-700">{selectedFeature?.name || '请选择'}</button>
                                                                    <button onClick={() => removeStep(group.id, step.id)} className="p-1.5 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-100/60 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M5 3.25V4H2.75a.75.75 0 0 0 0 1.5h.5v6.5A1.75 1.75 0 0 0 5 13.75h6a1.75 1.75 0 0 0 1.75-1.75V5.5h.5a.75.75 0 0 0 0-1.5H11v-.75A2.25 2.25 0 0 0 8.75 1h-1.5A2.25 2.25 0 0 0 5 3.25Zm2.25-.75a.75.75 0 0 0-.75.75V4h3v-.75a.75.75 0 0 0-.75-.75h-1.5Z" clipRule="evenodd" /></svg></button>
                                                                </div>
                                                                {selectedFeature?.parameters && selectedFeature.parameters.length > 0 && (
                                                                <div className="pl-9 space-y-2 pt-2 border-t border-neutral-200/60">
                                                                    {selectedFeature.parameters.map(p => {
                                                                        const paramId = `${step.id}-${p.name}`;
                                                                        const boundParam = configurableParams.find(cp => cp.id === paramId);
                                                                        const paramValue = step.parameterValues.find(pv => pv.name === p.name);
                                                                        return (
                                                                            <div key={p.name} className={`flex items-center space-x-2 text-sm transition-all duration-200 ${boundParam ? 'bg-indigo-50 p-1.5' : 'p-1.5'} ${hoveredParamId === paramId ? 'ring-2 ring-indigo-400 rounded-lg' : ''}`}>
                                                                                <label className="w-28 text-neutral-600 truncate">{p.name}</label>
                                                                                <span className="text-neutral-400">=</span>
                                                                                {boundParam ? (
                                                                                    <div className="flex-1 text-sm text-indigo-700 font-medium flex justify-between items-center">
                                                                                        <span>{boundParam.alias}</span>
                                                                                        <button onClick={() => handleUnbindParam(boundParam.id)} className="p-1 rounded-full text-indigo-400 hover:bg-indigo-200/60 hover:text-indigo-600 transition-colors" title="解绑属性">
                                                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M11.78 4.22a.75.75 0 0 1 0 1.06L5.28 11.78a.75.75 0 0 1-1.06-1.06L10.72 4.22a.75.75 0 0 1 1.06 0Z" /><path d="M6.75 8.5a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z" /><path fillRule="evenodd" d="M4 8a3.5 3.5 0 0 1 3.5-3.5h.25a.75.75 0 0 1 0 1.5H7.5a2 2 0 0 0-2 2v.25a.75.75 0 0 1-1.5 0V8Zm4.5 3.5h.25a3.5 3.5 0 0 0 3.5-3.5v-.25a.75.75 0 0 1 1.5 0V8a5 5 0 0 1-5 5h-.25a.75.75 0 0 1 0-1.5Z" clipRule="evenodd" /></svg>
                                                                                        </button>
                                                                                    </div>
                                                                                ) : (
                                                                                    <>
                                                                                        <input type="text" value={paramValue?.value || ''} onChange={(e) => updateStepParameter(group.id, step.id, p.name, e.target.value)} className="flex-1 bg-white border-neutral-300/80 rounded-md py-1 px-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="输入参数值" />
                                                                                        <button onClick={() => handleExportParam({ id: paramId, nodeId: step.id, paramName: p.name, dataType: p.type, options: p.options, featureName: selectedFeature.name })} className="p-1.5 rounded-full text-neutral-400 hover:bg-indigo-100 hover:text-indigo-600 transition-colors" title="导出为特征属性">
                                                                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                                                                                        </button>
                                                                                    </>
                                                                                )}
                                                                            </div>
                                                                        )
                                                                    })}
                                                                </div>
                                                                )}
                                                            </div>
                                                            );
                                                        })}
                                                        <button onClick={() => addStepToGroup(group.id)} className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg><span>添加行为</span></button>
                                                    </div>
                                                </div>
                                            ))}
                                            <button onClick={addSequenceGroup} className="w-full text-center py-2 border-2 border-dashed border-neutral-300/80 rounded-lg text-neutral-500 hover:border-indigo-500 hover:text-indigo-500 transition-colors flex items-center justify-center space-x-2">
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg>
                                            <span className="font-semibold text-sm">添加行为序列</span>
                                            </button>
                                        </div>
                                    ) : (
                                        <div>
                                            <CombinationGroupNode group={combinationTree} onChange={setCombinationTree} onSelectFeature={openFeatureSelector} isRoot={true} configurableParams={configurableParams} onUnbind={handleUnbindParam} onExport={handleExportParam} hoveredParamId={hoveredParamId}/>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                    <aside className="col-span-4">
                        <div className="bg-white border border-neutral-200/80 rounded-lg sticky top-6">
                            <div className="p-4 border-b border-neutral-200/80"><h3 className="font-semibold text-neutral-800">虚拟特征属性列表</h3></div>
                            <div className="p-4 space-y-3 max-h-[70vh] overflow-y-auto">
                                {configurableParams.length > 0 ? configurableParams.map(param => (
                                    <div key={param.id} onMouseEnter={() => setHoveredParamId(param.id)} onMouseLeave={() => setHoveredParamId(null)} className="p-3 bg-neutral-50/70 border border-neutral-200/60 rounded-lg space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-neutral-500">属性名称</label>
                                            <input type="text" value={param.alias} onChange={(e) => updateConfigurableParam(param.id, 'alias', e.target.value)} className="w-full mt-1 bg-white border border-neutral-300/80 rounded-md py-1.5 px-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-neutral-500">默认值</label>
                                            <input type="text" value={param.defaultValue} onChange={(e) => updateConfigurableParam(param.id, 'defaultValue', e.target.value)} className="w-full mt-1 bg-white border border-neutral-300/80 rounded-md py-1.5 px-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" placeholder="选填"/>
                                        </div>
                                        <div className="text-xs text-neutral-500 pt-2 border-t border-neutral-200/60 flex justify-between items-center">
                                            <span>类型: <span className="font-mono bg-neutral-200 text-neutral-700 px-1.5 py-0.5 rounded">{param.dataType}</span></span>
                                            <button onClick={() => handleUnbindParam(param.id)} className="text-xs font-semibold text-red-600 hover:text-red-800">解绑</button>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="text-center py-8 text-neutral-400 text-sm">
                                        <p>暂无特征属性</p>
                                        <p className="mt-1">点击编排中的 "+" 图标导出</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
        
        {isFeatureModalOpen && (
             <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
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

// --- Recursive Sub-components for Combination Tree UI ---

interface CombinationGroupProps {
    group: CombinationGroup;
    onChange: (newGroup: CombinationGroup) => void;
    onSelectFeature: (updater: (featureId: string) => void) => void;
    isRoot?: boolean;
    configurableParams: ConfigurableParameter[];
    onUnbind: (paramId: string) => void;
    onExport: (param: Omit<ConfigurableParameter, 'alias'|'defaultValue'> & {featureName: string}) => void;
    hoveredParamId: string | null;
}

const CombinationGroupNode: React.FC<CombinationGroupProps> = ({ group, onChange, onSelectFeature, isRoot = false, ...rest }) => {
    const handleChildChange = (index: number, newChild: CombinationGroup | CombinationCondition) => onChange({ ...group, children: group.children.map((c, i) => i === index ? newChild : c) });
    const addFeature = () => {
        onSelectFeature((featureId) => {
            const selectedFeature = features.find(f => f.id === featureId);
            if (!selectedFeature) return;
            const isBehavioral = ['行为特征', '行为序列', '特征组合'].includes(selectedFeature.type);
            
            const newCondition: CombinationCondition = {
                ...createCombinationCondition(),
                featureId,
                occurrence: isBehavioral ? '发生' : undefined,
                parameterValues: [],
            };
            onChange({ ...group, children: [...group.children, newCondition] });
        });
    };
    const addGroup = () => onChange({ ...group, children: [...group.children, createCombinationGroup()] });
    const removeNode = (nodeId: number) => onChange({ ...group, children: group.children.filter(c => c.id !== nodeId) });
    const toggleOperator = () => onChange({ ...group, operator: group.operator === 'AND' ? 'OR' : 'AND' });

    return (
      <div className={`relative ${!isRoot ? 'pl-8 pt-4 pb-2 bg-neutral-100/70 border border-neutral-200/80 rounded-lg' : ''}`}>
            {!isRoot && <div className="absolute left-3 top-0 bottom-0 w-px bg-neutral-300"></div>}
            <div className="space-y-3">
                {group.children.map((item, i) => (
                    <React.Fragment key={item.id}>
                        {i > 0 && (
                            <div className="relative h-6 flex items-center ml-[-12px]"><div className="absolute left-[-19px] top-1/2 w-4 h-px bg-neutral-300"></div><div className="relative z-10 bg-neutral-100/70 p-0.5"><div className={`inline-flex items-center text-xs font-semibold rounded-full p-0.5 ${group.operator === 'AND' ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-800'}`}><button onClick={toggleOperator} className={`px-2 py-0.5 rounded-full ${group.operator === 'AND' ? 'bg-white shadow' : ''}`}>且</button><button onClick={toggleOperator} className={`px-2 py-0.5 rounded-full ${group.operator === 'OR' ? 'bg-white shadow' : ''}`}>或</button></div></div></div>
                        )}
                        {item.type === 'group' ? (
                            <CombinationGroupNode group={item} onChange={(newChild) => handleChildChange(i, newChild)} onSelectFeature={onSelectFeature} {...rest} />
                        ) : (
                            <CombinationConditionNode condition={item} onChange={(newChild) => handleChildChange(i, newChild)} onRemove={() => removeNode(item.id)} onSelectFeature={onSelectFeature} {...rest}/>
                        )}
                    </React.Fragment>
                ))}
                 <div className={`pt-2 flex items-center space-x-3 ${!isRoot ? 'pl-2' : ''}`}>
                    <button onClick={addFeature} className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg><span>添加特征</span></button>
                    <button onClick={addGroup} className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path fillRule="evenodd" d="M2 4.75A2.75 2.75 0 0 1 4.75 2h6.5A2.75 2.75 0 0 1 14 4.75v6.5A2.75 2.75 0 0 1 11.25 14h-6.5A2.75 2.75 0 0 1 2 11.25v-6.5ZM4.75 3.5a1.25 1.25 0 0 0-1.25 1.25v6.5a1.25 1.25 0 0 0 1.25 1.25h6.5a1.25 1.25 0 0 0 1.25-1.25v-6.5a1.25 1.25 0 0 0-1.25-1.25h-6.5Z" clipRule="evenodd" /></svg><span>添加分组</span></button>
                </div>
            </div>
      </div>
    );
};

interface ConditionProps {
    condition: CombinationCondition;
    onChange: (newCondition: CombinationCondition) => void;
    onRemove: () => void;
    onSelectFeature: (updater: (featureId: string) => void) => void;
    configurableParams: ConfigurableParameter[];
    onUnbind: (paramId: string) => void;
    onExport: (param: Omit<ConfigurableParameter, 'alias'|'defaultValue'> & {featureName: string}) => void;
    hoveredParamId: string | null;
}

const CombinationConditionNode: React.FC<ConditionProps> = ({ condition, onChange, onRemove, onSelectFeature, configurableParams, onUnbind, onExport, hoveredParamId }) => {
    const feature = useMemo(() => features.find(f => f.id === condition.featureId), [condition.featureId]);
    const isBehavioral = feature && ['行为特征', '行为序列', '特征组合'].includes(feature.type);
    
    const handleFeatureSelect = () => {
        onSelectFeature((featureId: string) => {
            const selectedFeature = features.find(f => f.id === featureId);
            const isBehavioral = selectedFeature && ['行为特征', '行为序列', '特征组合'].includes(selectedFeature.type);
            onChange({ ...condition, featureId: featureId, occurrence: isBehavioral ? '发生' : undefined, parameterValues: [] });
        });
    };

    return (
        <div className="flex items-start space-x-2">
            <div className="flex-1 bg-white p-2.5 rounded-lg border border-neutral-200/80 space-y-3">
                <div className="flex items-center space-x-2">
                    {isBehavioral && <select value={condition.occurrence || '发生'} onChange={e => onChange({ ...condition, occurrence: e.target.value as FeatureOccurrence })} className="text-sm bg-neutral-100 border-neutral-200/80 rounded-md py-1 px-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"><option>发生</option><option>未发生</option></select>}
                    <button onClick={handleFeatureSelect} className={`w-full text-left text-sm p-2 rounded-md ${feature ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200/60'}`}>{feature ? feature.name : '选择一个特征'}</button>
                </div>
                 {feature?.parameters && feature.parameters.length > 0 && (
                    <div className="pl-4 space-y-2 pt-2 border-t border-neutral-200/60">
                        {feature.parameters.map(p => {
                           const paramId = `${condition.id}-${p.name}`;
                           const boundParam = configurableParams.find(cp => cp.id === paramId);
                           return (
                               <div key={p.name} className={`flex items-center space-x-2 text-sm transition-all duration-200 ${boundParam ? 'bg-indigo-50 p-1.5' : 'p-1.5'} ${hoveredParamId === paramId ? 'ring-2 ring-indigo-400 rounded-lg' : ''}`}>
                                   <label className="w-28 text-neutral-600 truncate">{p.name}</label>
                                   <span className="text-neutral-400">=</span>
                                    {boundParam ? (
                                        <div className="flex-1 text-sm text-indigo-700 font-medium flex justify-between items-center">
                                            <span>{boundParam.alias}</span>
                                            <button onClick={() => onUnbind(boundParam.id)} className="p-1 rounded-full text-indigo-400 hover:bg-indigo-200/60 hover:text-indigo-600 transition-colors" title="解绑属性">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M11.78 4.22a.75.75 0 0 1 0 1.06L5.28 11.78a.75.75 0 0 1-1.06-1.06L10.72 4.22a.75.75 0 0 1 1.06 0Z" /><path d="M6.75 8.5a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z" /><path fillRule="evenodd" d="M4 8a3.5 3.5 0 0 1 3.5-3.5h.25a.75.75 0 0 1 0 1.5H7.5a2 2 0 0 0-2 2v.25a.75.75 0 0 1-1.5 0V8Zm4.5 3.5h.25a3.5 3.5 0 0 0 3.5-3.5v-.25a.75.75 0 0 1 1.5 0V8a5 5 0 0 1-5 5h-.25a.75.75 0 0 1 0-1.5Z" clipRule="evenodd" /></svg>
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                           <span className="flex-1 text-neutral-400 italic">输入参数值</span>
                                            <button onClick={() => onExport({ id: paramId, nodeId: condition.id, paramName: p.name, dataType: p.type, options: p.options, featureName: feature.name })} className="p-1.5 rounded-full text-neutral-400 hover:bg-indigo-100 hover:text-indigo-600 transition-colors" title="导出为特征属性">
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                                            </button>
                                        </>
                                    )}
                               </div>
                           );
                        })}
                    </div>
                )}
            </div>
            <button onClick={onRemove} className="p-2 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-100/60 transition-colors mt-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M5 3.25V4H2.75a.75.75 0 0 0 0 1.5h.5v6.5A1.75 1.75 0 0 0 5 13.75h6a1.75 1.75 0 0 0 1.75-1.75V5.5h.5a.75.75 0 0 0 0-1.5H11v-.75A2.25 2.25 0 0 0 8.75 1h-1.5A2.25 2.25 0 0 0 5 3.25Zm2.25-.75a.75.75 0 0 0-.75.75V4h3v-.75a.75.75 0 0 0-.75-.75h-1.5Z" clipRule="evenodd" /></svg></button>
        </div>
    );
};

export default FeatureEditor;

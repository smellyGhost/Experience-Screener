
import React, { useState, useMemo } from 'react';
import { PlanScope, inspectionRules } from '../services/data';

interface PlanEditorProps {
    onClose: () => void;
}

type AddingScopeState = 'choosing' | 'application' | 'page' | 'funnel' | null;

const PlanEditor: React.FC<PlanEditorProps> = ({ onClose }) => {
    const [selectedRules, setSelectedRules] = useState<string[]>([
        '页面网络异常', '对客报错信息描述不清', '用户信息授权',
        '弹窗文案不友好', '页面长时间无响应'
    ]);
    const [scopes, setScopes] = useState<PlanScope[]>([
        { type: 'application', value: '56362812' }
    ]);
    const [addingScopeState, setAddingScopeState] = useState<AddingScopeState>(null);
    const [newScopeValue, setNewScopeValue] = useState('');
    const [newScopeStart, setNewScopeStart] = useState('');
    const [newScopeEnd, setNewScopeEnd] = useState('');

    const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
    const [tempSelectedRules, setTempSelectedRules] = useState<Set<string>>(new Set());
    const [ruleSearchTerm, setRuleSearchTerm] = useState('');

    const removeRule = (ruleToRemove: string) => {
        setSelectedRules(rules => rules.filter(r => r !== ruleToRemove));
    };

    const removeScope = (index: number) => {
        setScopes(s => s.filter((_, i) => i !== index));
    };

    const cancelAddScope = () => {
        setAddingScopeState(null);
        setNewScopeValue('');
        setNewScopeStart('');
        setNewScopeEnd('');
    };

    const confirmAddScope = () => {
        if (!addingScopeState || addingScopeState === 'choosing') return;

        let newScope: PlanScope | null = null;
        if ((addingScopeState === 'application' || addingScopeState === 'page') && newScopeValue) {
            newScope = { type: addingScopeState, value: newScopeValue };
        } else if (addingScopeState === 'funnel' && newScopeStart && newScopeEnd) {
            newScope = { 
                type: 'funnel', 
                value: `${newScopeStart} -> ${newScopeEnd}`,
                startPoint: newScopeStart,
                endPoint: newScopeEnd
            };
        }

        if (newScope) {
            setScopes(s => [...s, newScope!]);
        }
        cancelAddScope();
    };

    const openRuleModal = () => {
        setTempSelectedRules(new Set(selectedRules));
        setRuleSearchTerm('');
        setIsRuleModalOpen(true);
    };

    const handleTempRuleSelection = (ruleName: string, isChecked: boolean) => {
        setTempSelectedRules(prev => {
            const newSet = new Set(prev);
            if (isChecked) newSet.add(ruleName);
            else newSet.delete(ruleName);
            return newSet;
        });
    };

    const confirmRuleSelection = () => {
        setSelectedRules(Array.from(tempSelectedRules));
        setIsRuleModalOpen(false);
    };

    const filteredModalRules = useMemo(() =>
        inspectionRules.filter(rule => 
            rule.name.toLowerCase().includes(ruleSearchTerm.toLowerCase()) ||
            rule.description.toLowerCase().includes(ruleSearchTerm.toLowerCase())
        ), [ruleSearchTerm]);

    return (
        <>
            <div className="p-8 h-full flex flex-col">
              <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-6 h-6 text-neutral-500"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                  </button>
                  <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">新建巡检计划</h1>
                </div>
                <div className="flex items-center space-x-3">
                  <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm">保存草稿</button>
                  <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">发布计划</button>
                </div>
              </header>
              
              <div className="flex-1 overflow-y-auto pr-4 -mr-4">
                <div className="max-w-4xl mx-auto space-y-8">
                    <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm">
                        <div className="p-6 border-b border-neutral-200/80"><h2 className="text-lg font-semibold text-neutral-900">基本信息</h2></div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="block text-sm font-medium text-neutral-600 mb-1">计划名称 <span className="text-red-500">*</span></label><input type="text" placeholder="例如：核心页面体验巡检" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" /></div>
                                <div><label className="block text-sm font-medium text-neutral-600 mb-1">生效时间 <span className="text-red-500">*</span></label><input type="datetime-local" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" /></div>
                            </div>
                            <div><label className="block text-sm font-medium text-neutral-600 mb-1">计划描述</label><textarea rows={2} className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="描述此巡检计划的目标和范围..."></textarea></div>
                        </div>
                    </div>

                    <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm">
                      <div className="p-6 border-b border-neutral-200/80"><h2 className="text-lg font-semibold text-neutral-900">计划配置</h2></div>
                      <div className="p-6 space-y-6">
                          <div>
                            <label className="block text-sm font-medium text-neutral-600 mb-2">巡检规则</label>
                            <div className="flex flex-wrap gap-2 items-center">
                                {selectedRules.map(rule => (
                                   <span key={rule} className="inline-flex items-center gap-x-1.5 py-1.5 px-3 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                    {rule}
                                    <button onClick={() => removeRule(rule)} className="flex-shrink-0 h-4 w-4 inline-flex items-center justify-center rounded-full text-indigo-600 hover:bg-indigo-200 hover:text-indigo-800 transition-colors">
                                       <svg className="h-3 w-3" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/></svg>
                                    </button>
                                   </span>
                                ))}
                                <button onClick={openRuleModal} className="text-sm text-indigo-500 hover:underline font-semibold">+ 添加规则</button>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-neutral-600 mb-2">巡检范围</label>
                            <div className="space-y-3">
                              {scopes.map((scope, index) => (
                                <div key={index} className="flex items-center space-x-3 p-3 bg-neutral-50/70 border rounded-lg">
                                  <div className="flex-1">
                                     {scope.type === 'application' && <><p className="font-medium text-neutral-800">站点/应用</p><p className="text-sm text-neutral-500 font-mono">ID: {scope.value}</p></>}
                                     {scope.type === 'page' && <><p className="font-medium text-neutral-800">页面</p><p className="text-sm text-neutral-500">{scope.value}</p></>}
                                     {scope.type === 'funnel' && <><p className="font-medium text-neutral-800">动线</p><p className="text-sm text-neutral-500 font-mono">{scope.startPoint} -> {scope.endPoint}</p></>}
                                  </div>
                                  <button onClick={() => removeScope(index)} className="p-1.5 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-100 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M5 3.25V4H2.75a.75.75 0 0 0 0 1.5h.5v6.5A1.75 1.75 0 0 0 5 13.75h6a1.75 1.75 0 0 0 1.75-1.75V5.5h.5a.75.75 0 0 0 0-1.5H11v-.75A2.25 2.25 0 0 0 8.75 1h-1.5A2.25 2.25 0 0 0 5 3.25Zm2.25-.75a.75.75 0 0 0-.75.75V4h3v-.75a.75.75 0 0 0-.75-.75h-1.5Z" clipRule="evenodd" /></svg></button>
                                </div>
                              ))}
                              
                              {!addingScopeState ? (
                                <button onClick={() => setAddingScopeState('choosing')} className="w-full text-center py-3 border-2 border-dashed border-neutral-300/80 rounded-lg text-neutral-500 hover:border-indigo-500 hover:text-indigo-500 transition-colors flex items-center justify-center space-x-2">
                                   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg>
                                   <span className="font-semibold text-sm">添加巡检范围</span>
                                </button>
                              ) : (
                                <div className="p-4 bg-neutral-50/70 border border-neutral-200/80 rounded-lg space-y-4">
                                    {addingScopeState === 'choosing' && (
                                        <>
                                            <h4 className="font-medium text-neutral-700">选择巡检范围类型</h4>
                                            <div className="grid grid-cols-3 gap-3">
                                                <button onClick={() => setAddingScopeState('application')} className="text-center py-3 border bg-white rounded-md hover:border-indigo-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-medium">站点</button>
                                                <button onClick={() => setAddingScopeState('page')} className="text-center py-3 border bg-white rounded-md hover:border-indigo-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-medium">页面</button>
                                                <button onClick={() => setAddingScopeState('funnel')} className="text-center py-3 border bg-white rounded-md hover:border-indigo-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-medium">动线</button>
                                            </div>
                                        </>
                                    )}
                                    {addingScopeState === 'application' && <><h4 className="font-medium text-neutral-700">添加站点</h4><input value={newScopeValue} onChange={e => setNewScopeValue(e.target.value)} type="text" placeholder="输入应用ID" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" /></>}
                                    {addingScopeState === 'page' && <><h4 className="font-medium text-neutral-700">添加页面</h4><input value={newScopeValue} onChange={e => setNewScopeValue(e.target.value)} type="text" placeholder="输入页面URL或埋点" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" /></>}
                                    {addingScopeState === 'funnel' && <><h4 className="font-medium text-neutral-700">添加动线</h4><div className="space-y-2"><input value={newScopeStart} onChange={e => setNewScopeStart(e.target.value)} type="text" placeholder="输入起点事件/埋点" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" /><input value={newScopeEnd} onChange={e => setNewScopeEnd(e.target.value)} type="text" placeholder="输入终点事件/埋点" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" /></div></>}
                                    <div className="flex justify-end space-x-2 pt-2">
                                        <button onClick={cancelAddScope} className="px-3 py-1.5 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-md hover:bg-neutral-100/70">取消</button>
                                        {addingScopeState !== 'choosing' && <button onClick={confirmAddScope} className="px-3 py-1.5 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700/90">添加范围</button>}
                                    </div>
                                </div>
                              )}
                            </div>
                          </div>
                           <div>
                            <label className="block text-sm font-medium text-neutral-600 mb-2">绑定钉钉群</label>
                            <div className="flex items-center space-x-4 p-3 bg-neutral-50/70 border rounded-lg">
                               <img src="https://picsum.photos/40/40?random=1" className="w-10 h-10 rounded-full" alt="group avatar" />
                               <div className="flex-1">
                                  <p className="font-semibold text-neutral-800">草莓田巡...新建巡检计划 1118 <span className="text-xs bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-medium">内部</span></p>
                                  <p className="text-sm text-neutral-500">群主：陈竹</p>
                               </div>
                               <button className="text-sm text-indigo-600 hover:underline font-semibold">解绑</button>
                            </div>
                          </div>
                      </div>
                    </div>
                </div>
              </div>
            </div>

            {isRuleModalOpen && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="relative bg-white w-full max-w-2xl rounded-lg shadow-xl flex flex-col max-h-[80vh]">
                        <header className="p-4 border-b border-neutral-200/80 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-neutral-800">添加巡检规则</h3>
                            <button onClick={() => setIsRuleModalOpen(false)} className="p-1.5 rounded-md hover:bg-neutral-200/60 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-neutral-500"><path d="M2.22 2.22a.75.75 0 0 1 1.06 0L8 6.94l4.72-4.72a.75.75 0 1 1 1.06 1.06L9.06 8l4.72 4.72a.75.75 0 1 1-1.06 1.06L8 9.06l-4.72 4.72a.75.75 0 0 1-1.06-1.06L6.94 8 2.22 3.28a.75.75 0 0 1 0-1.06Z" /></svg>
                            </button>
                        </header>
                        <div className="p-4">
                             <input
                                type="text"
                                placeholder="搜索规则名称或描述..."
                                className="w-full bg-neutral-100 border-transparent rounded-md py-2 px-3 pl-9 text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                                value={ruleSearchTerm}
                                onChange={(e) => setRuleSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex-1 overflow-y-auto px-4 pb-4">
                           <div className="space-y-2">
                            {filteredModalRules.map(rule => (
                                <label key={rule.id} className="flex items-start p-3 rounded-lg hover:bg-neutral-100/70 transition-colors cursor-pointer border border-transparent has-[:checked]:bg-indigo-50/80 has-[:checked]:border-indigo-200">
                                    <input 
                                        type="checkbox" 
                                        className="h-4 w-4 rounded border-neutral-300 text-indigo-600 focus:ring-indigo-500 mt-0.5"
                                        checked={tempSelectedRules.has(rule.name)}
                                        onChange={(e) => handleTempRuleSelection(rule.name, e.target.checked)}
                                    />
                                    <div className="ml-3 text-sm">
                                        <p className="font-medium text-neutral-800">{rule.name}</p>
                                        <p className="text-neutral-500">{rule.description}</p>
                                    </div>
                                </label>
                            ))}
                           </div>
                        </div>
                        <footer className="p-4 border-t border-neutral-200/80 flex justify-end space-x-3 bg-neutral-50/70 rounded-b-lg">
                            <button onClick={() => setIsRuleModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm">取消</button>
                            <button onClick={confirmRuleSelection} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-sm">{`确认添加 (${tempSelectedRules.size})`}</button>
                        </footer>
                    </div>
                </div>
            )}
        </>
      );
};

export default PlanEditor;

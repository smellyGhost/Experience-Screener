
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Plan, plans, inspectionRules } from '../services/data';

type StatusFilter = '全部' | '运行中' | '已停用' | '草稿';
const statusFilters: StatusFilter[] = ['全部', '运行中', '已停用', '草稿'];

type ListViewMode = 'grid' | 'list';

const getStatusClass = (status: Plan['status']) => {
    switch (status) {
        case '运行中': return { bg: 'bg-green-100/80', text: 'text-green-800', dot: 'bg-green-500' };
        case '已停用': return { bg: 'bg-neutral-200/60', text: 'text-neutral-700', dot: 'bg-neutral-500' };
        case '草稿': return { bg: 'bg-yellow-100/80', text: 'text-yellow-800', dot: 'bg-yellow-500' };
        default: return { bg: 'bg-neutral-200/60', text: 'text-neutral-700', dot: 'bg-neutral-500' };
    }
};

interface PlanListProps {
  onCreate: () => void;
}

const PlanList: React.FC<PlanListProps> = ({ onCreate }) => {
    const [activeStatus, setActiveStatus] = useState<StatusFilter>('运行中');
    const [searchTerm, setSearchTerm] = useState('');
    const [listViewMode, setListViewMode] = useState<ListViewMode>('grid');

    const uniqueRules = useMemo(() => inspectionRules.map(r => r.name), []);
    const [activeRules, setActiveRules] = useState<string[]>([]);
    const [isRuleDropdownOpen, setRuleDropdownOpen] = useState(false);
    const ruleDropdownRef = useRef<HTMLDivElement>(null);

     useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ruleDropdownRef.current && !ruleDropdownRef.current.contains(event.target as Node)) {
                setRuleDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleRuleChange = (ruleName: string, isChecked: boolean) => {
        setActiveRules(prev => {
            if (isChecked) {
                return [...prev, ruleName];
            } else {
                return prev.filter(r => r !== ruleName);
            }
        });
    };

    const filteredPlans = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return plans.filter(plan => {
            const statusMatch = activeStatus === '全部' || plan.status === activeStatus;
            const termMatch = term === '' || 
                plan.name.toLowerCase().includes(term) ||
                plan.id.toLowerCase().includes(term) ||
                plan.description.toLowerCase().includes(term);
            const ruleMatch = activeRules.length === 0 || activeRules.every(activeRule => plan.rules.some(planRule => planRule.startsWith(activeRule)));

            return statusMatch && termMatch && ruleMatch;
        });
    }, [activeStatus, searchTerm, activeRules]);

    return (
        <div className="p-8 h-full flex flex-col">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">巡检计划</h1>
                    <p className="mt-1 text-neutral-500">创建、管理和监控您的体验巡检计划。</p>
                </div>
                <button onClick={onCreate} className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" /></svg>
                    <span>新建计划</span>
                </button>
            </header>

            <div className="mb-4 p-2 bg-white/80 backdrop-blur-sm rounded-xl border border-neutral-200/80 flex items-center justify-between sticky top-4 z-10 shadow-sm">
                <div className="flex items-center space-x-1">
                    <div className="flex items-center space-x-1 text-sm font-medium">
                        {statusFilters.map(s => (
                            <button key={s} onClick={() => setActiveStatus(s)} className={`px-4 py-1.5 rounded-md transition-colors ${activeStatus === s ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-700'}`}>{s}</button>
                        ))}
                    </div>
                     <div className="w-px h-5 bg-neutral-200 mx-2"></div>
                      <div ref={ruleDropdownRef} className="relative">
                        <button onClick={() => setRuleDropdownOpen(!isRuleDropdownOpen)} className="flex items-center space-x-2 text-sm font-medium text-neutral-700 hover:bg-neutral-200/60 p-2 rounded-md transition-colors">
                            <span>{activeRules.length > 0 ? `包含规则 (${activeRules.length})` : '全部规则'}</span>
                            <svg className={`w-4 h-4 text-neutral-500 transition-transform ${isRuleDropdownOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" /></svg>
                        </button>
                        {isRuleDropdownOpen && (
                            <div className="absolute z-20 mt-2 w-64 origin-top-left rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                                <div className="p-2 space-y-1 max-h-60 overflow-y-auto">
                                    {uniqueRules.map(r => (
                                        <label key={r} className="flex items-center space-x-2 p-2 rounded-md hover:bg-neutral-100 cursor-pointer">
                                            <input type="checkbox" checked={activeRules.includes(r)} onChange={(e) => handleRuleChange(r, e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                                            <span className="text-sm text-neutral-700">{r}</span>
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
                            placeholder="搜索计划名称或ID..."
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

            <div className="flex-1 overflow-y-auto pr-2 -mr-2">
            {filteredPlans.length > 0 ? (
                listViewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filteredPlans.map(plan => {
                            const statusClasses = getStatusClass(plan.status);
                            return (
                                <div key={plan.id} className="bg-white border border-neutral-200/80 rounded-xl p-6 flex flex-col hover:shadow-lg hover:border-indigo-200 transition-all duration-200">
                                    <div className="flex justify-between items-start">
                                        <h2 className="text-lg font-bold text-neutral-800">{plan.name}</h2>
                                        <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium ${statusClasses.bg} ${statusClasses.text}`}>
                                            <div className={`w-2 h-2 rounded-full ${statusClasses.dot}`}></div>
                                            <span>{plan.status}</span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-neutral-500 mt-2 flex-grow">{plan.description}</p>
                                    <div className="mt-4 pt-4 border-t border-neutral-200/60">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-neutral-500">上次更新:</span>
                                            <span className="font-medium text-neutral-700">{plan.lastUpdateTime}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm mt-2">
                                            <span className="text-neutral-500">规则数:</span>
                                            <span className="font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">{plan.rules.length}</span>
                                        </div>
                                    </div>
                                    <div className="mt-6 flex items-center space-x-2">
                                        <button className="flex-1 px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm">编辑</button>
                                        <button className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-sm">查看详情</button>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="bg-white border border-neutral-200/80 rounded-xl">
                        <table className="w-full text-sm text-left text-neutral-500">
                            <thead className="text-xs text-neutral-700 uppercase bg-neutral-50/70">
                                <tr>
                                    <th scope="col" className="px-6 py-3">计划名称</th>
                                    <th scope="col" className="px-6 py-3">状态</th>
                                    <th scope="col" className="px-6 py-3">包含规则</th>
                                    <th scope="col" className="px-6 py-3">巡检范围</th>
                                    <th scope="col" className="px-6 py-3">最后更新</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPlans.map(plan => {
                                    const statusClasses = getStatusClass(plan.status);
                                    return (
                                        <tr key={plan.id} className="bg-white border-b hover:bg-neutral-50/70 cursor-pointer">
                                            <th scope="row" className="px-6 py-4 font-bold text-neutral-900 whitespace-nowrap">{plan.name}</th>
                                            <td className="px-6 py-4">
                                                <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium ${statusClasses.bg} ${statusClasses.text}`}>
                                                    <div className={`w-2 h-2 rounded-full ${statusClasses.dot}`}></div>
                                                    <span>{plan.status}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-xs">{plan.rules.join(', ')}</td>
                                            <td className="px-6 py-4 text-xs">{plan.scopes.map(s => s.value).join(', ')}</td>
                                            <td className="px-6 py-4">{plan.lastUpdateTime}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )
            ) : (
                <div className="col-span-full text-center py-20 text-neutral-500">
                   <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-12 h-12 mx-auto text-neutral-300 mb-2"><path strokeLinecap="round" strokeLinejoin="round" d="M10.125 2.25h-4.5c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125v-9M10.125 2.25h.375a9 9 0 0 1 9 9v.375M10.125 2.25A3.375 3.375 0 0 1 13.5 5.625v1.5c0 .621.504 1.125 1.125 1.125h1.5a3.375 3.375 0 0 1 3.375 3.375M9 15l2.25 2.25L15 12" /></svg>
                    <p className="font-semibold text-neutral-700">没有找到巡检计划</p>
                    <p className="text-sm">尝试调整您的筛选条件或创建一个新计划。</p>
                </div>
            )}
            </div>
        </div>
    );
};

export default PlanList;

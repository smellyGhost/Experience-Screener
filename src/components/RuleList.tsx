import React, { useState, useMemo, useRef, useEffect } from 'react';
import { InspectionRule, inspectionRules } from '../services/data';
import RuleDetail from './RuleDetail';
import ToggleSwitch from './ToggleSwitch';

type StatusFilter = '全部' | '启用' | '停用';
const statusFilters: StatusFilter[] = ['全部', '启用', '停用'];
type ListViewMode = 'grid' | 'list';

const getStatusClass = (status: InspectionRule['status']) => {
    return status === '启用' 
        ? 'bg-green-100 text-green-800' 
        : 'bg-neutral-200 text-neutral-800';
};

interface InspectionRuleListProps {
  onCreate: () => void;
  onEdit: (rule: InspectionRule) => void;
}

const InspectionRuleList: React.FC<InspectionRuleListProps> = ({ onCreate, onEdit }) => {
    const [view, setView] = useState<'list' | 'detail'>('list');
    const [selectedRule, setSelectedRule] = useState<InspectionRule | null>(null);
    const [listViewMode, setListViewMode] = useState<ListViewMode>('list');
    
    const [rules, setRules] = useState<InspectionRule[]>(inspectionRules);
    const [activeStatus, setActiveStatus] = useState<StatusFilter>('启用');
    const [searchTerm, setSearchTerm] = useState('');

    const uniqueCategories = useMemo(() => [...new Set(rules.map(r => r.category))], [rules]);
    const [activeCategories, setActiveCategories] = useState<string[]>([]);
    const [isCategoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
    const categoryDropdownRef = useRef<HTMLDivElement>(null);

    const handleStatusChange = (ruleId: string, enabled: boolean) => {
        setRules(currentRules =>
            currentRules.map(r => (r.id === ruleId ? { ...r, status: enabled ? '启用' : '停用' } : r))
        );
    };

    const filteredRules = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return rules.filter(rule => {
            const statusMatch = activeStatus === '全部' || rule.status === activeStatus;
            const categoryMatch = activeCategories.length === 0 || activeCategories.includes(rule.category);
            const termMatch = term === '' || 
                rule.name.toLowerCase().includes(term) ||
                rule.id.toLowerCase().includes(term) ||
                rule.description.toLowerCase().includes(term);
            return statusMatch && categoryMatch && termMatch;
        });
    }, [activeStatus, activeCategories, searchTerm, rules]);
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target as Node)) {
                setCategoryDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleCategoryChange = (category: string, isChecked: boolean) => {
        setActiveCategories(prev => {
            if (isChecked) {
                return [...prev, category];
            } else {
                return prev.filter(c => c !== category);
            }
        });
    };
    
    const handleSelectRule = (rule: InspectionRule) => {
        setSelectedRule(rule);
        setView('detail');
    };

    const handleCloseDetail = () => {
        setSelectedRule(null);
        setView('list');
    };

    if (view === 'detail' && selectedRule) {
        return <RuleDetail rule={selectedRule} onClose={handleCloseDetail} onEdit={onEdit} />;
    }

    return (
        <div className="p-8 h-full flex flex-col">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">巡检规则</h1>
                    <p className="mt-1 text-neutral-500">定义和管理用于识别用户体验问题的规则。</p>
                </div>
                <button onClick={onCreate} className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" /></svg>
                    <span>新增自定义规则</span>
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
                     <div ref={categoryDropdownRef} className="relative">
                        <button onClick={() => setCategoryDropdownOpen(!isCategoryDropdownOpen)} className="flex items-center space-x-2 text-sm font-medium text-neutral-700 hover:bg-neutral-200/60 p-2 rounded-md transition-colors">
                            <span>{activeCategories.length > 0 ? `分类 (${activeCategories.length})` : '全部分类'}</span>
                            <svg className={`w-4 h-4 text-neutral-500 transition-transform ${isCategoryDropdownOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" /></svg>
                        </button>
                        {isCategoryDropdownOpen && (
                            <div className="absolute z-20 mt-2 w-56 origin-top-left rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                                <div className="p-2 space-y-1">
                                    {uniqueCategories.map(c => (
                                        <label key={c} className="flex items-center space-x-2 p-2 rounded-md hover:bg-neutral-100 cursor-pointer">
                                            <input type="checkbox" checked={activeCategories.includes(c)} onChange={(e) => handleCategoryChange(c, e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                                            <span className="text-sm text-neutral-700">{c}</span>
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
                            placeholder="搜索规则名称或ID..."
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
                 {filteredRules.length === 0 ? (
                    <div className="text-center py-20 text-neutral-500">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-12 h-12 mx-auto text-neutral-300 mb-2"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" /></svg>
                        <p className="font-semibold text-neutral-700">没有找到匹配的规则</p>
                        <p className="text-sm">请尝试调整筛选条件。</p>
                    </div>
                 ) : listViewMode === 'grid' ? (
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {filteredRules.map(rule => (
                            <div key={rule.id} onClick={() => handleSelectRule(rule)} className="bg-white border border-neutral-200/80 rounded-xl p-5 flex flex-col cursor-pointer hover:shadow-lg hover:border-indigo-200 transition-all duration-200 hover:-translate-y-1">
                                <div className="flex justify-between items-start">
                                    <h2 className="text-base font-bold text-neutral-800 flex-1 pr-2">{rule.name}</h2>
                                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getStatusClass(rule.status)}`}>{rule.status}</span>
                                </div>
                                <p className="text-xs text-neutral-500 mt-2 flex-grow h-10">{rule.description}</p>
                                <div className="mt-4 pt-4 border-t border-neutral-200/60 text-xs text-neutral-500">
                                    <p><span className="font-semibold text-neutral-600">分类:</span> {rule.category}</p>
                                    <p className="mt-1"><span className="font-semibold text-neutral-600">创建人:</span> {rule.creator}</p>
                                </div>
                            </div>
                        ))}
                     </div>
                 ) : (
                    <div className="bg-white border border-neutral-200/80 rounded-xl">
                         <table className="w-full text-sm text-left text-neutral-500">
                            <thead className="text-xs text-neutral-700 uppercase bg-neutral-50/70">
                                <tr>
                                    <th scope="col" className="px-6 py-3">规则名称</th>
                                    <th scope="col" className="px-6 py-3">分类</th>
                                    <th scope="col" className="px-6 py-3">来源</th>
                                    <th scope="col" className="px-6 py-3">创建人</th>
                                    <th scope="col" className="px-6 py-3">创建日期</th>
                                    <th scope="col" className="px-6 py-3">状态</th>
                                    <th scope="col" className="px-6 py-3 text-right">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRules.map(rule => {
                                   const isPlatformRule = rule.creator === '系统';
                                   return (
                                       <tr key={rule.id} onClick={() => handleSelectRule(rule)} className="bg-white border-b hover:bg-neutral-50/70 cursor-pointer">
                                            <th scope="row" className="px-6 py-4 font-bold text-neutral-900 whitespace-nowrap">
                                                {rule.name}
                                                <p className="font-normal text-neutral-500 text-xs mt-1 max-w-xs truncate">{rule.description}</p>
                                            </th>
                                            <td className="px-6 py-4">{rule.category}</td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${isPlatformRule ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                                                    {isPlatformRule ? '平台' : '自定义'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">{rule.creator}</td>
                                            <td className="px-6 py-4">{rule.creationDate}</td>
                                            <td className="px-6 py-4">
                                                <ToggleSwitch
                                                    enabled={rule.status === '启用'}
                                                    onChange={(enabled) => handleStatusChange(rule.id, enabled)}
                                                    disabled={isPlatformRule}
                                                />
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {!isPlatformRule && (
                                                    <button onClick={(e) => { e.stopPropagation(); onEdit(rule); }} className="font-medium text-indigo-600 hover:underline">编辑</button>
                                                )}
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

export default InspectionRuleList;

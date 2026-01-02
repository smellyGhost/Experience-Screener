
import React, { useState, useMemo } from 'react';
import { Issue, issues } from '../services/data';
import IssueDetail from './IssueDetail';

type SeverityFilter = '全部' | 'S' | 'A' | 'B' | 'C';
type StatusFilter = '全部' | '待处理' | '跟进中' | '已确认' | '已修复' | '已忽略';

const severityFilters: SeverityFilter[] = ['全部', 'S', 'A', 'B', 'C'];
const statusFilters: StatusFilter[] = ['全部', '待处理', '跟进中', '已确认', '已修复', '已忽略'];

const getSeverityClass = (severity: Issue['severity']) => {
    switch (severity) {
      case 'S': return 'bg-red-500';
      case 'A': return 'bg-orange-400';
      case 'B': return 'bg-yellow-400';
      case 'C': return 'bg-sky-400';
      default: return 'bg-neutral-400';
    }
};
  
const getStatusClass = (status: Issue['status']) => {
    switch (status) {
        case '待处理': return { bg: 'bg-yellow-100/80', text: 'text-yellow-800', dot: 'bg-yellow-500' };
        case '跟进中': return { bg: 'bg-sky-100/80', text: 'text-sky-800', dot: 'bg-sky-500' };
        case '已确认': return { bg: 'bg-orange-100/80', text: 'text-orange-800', dot: 'bg-orange-500' };
        case '已修复': return { bg: 'bg-green-100/80', text: 'text-green-800', dot: 'bg-green-500' };
        case '已忽略': return { bg: 'bg-neutral-200/60', text: 'text-neutral-700', dot: 'bg-neutral-500' };
        default: return { bg: 'bg-neutral-200/60', text: 'text-neutral-700', dot: 'bg-neutral-500' };
    }
};

const IssueList = () => {
    const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
    const [activeSeverity, setActiveSeverity] = useState<SeverityFilter>('全部');
    const [activeStatus, setActiveStatus] = useState<StatusFilter>('全部');
    const [searchTerm, setSearchTerm] = useState('');

    const sLevelCount = useMemo(() => issues.filter(i => i.severity === 'S').length, []);
    const pendingCount = useMemo(() => issues.filter(i => i.status === '待处理').length, []);
    const inProgressCount = useMemo(() => issues.filter(i => i.status === '跟进中').length, []);

    const filteredIssues = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return issues.filter(issue => {
            const severityMatch = activeSeverity === '全部' || issue.severity === activeSeverity;
            const statusMatch = activeStatus === '全部' || issue.status === activeStatus;
            const termMatch = term === '' || 
                issue.description.toLowerCase().includes(term) ||
                issue.application.name.toLowerCase().includes(term) ||
                issue.id.toLowerCase().includes(term);
            return severityMatch && statusMatch && termMatch;
        });
    }, [activeSeverity, activeStatus, searchTerm]);

    if (selectedIssue) {
        return <IssueDetail issue={selectedIssue} onClose={() => setSelectedIssue(null)} />;
    }

    return (
        <div className="p-8 h-full flex flex-col">
            <header className="flex-shrink-0 mb-6">
                <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">问题列表</h1>
                <p className="mt-1 text-neutral-500">发现、分析并管理影响用户体验的关键问题。</p>
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm relative overflow-hidden">
                        <div className="flex flex-col items-start">
                            <p className="text-gray-500 text-sm font-medium">S 级问题</p>
                            <p className="text-4xl font-bold text-red-600 tracking-tight mt-1">{sLevelCount}</p>
                            <p className="text-sm text-red-500 mt-1 font-medium">需优先处理</p>
                        </div>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 absolute -right-6 -bottom-6 text-red-500/10" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
                    </div>
                    <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm relative overflow-hidden">
                        <div className="flex flex-col items-start">
                            <p className="text-gray-500 text-sm font-medium">待处理</p>
                            <p className="text-4xl font-bold text-orange-500 tracking-tight mt-1">{pendingCount}</p>
                            <p className="text-sm text-orange-400 mt-1">等待分配</p>
                        </div>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 absolute -right-6 -bottom-6 text-orange-500/10" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
                    </div>
                    <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm relative overflow-hidden">
                        <div className="flex flex-col items-start">
                            <p className="text-gray-500 text-sm font-medium">跟进中</p>
                            <p className="text-4xl font-bold text-sky-600 tracking-tight mt-1">{inProgressCount}</p>
                            <p className="text-sm text-sky-500 mt-1">正在解决</p>
                        </div>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 absolute -right-6 -bottom-6 text-sky-500/10" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 11.667 0l3.181-3.183m-4.991-2.696v4.992h-4.992v-4.992Z" /></svg>
                    </div>
                </div>
            </header>
            
            <div className="mb-4 p-2 bg-white/80 backdrop-blur-sm rounded-xl border border-neutral-200/80 flex items-center justify-between sticky top-4 z-10 shadow-sm">
                <div className="flex items-center space-x-1">
                    <div className="flex items-center space-x-1 text-sm font-medium">
                        {severityFilters.map(s => (
                            <button key={s} onClick={() => setActiveSeverity(s)} className={`px-3 py-1.5 rounded-md transition-colors ${activeSeverity === s ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-700'}`}>{s === '全部' ? '全部等级' : s + '级'}</button>
                        ))}
                    </div>
                    <div className="w-px h-5 bg-neutral-200 mx-2"></div>
                    <div className="flex items-center space-x-1 text-sm font-medium">
                        {statusFilters.map(s => (
                            <button key={s} onClick={() => setActiveStatus(s)} className={`px-3 py-1.5 rounded-md transition-colors ${activeStatus === s ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-700'}`}>{s}</button>
                        ))}
                    </div>
                </div>
                <div className="relative">
                    <input
                        type="text"
                        placeholder="搜索关键词..."
                        className="w-64 bg-neutral-100 border-transparent rounded-md py-2 px-3 pl-9 text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 -mr-2">
                <div className="space-y-3">
                    {filteredIssues.length > 0 ? filteredIssues.map(issue => {
                        const statusClasses = getStatusClass(issue.status);
                        return (
                            <div key={issue.id} onClick={() => setSelectedIssue(issue)} className="group relative bg-white border border-neutral-200/80 rounded-xl transition-all duration-300 hover:shadow-xl hover:shadow-neutral-300/30 hover:-translate-y-1 cursor-pointer">
                                <div className="absolute left-0 top-0 h-full w-1 bg-indigo-500 rounded-l-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <div className="p-5 pl-6 grid grid-cols-12 gap-5 items-center">
                                    <div className="col-span-8">
                                        <div className="flex items-start space-x-3">
                                            <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1.5 ${getSeverityClass(issue.severity)}`}></div>
                                            <p className="text-neutral-800 text-base font-medium leading-relaxed">{issue.description}</p>
                                        </div>
                                        <div className="mt-3 flex items-center text-sm text-neutral-500 space-x-6 pl-5">
                                            <div className="flex items-center space-x-1.5">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-neutral-400"><path d="M3.5 2A1.5 1.5 0 0 0 2 3.5v9A1.5 1.5 0 0 0 3.5 14h9a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 12.5 2h-9ZM9.5 4a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 .5-.5h3Z" /></svg>
                                                <span>{issue.application.name}</span>
                                            </div>
                                            <div className="flex items-center space-x-1.5">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-neutral-400"><path fillRule="evenodd" d="M4 2a1.5 1.5 0 0 0-1.5 1.5v9A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5V6.621a1.5 1.5 0 0 0-.44-1.06L9.94 2.439A1.5 1.5 0 0 0 8.878 2H4Zm1 5.75A.75.75 0 0 1 5.75 7h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 5 7.75Zm0 2.5a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" /></svg>
                                                <span>{issue.affectedServices.slice(0, 2).join(', ')}...</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-span-2 text-center">
                                        <div className="text-2xl font-bold text-neutral-800 tracking-tight">{issue.impactUV.toLocaleString()}</div>
                                        <div className="text-xs text-neutral-500 font-medium">影响 UV</div>
                                    </div>
                                    <div className="col-span-2 text-right">
                                        <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${statusClasses.bg} ${statusClasses.text}`}>
                                            <div className={`w-2 h-2 rounded-full ${statusClasses.dot}`}></div>
                                            <span>{issue.status}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    }) : (
                        <div className="text-center py-20 text-neutral-500">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-12 h-12 mx-auto text-neutral-300 mb-2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 16.318A4.5 4.5 0 0 0 18 19.5a4.5 4.5 0 0 0-3.818-3.182m-2.828.182A4.5 4.5 0 0 1 9 19.5a4.5 4.5 0 0 1-3.818-3.182m5.636 0A4.5 4.5 0 0 0 9 15.5a4.5 4.5 0 0 0-3.182 1.182M15.182 16.318A4.5 4.5 0 0 1 18 15.5a4.5 4.5 0 0 1 3.182 1.182m-5.636 0A4.5 4.5 0 0 1 15 12a4.5 4.5 0 0 1-3.182 1.182M9 12a4.5 4.5 0 0 1-3.182-1.182A4.5 4.5 0 0 1 3 15.5a4.5 4.5 0 0 1-3.182 1.182M12 9a4.5 4.5 0 0 1-3.182-1.182A4.5 4.5 0 0 1 6 4.5a4.5 4.5 0 0 1 3-3.182m3 6.364A4.5 4.5 0 0 0 12 6a4.5 4.5 0 0 0 3-3.182M12 9a4.5 4.5 0 0 0 3-3.182A4.5 4.5 0 0 0 18 4.5a4.5 4.5 0 0 0-3-3.182m-3 6.364A4.5 4.5 0 0 1 9 6a4.5 4.5 0 0 1-3-3.182M15 9a4.5 4.5 0 0 1-3-3.182A4.5 4.5 0 0 1 15 6m0 0a4.5 4.5 0 0 0 3 3.182m-3-3.182a4.5 4.5 0 0 1 3 3.182" />
                            </svg>
                            <p className="font-semibold text-neutral-700">没有找到问题</p>
                            <p className="text-sm">尝试调整您的筛选条件。</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default IssueList;


import React, { useState, useMemo } from 'react';
import { Punishment, punishments } from '../services/data';
import PunishmentEditor from './PunishmentEditor';

type StatusFilter = '全部' | '待执行' | '执行中' | '已完成' | '已撤销';
const statusFilters: StatusFilter[] = ['全部', '待执行', '执行中', '已完成', '已撤销'];

type TypeFilter = '全部' | '邮件通报' | '流量处罚' | '绩效扣分';
const typeFilters: TypeFilter[] = ['全部', '邮件通报', '流量处罚', '绩效扣分'];

const getStatusClass = (status: Punishment['status']) => {
    switch (status) {
        case '待执行': return { bg: 'bg-orange-100', text: 'text-orange-800', dot: 'bg-orange-500' };
        case '执行中': return { bg: 'bg-sky-100', text: 'text-sky-800', dot: 'bg-sky-500' };
        case '已完成': return { bg: 'bg-green-100', text: 'text-green-800', dot: 'bg-green-500' };
        case '已撤销': return { bg: 'bg-neutral-200', text: 'text-neutral-700', dot: 'bg-neutral-500' };
        default: return { bg: 'bg-neutral-200', text: 'text-neutral-700', dot: 'bg-neutral-500' };
    }
};

const getTypeIcon = (type: Punishment['type']) => {
    switch (type) {
        case '邮件通报': return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>;
        case '流量处罚': return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" /></svg>;
        case '绩效扣分': return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>;
        default: return null;
    }
};

const PunishmentList = () => {
    const [view, setView] = useState<'list' | 'editor'>('list');
    const [selectedPunishment, setSelectedPunishment] = useState<Punishment | null>(null);
    const [activeStatus, setActiveStatus] = useState<StatusFilter>('全部');
    const [activeType, setActiveType] = useState<TypeFilter>('全部');
    const [searchTerm, setSearchTerm] = useState('');

    const filteredPunishments = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return punishments.filter(p => {
            const statusMatch = activeStatus === '全部' || p.status === activeStatus;
            const typeMatch = activeType === '全部' || p.type === activeType;
            const termMatch = term === '' || 
                p.target.toLowerCase().includes(term) ||
                p.details.toLowerCase().includes(term) ||
                p.issueDescriptions.some(desc => desc.toLowerCase().includes(term));
            return statusMatch && typeMatch && termMatch;
        });
    }, [activeStatus, activeType, searchTerm]);
    
    const handleEdit = (punishment: Punishment) => {
        setSelectedPunishment(punishment);
        setView('editor');
    };

    const handleCreate = () => {
        setSelectedPunishment(null);
        setView('editor');
    };

    const handleCloseEditor = () => {
        setView('list');
        setSelectedPunishment(null);
    };

    if (view === 'editor') {
        return <PunishmentEditor punishment={selectedPunishment} onClose={handleCloseEditor} />;
    }

    return (
        <div className="p-8 h-full flex flex-col">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">处罚管理</h1>
                    <p className="mt-1 text-neutral-500">创建、追踪和管理对体验问题的处罚记录。</p>
                </div>
                <button onClick={handleCreate} className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" /></svg>
                    <span>新建处罚</span>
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
                     <div className="flex items-center space-x-1 text-sm font-medium">
                        {typeFilters.map(s => (
                            <button key={s} onClick={() => setActiveType(s)} className={`px-4 py-1.5 rounded-md transition-colors ${activeType === s ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-700'}`}>{s}</button>
                        ))}
                    </div>
                </div>
                <div className="relative">
                    <input
                        type="text"
                        placeholder="搜索处罚对象、问题..."
                        className="w-72 bg-neutral-100 border-transparent rounded-md py-2 px-3 pl-9 text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 -mr-2">
                <div className="bg-white border border-neutral-200/80 rounded-xl">
                    <table className="w-full text-sm text-left text-neutral-500">
                        <thead className="text-xs text-neutral-700 uppercase bg-neutral-50/70">
                            <tr>
                                <th scope="col" className="px-6 py-3">处罚对象</th>
                                <th scope="col" className="px-6 py-3">关联问题</th>
                                <th scope="col" className="px-6 py-3">处罚类型</th>
                                <th scope="col" className="px-6 py-3">状态</th>
                                <th scope="col" className="px-6 py-3">执行日期</th>
                                <th scope="col" className="px-6 py-3">操作人</th>
                                <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPunishments.map(p => {
                                const statusClasses = getStatusClass(p.status);
                                return (
                                    <tr key={p.id} className="bg-white border-b hover:bg-neutral-50/70">
                                        <th scope="row" className="px-6 py-4 font-bold text-neutral-900 whitespace-nowrap">{p.target}</th>
                                        <td className="px-6 py-4">
                                            <div className="max-w-xs truncate" title={p.issueDescriptions.join(', ')}>
                                                {p.issueDescriptions.join(', ')}
                                            </div>
                                            <div className="text-xs text-neutral-400">ID: {p.issueIds.join(', ')}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-2 text-neutral-700">
                                                {getTypeIcon(p.type)}
                                                <span>{p.type}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium ${statusClasses.bg} ${statusClasses.text}`}>
                                                <div className={`w-2 h-2 rounded-full ${statusClasses.dot}`}></div>
                                                <span>{p.status}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">{p.executionDate}</td>
                                        <td className="px-6 py-4">{p.operator}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={() => handleEdit(p)} className="font-medium text-indigo-600 hover:underline">详情</button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {filteredPunishments.length === 0 && (
                        <div className="text-center py-20 text-neutral-500">
                            <p className="font-semibold text-neutral-700">没有找到处罚记录</p>
                            <p className="text-sm">尝试调整筛选条件或新建一条处罚。</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PunishmentList;

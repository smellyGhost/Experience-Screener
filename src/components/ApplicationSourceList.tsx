import React, { useState, useMemo } from 'react';
import { ApplicationSource, applicationSources as initialApplicationSources } from '../services/data';
import ApplicationSourceEditor from './ApplicationSourceEditor';
import ToggleSwitch from './ToggleSwitch';

type View = 'list' | 'add' | 'edit';
type StatusFilter = '全部' | '启用' | '停用';
const statusFilters: StatusFilter[] = ['全部', '启用', '停用'];

const ApplicationSourceList = () => {
    const [view, setView] = useState<View>('list');
    const [selectedSource, setSelectedSource] = useState<ApplicationSource | null>(null);
    const [activeStatus, setActiveStatus] = useState<StatusFilter>('全部');
    const [searchTerm, setSearchTerm] = useState('');
    const [sources, setSources] = useState<ApplicationSource[]>(initialApplicationSources);

    const handleStatusChange = (sourceId: string, enabled: boolean) => {
        setSources(currentSources => currentSources.map(s => s.id === sourceId ? { ...s, status: enabled ? '启用' : '停用' } : s));
    };

    const filteredSources = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return sources.filter(source => {
            const statusMatch = activeStatus === '全部' || source.status === activeStatus;
            const termMatch = term === '' || 
                source.name.toLowerCase().includes(term) ||
                source.appId.toLowerCase().includes(term);
            return statusMatch && termMatch;
        });
    }, [activeStatus, searchTerm, sources]);

    const handleEdit = (source: ApplicationSource) => {
        setSelectedSource(source);
        setView('edit');
    };

    const handleAdd = () => {
        setSelectedSource(null);
        setView('add');
    };

    const handleCloseEditor = () => {
        setView('list');
        setSelectedSource(null);
    };

    if (view === 'add' || (view === 'edit' && selectedSource)) {
        return <ApplicationSourceEditor source={selectedSource} onClose={handleCloseEditor} />;
    }

    return (
        <div className="p-8 h-full flex flex-col">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">应用数据源</h1>
                    <p className="mt-1 text-neutral-500">链接和管理外部应用数据源，如同行“雨燕”应用。</p>
                </div>
                 <button onClick={handleAdd} className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" /></svg>
                    <span>添加数据源</span>
                </button>
            </header>

            <div className="mb-4 p-2 bg-white/80 backdrop-blur-sm rounded-xl border border-neutral-200/80 flex items-center justify-between sticky top-4 z-10 shadow-sm">
                <div className="flex items-center space-x-1 text-sm font-medium">
                    {statusFilters.map(s => (
                        <button key={s} onClick={() => setActiveStatus(s)} className={`px-4 py-1.5 rounded-md transition-colors ${activeStatus === s ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-700'}`}>{s}</button>
                    ))}
                </div>
                <div className="relative">
                    <input
                        type="text"
                        placeholder="搜索名称或 App ID..."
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
                                <th scope="col" className="px-6 py-3">数据源名称</th>
                                <th scope="col" className="px-6 py-3">App ID</th>
                                <th scope="col" className="px-6 py-3">创建人</th>
                                <th scope="col" className="px-6 py-3">创建日期</th>
                                <th scope="col" className="px-6 py-3">状态</th>
                                <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSources.map(source => (
                               <tr key={source.id} className="bg-white border-b hover:bg-neutral-50/70">
                                    <th scope="row" className="px-6 py-4 font-bold text-neutral-900 whitespace-nowrap">{source.name}</th>
                                    <td className="px-6 py-4 font-mono">{source.appId}</td>
                                    <td className="px-6 py-4">{source.creator}</td>
                                    <td className="px-6 py-4">{source.creationDate}</td>
                                    <td className="px-6 py-4">
                                        <ToggleSwitch
                                            enabled={source.status === '启用'}
                                            onChange={(enabled) => handleStatusChange(source.id, enabled)}
                                        />
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => handleEdit(source)} className="font-medium text-indigo-600 hover:underline">编辑</button>
                                    </td>
                               </tr>
                            ))}
                        </tbody>
                    </table>
                     {filteredSources.length === 0 && (
                        <div className="text-center py-20 text-neutral-500">
                            <p className="font-semibold text-neutral-700">没有找到应用数据源</p>
                            <p className="text-sm">尝试调整筛选条件或添加一个新的数据源。</p>
                        </div>
                     )}
                </div>
            </div>
        </div>
    );
};

export default ApplicationSourceList;

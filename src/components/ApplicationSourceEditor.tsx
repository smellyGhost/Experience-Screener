import React, { useState } from 'react';
import { ApplicationSource } from '../services/data';

interface ApplicationSourceEditorProps {
    source?: ApplicationSource | null;
    onClose: () => void;
}

const ApplicationSourceEditor: React.FC<ApplicationSourceEditorProps> = ({ source, onClose }) => {
    const isEditing = !!source;
    const [name, setName] = useState(source?.name || '');
    const [appId, setAppId] = useState(source?.appId || '');

    return (
        <div className="p-8 h-full flex flex-col bg-neutral-50/70">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-6 h-6 text-neutral-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                    </button>
                    <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">{isEditing ? '编辑应用数据源' : '添加应用数据源'}</h1>
                </div>
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm">取消</button>
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">{isEditing ? '保存更改' : '确认添加'}</button>
                </div>
            </header>
            <div className="flex-1 overflow-y-auto pr-4 -mr-4">
                <div className="max-w-2xl mx-auto">
                     <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm">
                        <div className="space-y-4">
                             <div>
                                <label className="block text-sm font-medium text-neutral-600 mb-1">数据源名称 <span className="text-red-500">*</span></label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="例如：医疗健康主应用" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-600 mb-1">App ID <span className="text-red-500">*</span></label>
                                <input type="text" value={appId} onChange={e => setAppId(e.target.value)} placeholder="输入应用的唯一标识符" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                <p className="text-xs text-neutral-500 mt-1">目前仅支持链接“雨燕”应用。</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApplicationSourceEditor;

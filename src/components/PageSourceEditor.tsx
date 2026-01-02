import React, { useState } from 'react';
import { PageSource } from '../services/data';

interface PageSourceEditorProps {
    source?: PageSource | null;
    onClose: () => void;
}

const PageSourceEditor: React.FC<PageSourceEditorProps> = ({ source, onClose }) => {
    const isEditing = !!source;
    const [name, setName] = useState(source?.name || '');
    const [type, setType] = useState<'URL' | 'SPM'>(source?.type || 'URL');
    const [value, setValue] = useState(source?.value || '');
    
    return (
        <div className="p-8 h-full flex flex-col bg-neutral-50/70">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-6 h-6 text-neutral-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                    </button>
                    <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">{isEditing ? '编辑页面数据源' : '添加页面数据源'}</h1>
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
                                <label className="block text-sm font-medium text-neutral-600 mb-1">页面名称 <span className="text-red-500">*</span></label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="例如：用户个人资料页" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-600 mb-1">类型</label>
                                <div className="flex items-center space-x-1 bg-neutral-100 p-1 rounded-full w-min">
                                    <button onClick={() => setType('URL')} className={`px-4 py-1.5 text-sm font-semibold rounded-full ${type === 'URL' ? 'bg-white shadow' : 'text-neutral-600'}`}>URL</button>
                                    <button onClick={() => setType('SPM')} className={`px-4 py-1.5 text-sm font-semibold rounded-full ${type === 'SPM' ? 'bg-white shadow' : 'text-neutral-600'}`}>SPM</button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-600 mb-1">值 <span className="text-red-500">*</span></label>
                                <input type="text" value={value} onChange={e => setValue(e.target.value)} placeholder={type === 'URL' ? 'https://example.com/path' : 'a343.b421.c123'} className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PageSourceEditor;

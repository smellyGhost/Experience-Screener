import React from 'react';
import { InspectionRule } from '../services/data';

interface RuleDetailProps {
    rule: InspectionRule;
    onClose: () => void;
    onEdit: (rule: InspectionRule) => void;
}

const getStatusClass = (status: InspectionRule['status']) => {
    return status === '启用' 
        ? { bg: 'bg-green-100', text: 'text-green-800' }
        : { bg: 'bg-neutral-200', text: 'text-neutral-800' };
};

const RuleDetail: React.FC<RuleDetailProps> = ({ rule, onEdit, onClose }) => {
    const statusClasses = getStatusClass(rule.status);

    return (
        <div className="p-8 h-full flex flex-col bg-neutral-50/70">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-6 h-6 text-neutral-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                    </button>
                    <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">规则详情</h1>
                </div>
                <button onClick={() => onEdit(rule)} className="flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                    <span>编辑</span>
                </button>
            </header>
            <div className="flex-1 overflow-y-auto pr-4 -mr-4">
                <div className="max-w-4xl mx-auto bg-white border border-neutral-200/80 rounded-lg shadow-sm p-8">
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-neutral-800">{rule.name}</h2>
                            <p className="text-neutral-500 mt-1">{rule.description}</p>
                        </div>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusClasses.bg} ${statusClasses.text}`}>
                            {rule.status}
                        </span>
                    </div>
                    <div className="mt-8 border-t border-neutral-200/80 pt-6 grid grid-cols-3 gap-6 text-sm">
                        <div>
                            <label className="block text-neutral-500 mb-1">分类</label>
                            <p className="font-semibold text-neutral-800">{rule.category}</p>
                        </div>
                        <div>
                            <label className="block text-neutral-500 mb-1">创建人</label>
                            <p className="font-semibold text-neutral-800">{rule.creator}</p>
                        </div>
                        <div>
                            <label className="block text-neutral-500 mb-1">创建日期</label>
                            <p className="font-semibold text-neutral-800">{rule.creationDate}</p>
                        </div>
                    </div>
                    
                    {rule.logic && (
                        <div className="mt-8 border-t border-neutral-200/80 pt-6">
                            <h3 className="text-lg font-semibold text-neutral-900 mb-4">编排逻辑</h3>
                            <div className="font-mono text-sm bg-neutral-800 text-neutral-100 rounded-lg p-4 whitespace-pre-wrap">
                                {rule.logic}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RuleDetail;

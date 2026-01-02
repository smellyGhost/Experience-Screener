import React, { useState } from 'react';
import { Feature, FeatureParameter } from '../services/feature';
import ToggleSwitch from './ToggleSwitch';

interface SimpleFeatureEditorProps {
    feature: Feature;
    onClose: () => void;
}

const SimpleFeatureEditor: React.FC<SimpleFeatureEditorProps> = ({ feature, onClose }) => {
    const [name, setName] = useState(feature.name);
    const [isEnabled, setIsEnabled] = useState(feature.enabled);
    const [params, setParams] = useState(
        () => feature.parameters?.map(p => ({ ...p, enabled: p.enabled ?? true })) || []
    );

    const handleParamToggle = (paramName: string) => {
        setParams(currentParams =>
            currentParams.map(p =>
                p.name === paramName ? { ...p, enabled: !p.enabled } : p
            )
        );
    };
    
    return (
        <div className="p-8 h-full flex flex-col bg-neutral-50/70">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-6 h-6 text-neutral-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                    </button>
                    <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">编辑特征</h1>
                </div>
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm">取消</button>
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">保存更改</button>
                </div>
            </header>
            <div className="flex-1 overflow-y-auto pr-4 -mr-4">
                <div className="max-w-2xl mx-auto space-y-8">
                    <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm">
                        <h2 className="text-lg font-semibold text-neutral-800 border-b border-neutral-200/80 pb-4 mb-4">基本信息</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-neutral-600 mb-1">特征名称</label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div className="flex items-center justify-between">
                                <label className="block text-sm font-medium text-neutral-600">状态</label>
                                <ToggleSwitch enabled={isEnabled} onChange={setIsEnabled} />
                            </div>
                        </div>
                    </div>

                    {params.length > 0 && (
                        <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm">
                            <h2 className="text-lg font-semibold text-neutral-800 border-b border-neutral-200/80 pb-4 mb-4">特征属性</h2>
                            <div className="space-y-3">
                                {params.map(param => (
                                    <div key={param.name} className="flex items-center justify-between p-3 bg-neutral-50/70 border border-neutral-200/60 rounded-lg text-sm">
                                        <div>
                                            <p className="font-medium text-neutral-800">{param.name}</p>
                                            <p className="text-xs text-neutral-500 font-mono">{param.type}{param.options && ` (${param.options.join(', ')})`}</p>
                                        </div>
                                        {feature.type === '行为特征' && (
                                            <ToggleSwitch enabled={param.enabled ?? true} onChange={() => handleParamToggle(param.name)} />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SimpleFeatureEditor;

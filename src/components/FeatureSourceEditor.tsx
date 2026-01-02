import React, { useState, useMemo } from 'react';
import { Feature, FeatureAttributeConfig } from '../services/feature';

// --- Type Definitions (Copied from FeatureImport) ---
type DataType = '字符串' | '数值' | '布尔值' | '枚举';
type FilterOperator = '=' | '!=' | '>' | '<' | '>=' | '<=' | '包含' | '不包含' | '开头是' | '结尾是';

interface FilterCondition { id: number; type: 'condition'; dataType: DataType; isJson: boolean; property: string; operator: FilterOperator; value: string; }
interface FilterGroup { id: number; type: 'group'; conjunction: 'AND' | 'OR'; children: (FilterCondition | FilterGroup)[]; }

// --- Helpers (Copied from FeatureImport) ---
let nextId = 1000; // Start high to avoid collision with initial data
const createFilterCondition = (): FilterCondition => ({ id: nextId++, type: 'condition', dataType: '字符串', isJson: false, property: '', operator: '=', value: '' });
const createFilterGroup = (): FilterGroup => ({ id: nextId++, type: 'group', conjunction: 'AND', children: [] });
const createAttribute = (): FeatureAttributeConfig => ({ id: nextId++, sourceField: '', targetField: '', dataType: '字符串' });


const operatorMap: { [key in DataType]: FilterOperator[] } = { '字符串': ['=', '!=', '包含', '不包含', '开头是', '结尾是'], '枚举': ['=', '!=', '包含', '不包含'], '数值': ['=', '!=', '>', '<', '>=', '<='], '布尔值': ['=', '!='] };
const getOperatorsForType = (type: DataType): FilterOperator[] => operatorMap[type];

interface FeatureSourceEditorProps {
    feature: Feature;
    isUsed: boolean;
    onClose: () => void;
}

const FeatureSourceEditor: React.FC<FeatureSourceEditorProps> = ({ feature, isUsed, onClose }) => {
    const [name, setName] = useState(feature.name);
    const [description, setDescription] = useState(feature.description);
    const [attributes, setAttributes] = useState<FeatureAttributeConfig[]>(feature.importConfig?.attributes || []);
    const [filterTree, setFilterTree] = useState<FilterGroup>(feature.importConfig?.filterTree || createFilterGroup());
    
    const isYuyan = feature.sourceSystem === '雨燕监控';

    const updateAttribute = (id: number, field: keyof FeatureAttributeConfig, value: string) => {
        setAttributes(prev => prev.map(a => a.id === id ? { ...a, [field]: value } : a));
    };
    const addAttribute = () => setAttributes(prev => [...prev, createAttribute()]);
    const removeAttribute = (id: number) => setAttributes(prev => prev.filter(a => a.id !== id));

    const availableFilterFields = useMemo(() => {
        const mappedFields = (feature.importConfig?.fieldMappings.map(m => m.target)) || [];
        const attributeFields = attributes.map(a => a.targetField).filter(Boolean);
        return [...mappedFields, ...attributeFields];
    }, [attributes, feature.importConfig]);


    return (
        <div className="p-8 h-full flex flex-col bg-neutral-50/70">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-6 h-6 text-neutral-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                    </button>
                    <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">编辑数据源</h1>
                </div>
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm">取消</button>
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">保存更改</button>
                </div>
            </header>
            <div className="flex-1 overflow-y-auto pr-4 -mr-4">
                <div className="max-w-4xl mx-auto space-y-8">
                    
                    <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm"><div className="px-6 py-4 border-b border-neutral-200/80"><h2 className="text-base font-semibold text-neutral-900">数据源信息与字段映射</h2></div><div className="p-6 space-y-6"><div className="grid grid-cols-2 gap-4 text-sm"><div className="p-3 bg-neutral-50/80 rounded-md"> <label className="block text-neutral-500 mb-1">来源系统</label> <p className="font-semibold text-neutral-800">{feature.sourceSystem}</p></div>{isYuyan ? <><div className="p-3 bg-neutral-50/80 rounded-md"><label className="block text-neutral-500 mb-1">雨燕 ID</label><p className="font-semibold text-neutral-800 font-mono">{feature.importConfig?.yuyanId}</p></div><div className="p-3 bg-neutral-50/80 rounded-md"><label className="block text-neutral-500 mb-1">APP ID</label><p className="font-semibold text-neutral-800 font-mono">{feature.importConfig?.appId}</p></div></> : <><div className="p-3 bg-neutral-50/80 rounded-md"><label className="block text-neutral-500 mb-1">ODPS Project</label><p className="font-semibold text-neutral-800 font-mono">{feature.importConfig?.odpsProject}</p></div><div className="p-3 bg-neutral-50/80 rounded-md"><label className="block text-neutral-500 mb-1">ODPS Table</label><p className="font-semibold text-neutral-800 font-mono">{feature.importConfig?.odpsTable}</p></div></>}</div><div><label className="block text-sm font-medium text-neutral-600 mb-1">数据源名称 <span className="text-red-500">*</span></label><input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-white border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" /></div><div><label className="block text-sm font-medium text-neutral-600 mb-1">数据源描述</label><textarea rows={2} value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-white border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea></div><div><h3 className="text-sm font-medium text-neutral-600 mb-2">字段映射</h3><div className="space-y-3">{feature.importConfig?.fieldMappings.map((m, i) => <div key={i} className="grid grid-cols-2 gap-x-8 p-2 bg-neutral-50/70 rounded-md text-sm"><p className="font-medium text-neutral-700">{m.target}</p><p className="font-mono text-neutral-700">{m.source}</p></div>)}</div></div></div></div>

                    <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm">
                        <div className="px-6 py-4 border-b border-neutral-200/80"><h2 className="text-base font-semibold text-neutral-900">特征关联</h2></div>
                        <div className="p-6">
                            <div className="grid grid-cols-12 gap-8">
                                <div className="col-span-4 border-r border-neutral-200/80 pr-6">
                                    <h3 className="text-sm font-semibold text-neutral-900 mb-4">监控项 (1)</h3>
                                    <div className="space-y-2">
                                        <div className="w-full text-left p-3 rounded-lg bg-indigo-50 text-indigo-700 cursor-pointer">
                                            <p className="font-medium text-sm">{feature.importConfig?.monitoringItem?.name}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-span-8">
                                    <div className="space-y-6">
                                        <div><h4 className="text-sm font-medium text-neutral-600 mb-1">特征名称 <span className="text-red-500">*</span></h4><input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-white border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" /></div>
                                        <div>
                                            <div className="flex justify-between items-center mb-1">
                                                <h4 className="text-sm font-medium text-neutral-600">特征属性配置</h4>
                                                {isUsed && <span className="text-xs text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded-full">特征使用中，不可编辑</span>}
                                            </div>
                                            <div className="space-y-3">
                                                {attributes.map(attr => (
                                                <div key={attr.id} className={`grid grid-cols-5 gap-x-4 items-center p-2 rounded-md ${isUsed ? 'bg-neutral-100' : 'bg-neutral-50/70'}`}>
                                                    <input type="text" value={attr.targetField} disabled={isUsed} onChange={e => updateAttribute(attr.id, 'targetField', e.target.value)} placeholder="属性名称" className="col-span-2 w-full bg-white border-neutral-300/80 rounded-md py-1.5 px-2 text-sm focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-neutral-200/60 disabled:cursor-not-allowed" />
                                                    <input type="text" readOnly value={attr.dataType} className="w-full bg-neutral-200/60 border-neutral-300/80 rounded-md py-1.5 px-2 text-sm text-neutral-500 cursor-not-allowed" />
                                                    <input type="text" readOnly value={attr.sourceField} className="col-span-2 w-full bg-neutral-200/60 border-neutral-300/80 rounded-md py-1.5 px-2 text-sm text-neutral-500 cursor-not-allowed" />
                                                </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div><h4 className="text-sm font-medium text-neutral-600 mb-1">数据过滤</h4><FilterGroupNode group={filterTree} onChange={setFilterTree} availableFields={availableFilterFields} isRoot /></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const FilterGroupNode: React.FC<{ group: FilterGroup, isRoot?: boolean, onChange: (newGroup: FilterGroup) => void, availableFields: string[] }> = ({ group, isRoot = false, onChange, availableFields }) => {
    const handleChildChange = (index: number, newChild: FilterGroup | FilterCondition) => onChange({ ...group, children: group.children.map((c, i) => i === index ? newChild : c) });
    const addCondition = () => onChange({ ...group, children: [...group.children, createFilterCondition()] });
    const addGroup = () => { const newGroup = createFilterGroup(); newGroup.children.push(createFilterCondition()); onChange({ ...group, children: [...group.children, newGroup] }); };
    const removeNode = (nodeId: number) => onChange({ ...group, children: group.children.filter(c => c.id !== nodeId) });
    const toggleConjunction = () => onChange({ ...group, conjunction: group.conjunction === 'AND' ? 'OR' : 'AND' });
    if (group.children.length === 0) {
      return (<button onClick={addCondition} className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg><span>添加过滤条件</span></button>);
    }
    return (<div className={`relative ${!isRoot ? 'pl-6' : ''}`}>{!isRoot && <div className="absolute left-2 top-4 bottom-4 w-px bg-neutral-300"></div>}<div className="space-y-2">{group.children.map((item, i) => (<React.Fragment key={item.id}>{i > 0 && (<div className={`flex items-center ${!isRoot ? 'pl-2' : 'ml-[-8px]'} relative h-6`}><div className="relative z-10 bg-white p-0.5"><div className={`inline-flex items-center text-xs font-semibold rounded-full p-0.5 ${group.conjunction === 'AND' ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-800'}`}><button onClick={toggleConjunction} className={`px-2 py-0.5 rounded-full ${group.conjunction === 'AND' ? 'bg-white shadow' : ''}`}>且</button><button onClick={toggleConjunction} className={`px-2 py-0.5 rounded-full ${group.conjunction === 'OR' ? 'bg-white shadow' : ''}`}>或</button></div></div></div>)}{item.type === 'group' ? (<div className="p-3 bg-neutral-100/80 border border-neutral-200/80 rounded-lg"><FilterGroupNode group={item} onChange={(newChild) => handleChildChange(i, newChild)} availableFields={availableFields} /></div>) : (<FilterConditionNode condition={item} onChange={(newChild) => handleChildChange(i, newChild)} onRemove={() => removeNode(item.id)} availableFields={availableFields} />)}</React.Fragment>))}<div className={`pt-2 flex items-center space-x-3 ${!isRoot ? 'pl-2' : ''}`}><button onClick={addCondition} className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg><span>添加条件</span></button><button onClick={addGroup} className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path fillRule="evenodd" d="M2 4.75A2.75 2.75 0 0 1 4.75 2h6.5A2.75 2.75 0 0 1 14 4.75v6.5A2.75 2.75 0 0 1 11.25 14h-6.5A2.75 2.75 0 0 1 2 11.25v-6.5ZM4.75 3.5a1.25 1.25 0 0 0-1.25 1.25v6.5a1.25 1.25 0 0 0 1.25 1.25h6.5a1.25 1.25 0 0 0 1.25-1.25v-6.5a1.25 1.25 0 0 0-1.25-1.25h-6.5Z" clipRule="evenodd" /></svg><span>添加分组</span></button></div></div></div>);
};

const FilterConditionNode: React.FC<{ condition: FilterCondition, onChange: (newCondition: FilterCondition) => void, onRemove: () => void, availableFields: string[] }> = ({ condition, onChange, onRemove, availableFields }) => {
    const handleUpdate = (field: keyof FilterCondition, value: any) => { const newCondition = { ...condition, [field]: value }; if(field === 'dataType') newCondition.operator = getOperatorsForType(value as DataType)[0]; onChange(newCondition); };
    return (<div className="flex items-center space-x-2"><select value={condition.property} onChange={(e) => handleUpdate('property', e.target.value)} className="flex-1 bg-white border-neutral-300/80 rounded-md py-2 px-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"><option value="" disabled>选择字段</option>{availableFields.map(f => <option key={f} value={f}>{f}</option>)}</select><select value={condition.operator} onChange={(e) => handleUpdate('operator', e.target.value)} className="w-32 bg-white border-neutral-300/80 rounded-md py-2 px-3 text-sm focus:ring-indigo-500 focus:border-indigo-500">{getOperatorsForType(condition.dataType).map(op => <option key={op} value={op}>{op}</option>)}</select><input type="text" placeholder="值" value={condition.value} onChange={(e) => handleUpdate('value', e.target.value)} className="flex-1 bg-white border-neutral-300/80 rounded-md py-2 px-3 text-sm focus:ring-indigo-500 focus:border-indigo-500" /><button onClick={onRemove} className="p-2 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-100/60 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M5 3.25V4H2.75a.75.75 0 0 0 0 1.5h.5v6.5A1.75 1.75 0 0 0 5 13.75h6a1.75 1.75 0 0 0 1.75-1.75V5.5h.5a.75.75 0 0 0 0-1.5H11v-.75A2.25 2.25 0 0 0 8.75 1h-1.5A2.25 2.25 0 0 0 5 3.25Zm2.25-.75a.75.75 0 0 0-.75.75V4h3v-.75a.75.75 0 0 0-.75-.75h-1.5Z" clipRule="evenodd" /></svg></button></div>);
};

export default FeatureSourceEditor;
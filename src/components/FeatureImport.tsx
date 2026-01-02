import React, { useState, useMemo, useEffect, useRef } from 'react';
import ToggleSwitch from './ToggleSwitch';

// --- Type Definitions ---
type DataSource = 'yuyan' | 'odps';
type DataType = '字符串' | '数值' | '布尔值' | '枚举';
type FilterOperator = '=' | '!=' | '>' | '<' | '>=' | '<=' | '包含' | '不包含' | '开头是' | '结尾是';

interface FilterCondition { id: number; type: 'condition'; dataType: DataType; isJson: boolean; property: string; operator: FilterOperator; value: string; }
interface FilterGroup { id: number; type: 'group'; conjunction: 'AND' | 'OR'; children: (FilterCondition | FilterGroup)[]; }
interface FeatureImportProps { onClose: () => void; }
interface FeatureAttribute { id: number; sourceField: string; targetField: string; dataType: DataType; enabled: boolean; }
interface YuyanMonitoringItemSelection { id: string; name: string; }
interface FeatureConfig {
    id: number;
    sourceMonitoringItemId?: string; 
    name: string; 
    type: '行为特征'; 
    description: string; 
    attributes: FeatureAttribute[]; 
    filterTree: FilterGroup; 
    selectedMessageTypes?: { id: string; name: string; }[];
}


// --- Mock Data & Helpers ---
const yuyanBizItems = [
    { id: 'item_1', name: '免息优先付款及花呗设首状态', messageTypes: [{id: 'msg_1_1', name: '花呗已设首'}, {id: 'msg_1_2', name: '已开启分期免息'}, {id: 'msg_1_3', name: '花呗未设首'}] },
    { id: 'item_2', name: '免息优先付款开通结果', messageTypes: [{id: 'msg_2_1', name: '开通成功'}, {id: 'msg_2_2', name: '开通失败'}] },
    { id: 'item_3', name: '渠道及组件类型', messageTypes: [{id: 'msg_3_1', name: '渠道A'}, {id: 'msg_3_2', name: '渠道B'}] }
];
const odpsMockColumns = ['user_id', 'event_time', 'event_type', 'page_url', 'spm_id', 'device_id', 'app_version', 'payload_json', 'c1', 'activity_id', 'device_model'];
const yuyanSourceFields = { user_id: 'user_id_source', behavior_time: 'event_time_source', behavior_name: 'event_name_source', app_id: 'app_id_source', page_path: 'page_url_source', page_name: 'page_name_source', page_spm: 'page_spm_source', click_spm: 'click_spm_source' };
const yuyanFixedAttributes: Omit<FeatureAttribute, 'id'>[] = [
    { sourceField: '来源渠道 (c1)', targetField: '来源渠道 (c1)', dataType: '枚举', enabled: true },
    { sourceField: '活动ID (activity_id)', targetField: '活动ID (activity_id)', dataType: '字符串', enabled: true },
    { sourceField: '设备型号 (device_model)', targetField: '设备型号', dataType: '字符串', enabled: true },
];
const requiredFields = [ { id: 'user_id', name: '用户 ID', description: '唯一标识用户的字段' }, { id: 'behavior_time', name: '行为发生时间', description: '用户行为发生时的精确时间戳' }, { id: 'behavior_name', name: '行为名称', description: '描述用户行为的事件名' }, { id: 'app_id', name: 'APP ID', description: '应用或产品的唯一标识符' }, { id: 'page_path', name: '页面路径（无参数）', description: '用户所在页面的路径，不包含查询参数' }, { id: 'page_name', name: '页面名称', description: '用户所在页面的可读名称' }, { id: 'page_spm', name: '页面SPM', description: '页面的Super Position Model，用于流量来源追踪' }, { id: 'click_spm', name: '点击SPM', description: '用户点击元素的Super Position Model' }, ];

let nextId = 0;
let nextFeatureConfigId = 0;
const createFilterCondition = (): FilterCondition => ({ id: nextId++, type: 'condition', dataType: '字符串', isJson: false, property: '', operator: '=', value: '' });
const createFilterGroup = (): FilterGroup => ({ id: nextId++, type: 'group', conjunction: 'AND', children: [] });
const createAttribute = (): FeatureAttribute => ({ id: nextId++, sourceField: '', targetField: '', dataType: '字符串', enabled: true });

const operatorMap: { [key in DataType]: FilterOperator[] } = { '字符串': ['=', '!=', '包含', '不包含', '开头是', '结尾是'], '枚举': ['=', '!=', '包含', '不包含'], '数值': ['=', '!=', '>', '<', '>=', '<='], '布尔值': ['=', '!='] };
const getOperatorsForType = (type: DataType): FilterOperator[] => operatorMap[type];

// --- Add Feature Modal ---
const AddFeatureModal = ({ monitoringItems, onClose, onCreate }: { monitoringItems: typeof yuyanBizItems, onClose: () => void, onCreate: (data: any) => void }) => {
    const [selectedItemId, setSelectedItemId] = useState<string>(monitoringItems[0]?.id || '');
    const [selectedMessages, setSelectedMessages] = useState<Map<string, string>>(new Map());
    const [featureName, setFeatureName] = useState('');
    const [newlyAddedFeatures, setNewlyAddedFeatures] = useState<string[]>([]);
    
    const currentItem = useMemo(() => monitoringItems.find(item => item.id === selectedItemId), [selectedItemId, monitoringItems]);

    // Auto-generate name based on selection, ONLY if user hasn't typed a custom one (or if it matches the pattern)
    // Simplified logic: Just auto-fill if empty or matches previous pattern
    useEffect(() => {
        if (currentItem) {
            const monitoringItemName = currentItem.name;
            if (selectedMessages.size > 0) {
                const messageNames = Array.from(selectedMessages.values()).join(' & ');
                // Simple heuristic: update name if it's empty or starts with monitoring item name
                setFeatureName(`${monitoringItemName} & ${messageNames}`);
            } else {
                setFeatureName(monitoringItemName);
            }
        }
    }, [selectedMessages, currentItem]);

    const handleMessageToggle = (msgId: string, msgName: string, isChecked: boolean) => {
        setSelectedMessages(prev => {
            const newMap = new Map(prev);
            if (isChecked) {
                newMap.set(msgId, msgName);
            } else {
                newMap.delete(msgId);
            }
            return newMap;
        });
    };

    const handleItemSelection = (itemId: string) => {
        if (itemId === selectedItemId) return;
        setSelectedItemId(itemId);
        setSelectedMessages(new Map());
    }

    const handleCreateClick = () => {
        if (!featureName.trim() || (currentItem && currentItem.messageTypes.length > 0 && selectedMessages.size === 0)) {
            alert('请为特征命名并至少选择一个消息类型。');
            return;
        }
        if (currentItem) {
            const nameToSave = featureName;
            onCreate({
                monitoringItemId: selectedItemId,
                monitoringItemName: currentItem.name,
                selectedMessages: Array.from(selectedMessages.entries()).map(([id, name]) => ({ id, name })),
                featureName: nameToSave,
            });
            setNewlyAddedFeatures(prev => [...prev, nameToSave]);
            
            // Reset for next entry
            setSelectedMessages(new Map());
            setFeatureName(''); // Clear name to allow next entry to generate fresh
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in-down" style={{animationDuration: '0.2s'}}>
            <div className="relative bg-white w-full max-w-4xl rounded-lg shadow-xl flex flex-col h-[80vh]">
                <header className="p-4 border-b border-neutral-200/80 flex justify-between items-center flex-shrink-0">
                    <h3 className="text-lg font-semibold text-neutral-800">从监控项新增特征</h3>
                    <button onClick={onClose} className="p-1.5 rounded-md hover:bg-neutral-200/60">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-neutral-500"><path d="M2.22 2.22a.75.75 0 0 1 1.06 0L8 6.94l4.72-4.72a.75.75 0 1 1 1.06 1.06L9.06 8l4.72 4.72a.75.75 0 1 1-1.06 1.06L8 9.06l-4.72 4.72a.75.75 0 0 1-1.06-1.06L6.94 8 2.22 3.28a.75.75 0 0 1 0-1.06Z" /></svg>
                    </button>
                </header>

                <div className="flex-1 flex overflow-hidden">
                    {/* Left Pane: Monitoring Items */}
                    <nav className="w-1/3 border-r border-neutral-200/80 flex flex-col bg-neutral-50/30 flex-shrink-0">
                        <div className="p-3 border-b border-neutral-200/80">
                            <h4 className="font-semibold text-neutral-800 px-2">监控项</h4>
                        </div>
                        <div className="flex-1 overflow-y-auto p-2 space-y-1">
                             {monitoringItems.map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => handleItemSelection(item.id)}
                                    className={`w-full text-left p-3 rounded-lg transition-colors text-sm ${
                                        selectedItemId === item.id 
                                        ? 'bg-indigo-50 text-indigo-800 font-semibold' 
                                        : 'text-neutral-700 hover:bg-neutral-200/50'
                                    }`}
                                >
                                    <span>{item.name}</span>
                                </button>
                            ))}
                        </div>
                    </nav>

                    {/* Right Pane: Configuration & History */}
                    <main className="flex-1 flex flex-col h-full overflow-hidden relative">
                        {/* Top: Scrollable Form Area */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {currentItem ? (
                                <>
                                    <div>
                                        <label className="block text-sm font-semibold text-neutral-700 mb-3">消息类型筛选 <span className="text-red-500">*</span></label>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {currentItem.messageTypes.map(msg => (
                                                <label
                                                    key={msg.id}
                                                    className={`relative flex items-center space-x-3 text-center px-4 py-3 border-2 rounded-lg transition-all duration-200 cursor-pointer ${
                                                        selectedMessages.has(msg.id)
                                                        ? 'border-indigo-500 bg-indigo-50/50' 
                                                        : 'bg-white border-neutral-300 hover:border-indigo-400'
                                                    }`}
                                                >
                                                    <input 
                                                        type="checkbox"
                                                        checked={selectedMessages.has(msg.id)}
                                                        onChange={(e) => handleMessageToggle(msg.id, msg.name, e.target.checked)}
                                                        className="h-4 w-4 rounded border-neutral-300 text-indigo-600 focus:ring-indigo-500"
                                                    />
                                                    <span className={`flex-1 text-sm text-left ${selectedMessages.has(msg.id) ? 'font-semibold text-indigo-800' : 'text-neutral-600'}`}>
                                                        {msg.name}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-neutral-700 mb-2">特征名称 <span className="text-red-500">*</span></label>
                                        <input 
                                            type="text" 
                                            value={featureName} 
                                            onChange={e => setFeatureName(e.target.value)} 
                                            className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                </>
                            ) : (
                                <div className="flex items-center justify-center h-full text-center text-neutral-400">
                                    <p>请先从左侧选择一个监控项</p>
                                </div>
                            )}
                        </div>

                        {/* Bottom: Fixed History Area (Visible only when items exist) */}
                        {newlyAddedFeatures.length > 0 && (
                            <div className="flex-shrink-0 p-6 bg-neutral-50 border-t border-neutral-200/80 max-h-[40%] overflow-y-auto">
                                <h4 className="text-sm font-bold text-neutral-800 mb-3">新增特征列表 ({newlyAddedFeatures.length})</h4>
                                <div className="space-y-2">
                                    {newlyAddedFeatures.map((name, index) => (
                                        <div key={index} className="flex items-start p-3 text-sm text-neutral-700 bg-white border border-neutral-200 rounded-lg shadow-sm">
                                            <div className="mt-0.5 mr-2 flex-shrink-0 text-green-500">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.35 2.35 4.493-6.74a.75.75 0 0 1 1.04-.207Z" clipRule="evenodd" /></svg>
                                            </div>
                                            <span className="break-words">{name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </main>
                </div>

                <footer className="p-4 border-t border-neutral-200/80 flex justify-end space-x-3 flex-shrink-0 bg-white rounded-b-lg z-10">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm">完成</button>
                    <button onClick={handleCreateClick} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-sm">连续新增</button>
                </footer>
            </div>
        </div>
    );
};


// --- Main Wizard Component ---
const FeatureImport: React.FC<FeatureImportProps> = ({ onClose }) => {
    const [step, setStep] = useState(1);
    const [dataSource, setDataSource] = useState<DataSource>('yuyan');
    
    // Step 1 State
    const [dataSourceName, setDataSourceName] = useState('');
    const [dataSourceDescription, setDataSourceDescription] = useState('');
    
    // Yuyan State
    const [yuyanId, setYuyanId] = useState('');
    const [appId, setAppId] = useState('');

    // ODPS State
    const [odpsProject, setOdpsProject] = useState('');
    const [odpsTable, setOdpsTable] = useState('');
    const [odpsMappings, setOdpsMappings] = useState<Record<string, string>>({});
    
    // Step 2 State
    const [featuresToConfigure, setFeaturesToConfigure] = useState<FeatureConfig[]>([]);
    const [currentFeatureIndex, setCurrentFeatureIndex] = useState(0);
    const [isAddFeatureModalOpen, setIsAddFeatureModalOpen] = useState(false);

    useEffect(() => { setAppId(yuyanId.trim() ? '56362812 (auto-filled)' : ''); }, [yuyanId]);

    const isYuyan = dataSource === 'yuyan';
    const totalSteps = 2;
    const stepLabels = ["数据源配置", "创建特征"];

    const handleNextStep = () => {
        if (step === 1) {
            if (!dataSourceName.trim()) {
                alert('请输入数据源名称');
                return;
            }
            if (isYuyan) {
                if (!yuyanId.trim()) {
                     alert('请输入雨燕 ID');
                     return;
                }
            } else { // ODPS
                if (!odpsProject.trim() || !odpsTable.trim()) {
                    alert('请输入 ODPS Project 和 Table');
                    return;
                }
            }

            let initialFeatures: FeatureConfig[] = [];
            if (!isYuyan) { // For ODPS, create one default feature to configure
                initialFeatures.push({ 
                    id: nextFeatureConfigId++, 
                    name: dataSourceName, 
                    type: '行为特征', 
                    description: dataSourceDescription, 
                    attributes: [], 
                    filterTree: createFilterGroup() 
                });
            }
            setFeaturesToConfigure(initialFeatures);
            setCurrentFeatureIndex(0);
            setStep(2);
        } 
    };

    const handlePrevStep = () => setStep(s => s - 1);

    const updateCurrentFeatureConfig = (newConfig: FeatureConfig) => {
        setFeaturesToConfigure(prev => prev.map((c, i) => i === currentFeatureIndex ? newConfig : c));
    };

    const handleCreateFeature = (newFeatureData: { monitoringItemId: string; monitoringItemName: string; selectedMessages: { id: string; name: string; }[]; featureName: string; }) => {
        const newConfig: FeatureConfig = {
            id: nextFeatureConfigId++,
            sourceMonitoringItemId: newFeatureData.monitoringItemId,
            name: newFeatureData.featureName,
            type: '行为特征',
            description: dataSourceDescription,
            attributes: yuyanFixedAttributes.map((attr) => ({ ...attr, id: nextId++ })),
            filterTree: createFilterGroup(),
            selectedMessageTypes: newFeatureData.selectedMessages
        };
        setFeaturesToConfigure(prev => {
            const newFeatures = [...prev, newConfig];
            setCurrentFeatureIndex(newFeatures.length - 1);
            return newFeatures;
        });
    };
    
    const handleConfirmImport = () => { 
        console.log('Importing features:', featuresToConfigure); 
        onClose(); 
    };

    return (
        <div className="p-8 h-full flex flex-col bg-neutral-50/70">
            <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <button onClick={step === 1 ? onClose : handlePrevStep} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-6 h-6 text-neutral-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                    </button>
                    <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">新增特征数据源</h1>
                </div>
                <div className="flex items-center space-x-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm">取消</button>
                    {step < totalSteps && <button onClick={handleNextStep} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-sm">下一步</button>}
                    {step === totalSteps && (
                        <button onClick={handleConfirmImport} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">完成</button>
                    )}
                </div>
            </header>
            
            <div className="flex-1 overflow-y-auto pr-4 -mr-4">
                <div className="max-w-7xl mx-auto">
                    <StepIndicator currentStep={step} labels={stepLabels} />
                    {step === 1 && <div className="max-w-5xl mx-auto"><Step1 {...{ dataSource, setDataSource, yuyanId, setYuyanId, appId, odpsProject, setOdpsProject, odpsTable, setOdpsTable, odpsMappings, setOdpsMappings, dataSourceName, setDataSourceName, dataSourceDescription, setDataSourceDescription }} /></div>}
                    {step === 2 && <FinalStepConfig {...{ dataSource, featuresToConfigure, currentFeatureIndex, setCurrentFeatureIndex, onConfigChange: updateCurrentFeatureConfig, odpsMappings, onAddFeature: () => setIsAddFeatureModalOpen(true) }} />}
                </div>
            </div>
             {isAddFeatureModalOpen && (
                <AddFeatureModal 
                    monitoringItems={yuyanBizItems}
                    onClose={() => setIsAddFeatureModalOpen(false)}
                    onCreate={handleCreateFeature}
                />
            )}
        </div>
    );
};

// --- Step Components ---

const StepIndicator = ({ currentStep, labels }: { currentStep: number, labels: string[] }) => (
    <div className="flex items-center mb-8 max-w-5xl mx-auto">
        {labels.map((label, index) => (
            <React.Fragment key={index}>
                <div className={`flex items-center space-x-2 ${currentStep >= index + 1 ? 'text-indigo-600' : 'text-neutral-400'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${currentStep >= index + 1 ? 'bg-indigo-600 text-white' : 'bg-neutral-200'}`}>{index + 1}</div>
                    <div><p className="font-semibold">{label}</p></div>
                </div>
                {index < labels.length - 1 && <div className="flex-1 h-px bg-neutral-200 mx-4"></div>}
            </React.Fragment>
        ))}
    </div>
);

const Step1 = (props: any) => {
    const { dataSource, setDataSource, yuyanId, setYuyanId, appId, odpsProject, setOdpsProject, odpsTable, setOdpsTable, odpsMappings, setOdpsMappings, dataSourceName, setDataSourceName, dataSourceDescription, setDataSourceDescription } = props;
    return (
        <div className="space-y-8">
             <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm">
                <div className="px-6 py-4 border-b border-neutral-200/80"><h2 className="text-base font-semibold text-neutral-900">数据源基本信息</h2></div>
                <div className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-neutral-600 mb-1">数据源名称 <span className="text-red-500">*</span></label>
                        <input type="text" value={dataSourceName} onChange={e => setDataSourceName(e.target.value)} placeholder="为这个数据源起一个可识别的名称" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-600 mb-1">数据源描述</label>
                        <textarea rows={2} value={dataSourceDescription} onChange={e => setDataSourceDescription(e.target.value)} className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="描述该数据源的用途、来源等..."></textarea>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div onClick={() => setDataSource('yuyan')} className={`p-4 border-2 rounded-lg cursor-pointer transition-all flex items-center space-x-4 ${dataSource === 'yuyan' ? 'border-indigo-500 bg-indigo-50/50' : 'border-neutral-200/80 hover:border-neutral-300'}`}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-cyan-500 flex-shrink-0"><path d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.647c1.295.742 1.295 2.545 0 3.286L7.279 20.99c-1.25.72-2.779-.217-2.779-1.643V5.653Z" /></svg><div><h3 className="font-semibold text-neutral-800">雨燕监控</h3><p className="text-sm text-neutral-500 mt-1">从内部监控平台“雨燕”导入数据，适用于大部分场景。</p></div></div>
                        <div onClick={() => setDataSource('odps')} className={`p-4 border-2 rounded-lg cursor-pointer transition-all flex items-center space-x-4 ${dataSource === 'odps' ? 'border-indigo-500 bg-indigo-50/50' : 'border-neutral-200/80 hover:border-neutral-300'}`}><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-8 h-8 text-neutral-500 flex-shrink-0"><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375" /></svg><div><h3 className="font-semibold text-neutral-800">ODPS</h3><p className="text-sm text-neutral-500 mt-1">从 ODPS 数据仓库导入数据表，适用于自定义数据源。</p></div></div>
                    </div>
                    <div>
                        {dataSource === 'yuyan' ? (
                            <div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-neutral-600 mb-1">雨燕 ID <span className="text-red-500">*</span></label><input type="text" placeholder="输入ID" value={yuyanId} onChange={(e) => setYuyanId(e.target.value)} className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" /></div><div><label className="block text-sm font-medium text-neutral-600 mb-1">APP ID</label><input type="text" value={appId} readOnly className="w-full bg-neutral-100/70 border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-500 focus:outline-none cursor-not-allowed" /></div></div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-neutral-600 mb-1">ODPS Project</label><input type="text" value={odpsProject} onChange={e => setOdpsProject(e.target.value)} placeholder="输入空间名" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" /></div><div><label className="block text-sm font-medium text-neutral-600 mb-1">ODPS Table</label><input type="text" value={odpsTable} onChange={e => setOdpsTable(e.target.value)} placeholder="输入表名" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" /></div></div>
                        )}
                    </div>
                </div>
            </div>
            
            <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm">
                <div className="px-6 py-4 border-b border-neutral-200/80"><h2 className="text-base font-semibold text-neutral-900">字段映射</h2></div>
                <div className="p-6"><div className="grid grid-cols-2 gap-8 mb-6"><h3 className="font-semibold text-neutral-800">目标字段</h3><h3 className="font-semibold text-neutral-800">源字段</h3></div><div className="space-y-4">{requiredFields.map(field => (<div key={field.id} className="grid grid-cols-2 gap-8 items-center"><div><label className="font-medium text-neutral-700">{field.name} <span className="text-red-500">*</span></label><p className="text-xs text-neutral-500">{field.description}</p></div>{dataSource === 'yuyan' ? <input type="text" readOnly value={yuyanSourceFields[field.id as keyof typeof yuyanSourceFields] || ''} className="w-full bg-neutral-100/70 border-neutral-300/80 rounded-md py-2 px-3 text-sm text-neutral-500 cursor-not-allowed focus:outline-none" /> : <select value={odpsMappings[field.id] || ''} onChange={e => setOdpsMappings((prev:any) => ({...prev, [field.id]: e.target.value}))} className="w-full bg-white border-neutral-300/80 rounded-md py-2 px-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"><option value="" disabled>-- 选择源字段 --</option>{odpsMockColumns.map(col => <option key={col} value={col}>{col}</option>)}</select>}</div>))}</div></div>
            </div>
        </div>
    );
};

const FinalStepConfig = ({ dataSource, featuresToConfigure, currentFeatureIndex, setCurrentFeatureIndex, onConfigChange, odpsMappings, onAddFeature }: any) => {
    const currentConfig = featuresToConfigure[currentFeatureIndex];
    const isYuyan = dataSource === 'yuyan';

    if (!isYuyan && featuresToConfigure.length > 0) {
        return (
            <div className="max-w-5xl mx-auto bg-white border border-neutral-200/80 rounded-lg shadow-sm p-6">
                <FeatureConfigurator {...{ dataSource, featureConfig: currentConfig, onConfigChange, odpsMappings }} />
            </div>
        );
    }
    
    return (
        <div className="grid grid-cols-12 gap-8 bg-white border border-neutral-200/80 rounded-lg shadow-sm p-6 min-h-[70vh]">
            <div className="col-span-3 border-r border-neutral-200/80 pr-6 flex flex-col">
                <h3 className="text-base font-semibold text-neutral-900 mb-4">已创建特征 ({featuresToConfigure.length})</h3>
                <div className="space-y-2 flex-1 overflow-y-auto">
                    {featuresToConfigure.map((feature: FeatureConfig, index: number) => (
                        <div 
                            key={feature.id}
                            onClick={() => setCurrentFeatureIndex(index)}
                            className={`w-full text-left p-3 rounded-lg transition-colors cursor-pointer ${currentFeatureIndex === index ? 'bg-indigo-50' : 'text-neutral-600 hover:bg-neutral-100/70'}`}
                        >
                            <p className={`font-medium text-sm ${currentFeatureIndex === index ? 'text-indigo-700' : 'text-neutral-700'}`}>
                                {feature.name}
                            </p>
                            {feature.selectedMessageTypes && feature.selectedMessageTypes.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1">
                                    {feature.selectedMessageTypes.map(msg => (
                                    <span key={msg.id} className="text-xs bg-white text-neutral-600 px-1.5 py-0.5 rounded-md border border-neutral-200">
                                        {msg.name}
                                    </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                <button onClick={onAddFeature} className="mt-4 w-full text-center py-2 border-2 border-dashed border-neutral-300/80 rounded-lg text-neutral-500 hover:border-indigo-500 hover:text-indigo-500 transition-colors flex items-center justify-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg>
                    <span className="font-semibold text-sm">新增特征</span>
                </button>
            </div>
            <div className="col-span-9">
                {currentConfig ? (
                    <FeatureConfigurator {...{ dataSource, featureConfig: currentConfig, onConfigChange, odpsMappings }} />
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center text-neutral-400">
                       <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-12 h-12 text-neutral-300 mb-4"><path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.471-2.471a.563.563 0 0 1 .801 0l3.733 3.733a.563.563 0 0 1 0 .801l-2.471 2.471M11.42 15.17 1.651 25.041a.563.563 0 0 1-.801 0l-3.733-3.733a.563.563 0 0 1 0-.801L6.42 5.093a.563.563 0 0 1 .801 0l2.471 2.471m0 0a.563.563 0 0 0 0-.801L8.849 5.093a.563.563 0 0 0-.801 0L1.65 11.488a.563.563 0 0 0 0 .801l3.733 3.733a.563.563 0 0 0 .801 0l2.471-2.471m-4.5-5.653 2.24-2.24a.563.563 0 0 1 .801 0l3.733 3.733a.563.563 0 0 1 0 .801l-2.24 2.24m-1.772-1.772a.563.563 0 0 0 0-.801L5.922 6.343a.563.563 0 0 0-.801 0L2.88 9.586a.563.563 0 0 0 0 .801l2.24 2.24a.563.563 0 0 0 .801 0l-2.24-2.24Z" /></svg>
                       <h3 className="text-lg font-semibold text-neutral-800">创建您的第一个特征</h3>
                       <p className="text-neutral-500 mt-1">点击左侧的“新增特征”按钮开始配置。</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const FeatureConfigurator = ({ dataSource, featureConfig, onConfigChange, odpsMappings }: { dataSource: DataSource, featureConfig: FeatureConfig, onConfigChange: (newConfig: FeatureConfig) => void, odpsMappings: any }) => {
    const { name, description, attributes, filterTree } = featureConfig;

    const updateField = (field: keyof FeatureConfig, value: any) => {
        onConfigChange({ ...featureConfig, [field]: value });
    };

    const updateAttribute = (id: number, field: keyof FeatureAttribute, value: string | boolean) => {
        const newAttributes = attributes.map(a => a.id === id ? { ...a, [field]: value } : a);
        updateField('attributes', newAttributes);
    };

    const addAttribute = () => updateField('attributes', [...attributes, createAttribute()]);
    const removeAttribute = (id: number) => updateField('attributes', attributes.filter(a => a.id !== id));

    const availableFilterFields = useMemo(() => {
        const mappedFields = Object.values(odpsMappings);
        const attributeFields = attributes.map(a => a.sourceField).filter(Boolean);
        return [...new Set([...mappedFields, ...attributeFields])] as string[];
    }, [attributes, odpsMappings]);

    const isYuyan = dataSource === 'yuyan';

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="space-y-4">
                <div><label className="block text-sm font-medium text-neutral-600 mb-1">特征名称 <span className="text-red-500">*</span></label><input type="text" value={name} onChange={e => updateField('name', e.target.value)} className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" /></div>
                <div><label className="block text-sm font-medium text-neutral-600 mb-1">特征描述</label><textarea rows={2} value={description} onChange={e => updateField('description', e.target.value)} className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea></div>
            </div>

            <div className="space-y-4">
                <h3 className="text-sm font-semibold text-neutral-900">属性配置</h3>
                <div className="grid grid-cols-4 gap-x-4 mb-2 text-xs font-medium text-neutral-500"><div className="col-span-2">源字段</div><div>目标字段</div></div>
                <div className="space-y-2">
                    {attributes.map(attr => (
                        <div key={attr.id} className={`grid grid-cols-4 gap-x-4 items-center transition-opacity ${!attr.enabled ? 'opacity-40' : ''}`}>
                            <div className="col-span-2"><input type="text" value={attr.sourceField} onChange={e => isYuyan ? null : updateAttribute(attr.id, 'sourceField', e.target.value)} readOnly={isYuyan} disabled={!attr.enabled} className={`w-full bg-white border-neutral-300/80 rounded-md py-1.5 px-2 text-sm focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-neutral-100 disabled:cursor-not-allowed ${isYuyan ? 'bg-neutral-100 cursor-not-allowed' : ''}`} /></div>
                            <div><input type="text" value={attr.targetField} onChange={e => isYuyan ? null : updateAttribute(attr.id, 'targetField', e.target.value)} readOnly={isYuyan} disabled={!attr.enabled} className={`w-full bg-white border-neutral-300/80 rounded-md py-1.5 px-2 text-sm focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-neutral-100 disabled:cursor-not-allowed ${isYuyan ? 'bg-neutral-100 cursor-not-allowed' : ''}`} /></div>
                            <div className="flex items-center space-x-2"><ToggleSwitch enabled={attr.enabled} onChange={enabled => updateAttribute(attr.id, 'enabled', enabled)} />{!isYuyan && <button onClick={() => removeAttribute(attr.id)} className="p-1 rounded-full text-neutral-400 hover:bg-red-100 hover:text-red-600"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M2.22 2.22a.75.75 0 0 1 1.06 0L8 6.94l4.72-4.72a.75.75 0 1 1 1.06 1.06L9.06 8l4.72 4.72a.75.75 0 1 1-1.06-1.06L8 9.06l-4.72 4.72a.75.75 0 0 1-1.06-1.06L6.94 8 2.22 3.28a.75.75 0 0 1 0-1.06Z" /></svg></button>}</div>
                        </div>
                    ))}
                    {!isYuyan && (<button onClick={addAttribute} className="text-xs font-medium text-indigo-600 hover:text-indigo-800">+ 添加属性</button>)}
                </div>
            </div>
            
            <div className="space-y-4 flex-1 flex flex-col">
                <h3 className="text-sm font-semibold text-neutral-900">数据过滤</h3>
                <div className="flex-1 rounded-lg bg-neutral-50/70 p-4 border border-neutral-200/80"><FilterGroupNode group={filterTree} onChange={newTree => updateField('filterTree', newTree)} availableFields={availableFilterFields} isRoot /></div>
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
    return (<div className={`relative ${!isRoot ? 'pl-6' : ''}`}>{!isRoot && <div className="absolute left-2 top-4 bottom-4 w-px bg-neutral-300"></div>}<div className="space-y-2">{group.children.map((item, i) => (<React.Fragment key={item.id}>{i > 0 && (<div className={`flex items-center ${!isRoot ? 'pl-2' : 'ml-[-8px]'} relative h-6`}><div className="relative z-10 bg-neutral-50/70 p-0.5"><div className={`inline-flex items-center text-xs font-semibold rounded-full p-0.5 ${group.conjunction === 'AND' ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-800'}`}><button onClick={toggleConjunction} className={`px-2 py-0.5 rounded-full ${group.conjunction === 'AND' ? 'bg-white shadow' : ''}`}>且</button><button onClick={toggleConjunction} className={`px-2 py-0.5 rounded-full ${group.conjunction === 'OR' ? 'bg-white shadow' : ''}`}>或</button></div></div></div>)}{item.type === 'group' ? (<div className="p-3 bg-neutral-100/80 border border-neutral-200/80 rounded-lg"><FilterGroupNode group={item} onChange={(newChild) => handleChildChange(i, newChild)} availableFields={availableFields} /></div>) : (<FilterConditionNode condition={item} onChange={(newChild) => handleChildChange(i, newChild)} onRemove={() => removeNode(item.id)} availableFields={availableFields} />)}</React.Fragment>))}<div className={`pt-2 flex items-center space-x-3 ${!isRoot ? 'pl-2' : ''}`}><button onClick={addCondition} className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg><span>添加条件</span></button><button onClick={addGroup} className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path fillRule="evenodd" d="M2 4.75A2.75 2.75 0 0 1 4.75 2h6.5A2.75 2.75 0 0 1 14 4.75v6.5A2.75 2.75 0 0 1 11.25 14h-6.5A2.75 2.75 0 0 1 2 11.25v-6.5ZM4.75 3.5a1.25 1.25 0 0 0-1.25 1.25v6.5a1.25 1.25 0 0 0 1.25 1.25h6.5a1.25 1.25 0 0 0 1.25-1.25v-6.5a1.25 1.25 0 0 0-1.25-1.25h-6.5Z" clipRule="evenodd" /></svg><span>添加分组</span></button></div></div></div>);
};

const FilterConditionNode: React.FC<{ condition: FilterCondition, onChange: (newCondition: FilterCondition) => void, onRemove: () => void, availableFields: string[] }> = ({ condition, onChange, onRemove, availableFields }) => {
    const handleUpdate = (field: keyof FilterCondition, value: any) => { const newCondition = { ...condition, [field]: value }; if(field === 'dataType') newCondition.operator = getOperatorsForType(value as DataType)[0]; onChange(newCondition); };
    return (<div className="flex items-center space-x-2"><select value={condition.property} onChange={(e) => handleUpdate('property', e.target.value)} className="flex-1 bg-white border-neutral-300/80 rounded-md py-2 px-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"><option value="" disabled>选择字段</option>{availableFields.map(f => <option key={f} value={f}>{f}</option>)}</select><select value={condition.operator} onChange={(e) => handleUpdate('operator', e.target.value)} className="w-32 bg-white border-neutral-300/80 rounded-md py-2 px-3 text-sm focus:ring-indigo-500 focus:border-indigo-500">{getOperatorsForType(condition.dataType).map(op => <option key={op} value={op}>{op}</option>)}</select><input type="text" placeholder="值" value={condition.value} onChange={(e) => handleUpdate('value', e.target.value)} className="flex-1 bg-white border-neutral-300/80 rounded-md py-2 px-3 text-sm focus:ring-indigo-500 focus:border-indigo-500" /><button onClick={onRemove} className="p-2 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-100/60 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M5 3.25V4H2.75a.75.75 0 0 0 0 1.5h.5v6.5A1.75 1.75 0 0 0 5 13.75h6a1.75 1.75 0 0 0 1.75-1.75V5.5h.5a.75.75 0 0 0 0-1.5H11v-.75A2.25 2.25 0 0 0 8.75 1h-1.5A2.25 2.25 0 0 0 5 3.25Zm2.25-.75a.75.75 0 0 0-.75.75V4h3v-.75a.75.75 0 0 0-.75-.75h-1.5Z" clipRule="evenodd" /></svg></button></div>);
};

export default FeatureImport;
import React, { useState, useMemo, useEffect } from 'react';
import { Punishment, Issue, issues } from '../services/data';
import PunishmentCardPreview from './PunishmentCardPreview';
import ToggleSwitch from './ToggleSwitch';

interface PunishmentEditorProps {
    punishment: Punishment | null;
    onClose: () => void;
}

const PunishmentEditor: React.FC<PunishmentEditorProps> = ({ punishment, onClose }) => {
    const isEditing = !!punishment;
    
    // Base punishment fields
    const [target, setTarget] = useState(punishment?.target || '');
    const [type, setType] = useState<Punishment['type']>(punishment?.type || '邮件通报');
    const [details, setDetails] = useState(punishment?.details || '');
    const [executionDate, setExecutionDate] = useState(punishment?.executionDate || '');
    const [selectedIssues, setSelectedIssues] = useState<Issue[]>(() => {
        if (!punishment) return [];
        return issues.filter(issue => punishment.issueIds.includes(issue.id));
    });

    // Card related fields state
    const [sendCard, setSendCard] = useState(punishment?.sendCard || false);
    const [cardTitle, setCardTitle] = useState(punishment?.cardTitle || '');
    const [cardDescription, setCardDescription] = useState(punishment?.cardDescription || '');
    const [cardIssueEventTime, setCardIssueEventTime] = useState(punishment?.cardIssueEventTime || '');
    const [cardMessageId, setCardMessageId] = useState(punishment?.cardMessageId || '');
    const [cardContentTitle, setCardContentTitle] = useState(punishment?.cardContentTitle || '');
    const [cardIssueDescription, setCardIssueDescription] = useState(punishment?.cardIssueDescription || '');
    const [cardUserVoice, setCardUserVoice] = useState(punishment?.cardUserVoice || '');
    const [cardScreenshotUrl, setCardScreenshotUrl] = useState(punishment?.cardScreenshotUrl || '');
    const [cardResponsibilityOwner, setCardResponsibilityOwner] = useState(punishment?.cardResponsibilityOwner || '');
    const [cardResponsibilityAnalysis, setCardResponsibilityAnalysis] = useState(punishment?.cardResponsibilityAnalysis || '');
    const [cardCurrentProgress, setCardCurrentProgress] = useState(punishment?.cardCurrentProgress || '');
    const [cardDetailedProgress, setCardDetailedProgress] = useState(punishment?.cardDetailedProgress || '');
    const [cardButtonText, setCardButtonText] = useState(punishment?.cardButtonText || '');
    
    // Issue selection modal state
    const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
    const [tempSelectedIssues, setTempSelectedIssues] = useState<Set<string>>(new Set());
    const [issueSearchTerm, setIssueSearchTerm] = useState('');

    useEffect(() => {
        // Only auto-populate from the selected issue if we are creating a *new* punishment.
        // This prevents overwriting manually saved data when editing an existing punishment.
        if (!isEditing && selectedIssues.length > 0) {
            const primaryIssue = selectedIssues[0];
            setCardTitle(`【${primaryIssue.application.name}】端体验违规处罚通知`);
            setCardDescription('芝麻信用 新增原则性问题违规1例，将纳入本月端体验月报通报处罚，2025年Q4首次，未触发流量处罚。请确认知晓，并带回至所属团队。如需调整文案或其他问题请群内沟通。\n规则详情：[支付金融域体验管控规则](https://example.com)');
            setCardIssueEventTime(primaryIssue.issueEventTime || '');
            setCardMessageId('XXXXXXXXXX'); // Default value for new card
            setCardContentTitle(`${primaryIssue.application.name}-消息-投承不一致`);
            setCardIssueDescription(primaryIssue.description);
            setCardUserVoice(primaryIssue.userVoice || '');
            setCardScreenshotUrl(primaryIssue.screenshotUrl || '');
            setCardResponsibilityOwner(primaryIssue.application.name);
            setCardResponsibilityAnalysis(primaryIssue.responsibilityAnalysis || '');
            setCardCurrentProgress(primaryIssue.disposalProgress || '');
            setCardDetailedProgress(primaryIssue.detailedDisposalProgress || '');
            setCardButtonText('确认知晓'); // Default value for new card
        }
    }, [selectedIssues, isEditing]);


    const openIssueModal = () => {
        setTempSelectedIssues(new Set(selectedIssues.map(i => i.id)));
        setIssueSearchTerm('');
        setIsIssueModalOpen(true);
    };

    const handleTempIssueSelection = (issueId: string, isChecked: boolean) => {
        setTempSelectedIssues(prev => {
            const newSet = new Set(prev);
            if (isChecked) newSet.add(issueId);
            else newSet.delete(issueId);
            return newSet;
        });
    };
    
    const confirmIssueSelection = () => {
        setSelectedIssues(issues.filter(i => tempSelectedIssues.has(i.id)));
        setIsIssueModalOpen(false);
    };

    const removeSelectedIssue = (issueId: string) => {
        setSelectedIssues(prev => prev.filter(i => i.id !== issueId));
    };

    const filteredModalIssues = useMemo(() =>
        issues.filter(issue => 
            issue.description.toLowerCase().includes(issueSearchTerm.toLowerCase()) ||
            issue.id.toLowerCase().includes(issueSearchTerm.toLowerCase())
        ), [issueSearchTerm]);
    
    const cardData = {
        cardTitle, cardDescription, issueEventTime: cardIssueEventTime, messageId: cardMessageId, contentTitle: cardContentTitle,
        issueDescription: cardIssueDescription, userVoice: cardUserVoice, screenshotUrl: cardScreenshotUrl,
        responsibilityOwner: cardResponsibilityOwner, responsibilityAnalysis: cardResponsibilityAnalysis,
        currentProgress: cardCurrentProgress, detailedProgress: cardDetailedProgress, buttonText: cardButtonText,
    };

    const inputFieldClass = "w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500";

    return (
        <>
            <div className="p-8 h-full flex flex-col bg-neutral-50/70">
                <header className="flex-shrink-0 mb-6 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-6 h-6 text-neutral-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                        </button>
                        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">{isEditing ? '处罚详情' : '新建处罚'}</h1>
                    </div>
                    <div className="flex items-center space-x-3">
                        <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm">取消</button>
                        <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20">{isEditing ? '保存更改' : '创建处罚'}</button>
                    </div>
                </header>

                <div className={`flex-1 overflow-y-auto pr-4 -mr-4 ${sendCard ? 'grid grid-cols-2 gap-8' : ''}`}>
                    {/* Editor Column */}
                    <div className={`space-y-6 ${!sendCard ? 'max-w-3xl mx-auto' : ''}`}>
                        <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-neutral-600 mb-1">处罚对象 <span className="text-red-500">*</span></label>
                                <input type="text" value={target} onChange={e => setTarget(e.target.value)} placeholder="例如：医疗健康主页-业务团队 或 负责人姓名" className={inputFieldClass} />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-neutral-600 mb-2">关联问题 <span className="text-red-500">*</span></label>
                                <div className="space-y-2">
                                    {selectedIssues.map(issue => (
                                        <div key={issue.id} className="flex items-center space-x-3 p-2 bg-neutral-50/70 border rounded-lg text-sm">
                                            <p className="flex-1 text-neutral-800 truncate" title={issue.description}>{issue.description}</p>
                                            <button onClick={() => removeSelectedIssue(issue.id)} className="p-1 rounded-full text-neutral-400 hover:text-red-600 hover:bg-red-100 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M2.22 2.22a.75.75 0 0 1 1.06 0L8 6.94l4.72-4.72a.75.75 0 1 1 1.06 1.06L9.06 8l4.72 4.72a.75.75 0 1 1-1.06 1.06L8 9.06l-4.72 4.72a.75.75 0 0 1-1.06-1.06L6.94 8 2.22 3.28a.75.75 0 0 1 0-1.06Z" /></svg></button>
                                        </div>
                                    ))}
                                    <button onClick={openIssueModal} className="w-full text-center py-2 border-2 border-dashed border-neutral-300/80 rounded-lg text-neutral-500 hover:border-indigo-500 hover:text-indigo-500 transition-colors flex items-center justify-center space-x-2">
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" /></svg>
                                        <span className="font-semibold text-sm">关联体验问题</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-white border border-neutral-200/80 rounded-lg shadow-sm p-6 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-neutral-900">推送处罚卡片</h3>
                                <ToggleSwitch enabled={sendCard} onChange={setSendCard} />
                            </div>
                            {sendCard && (
                                <div className="space-y-6 pt-4 border-t border-neutral-200/80">
                                    <div className="space-y-4">
                                        <div><label className="block text-sm font-medium text-neutral-600 mb-1">标题</label><input type="text" value={cardTitle} onChange={e => setCardTitle(e.target.value)} className={inputFieldClass} /></div>
                                        <div><label className="block text-sm font-medium text-neutral-600 mb-1">说明</label><textarea rows={4} value={cardDescription} onChange={e => setCardDescription(e.target.value)} className={inputFieldClass}></textarea></div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div><label className="block text-sm font-medium text-neutral-600 mb-1">问题发生时间</label><input type="text" value={cardIssueEventTime} onChange={e => setCardIssueEventTime(e.target.value)} className={inputFieldClass} /></div>
                                            <div><label className="block text-sm font-medium text-neutral-600 mb-1">消息id</label><input type="text" value={cardMessageId} onChange={e => setCardMessageId(e.target.value)} className={inputFieldClass} /></div>
                                        </div>
                                    </div>
                                    <div className="space-y-4"><h4 className="font-medium text-neutral-800 border-b border-neutral-200/80 pb-2">通报内容</h4>
                                        <div><label className="block text-sm font-medium text-neutral-600 mb-1">标题</label><input type="text" value={cardContentTitle} onChange={e => setCardContentTitle(e.target.value)} className={inputFieldClass} /></div>
                                        <div><label className="block text-sm font-medium text-neutral-600 mb-1">问题描述</label><textarea rows={3} value={cardIssueDescription} onChange={e => setCardIssueDescription(e.target.value)} className={inputFieldClass}></textarea></div>
                                        <div><label className="block text-sm font-medium text-neutral-600 mb-1">用户原声</label><textarea rows={2} value={cardUserVoice} onChange={e => setCardUserVoice(e.target.value)} className={inputFieldClass}></textarea></div>
                                    </div>
                                    <div className="space-y-4"><h4 className="font-medium text-neutral-800 border-b border-neutral-200/80 pb-2">责任归属与研判</h4>
                                        <div><label className="block text-sm font-medium text-neutral-600 mb-1">责任归属</label><input type="text" value={cardResponsibilityOwner} onChange={e => setCardResponsibilityOwner(e.target.value)} className={inputFieldClass} /></div>
                                        <div><label className="block text-sm font-medium text-neutral-600 mb-1">责任研判</label><textarea rows={2} value={cardResponsibilityAnalysis} onChange={e => setCardResponsibilityAnalysis(e.target.value)} className={inputFieldClass}></textarea></div>
                                    </div>
                                    <div className="space-y-4"><h4 className="font-medium text-neutral-800 border-b border-neutral-200/80 pb-2">处置进展</h4>
                                        <div><label className="block text-sm font-medium text-neutral-600 mb-1">处置进展</label><input type="text" value={cardCurrentProgress} onChange={e => setCardCurrentProgress(e.target.value)} className={inputFieldClass} /></div>
                                        <div><label className="block text-sm font-medium text-neutral-600 mb-1">详细处置进展</label><textarea rows={2} value={cardDetailedProgress} onChange={e => setCardDetailedProgress(e.target.value)} className={inputFieldClass}></textarea></div>
                                    </div>
                                    <div className="space-y-4"><h4 className="font-medium text-neutral-800 border-b border-neutral-200/80 pb-2">按钮</h4>
                                        <div><label className="block text-sm font-medium text-neutral-600 mb-1">按钮文案</label><input type="text" value={cardButtonText} onChange={e => setCardButtonText(e.target.value)} className={inputFieldClass} /></div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                
                {/* Right Column: Preview */}
                {sendCard && (
                    <div className="h-full">
                       <div className="sticky top-6">
                             <h3 className="text-lg font-semibold text-neutral-900 mb-4">卡片预览</h3>
                             <PunishmentCardPreview data={cardData} />
                        </div>
                    </div>
                )}
            </div>

            {isIssueModalOpen && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="relative bg-white w-full max-w-2xl rounded-lg shadow-xl flex flex-col max-h-[80vh]">
                        <header className="p-4 border-b border-neutral-200/80 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-neutral-800">关联体验问题</h3>
                            <button onClick={() => setIsIssueModalOpen(false)} className="p-1.5 rounded-md hover:bg-neutral-200/60 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-neutral-500"><path d="M2.22 2.22a.75.75 0 0 1 1.06 0L8 6.94l4.72-4.72a.75.75 0 1 1 1.06 1.06L9.06 8l4.72 4.72a.75.75 0 1 1-1.06 1.06L8 9.06l-4.72 4.72a.75.75 0 0 1-1.06-1.06L6.94 8 2.22 3.28a.75.75 0 0 1 0-1.06Z" /></svg>
                            </button>
                        </header>
                        <div className="p-4">
                             <input type="text" placeholder="搜索问题描述或ID..." className="w-full bg-neutral-100 border-transparent rounded-md py-2 px-3 pl-9 text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white" value={issueSearchTerm} onChange={(e) => setIssueSearchTerm(e.target.value)} />
                        </div>
                        <div className="flex-1 overflow-y-auto px-4 pb-4">
                           <div className="space-y-2">
                            {filteredModalIssues.map(issue => (
                                <label key={issue.id} className="flex items-start p-3 rounded-lg hover:bg-neutral-100/70 transition-colors cursor-pointer border border-transparent has-[:checked]:bg-indigo-50/80 has-[:checked]:border-indigo-200">
                                    <input type="checkbox" className="h-4 w-4 rounded border-neutral-300 text-indigo-600 focus:ring-indigo-500 mt-0.5" checked={tempSelectedIssues.has(issue.id)} onChange={(e) => handleTempIssueSelection(issue.id, e.target.checked)} />
                                    <div className="ml-3 text-sm">
                                        <p className="font-medium text-neutral-800">{issue.description}</p>
                                        <p className="text-neutral-500 text-xs">ID: {issue.id} | 等级: {issue.severity}</p>
                                    </div>
                                </label>
                            ))}
                           </div>
                        </div>
                        <footer className="p-4 border-t border-neutral-200/80 flex justify-end space-x-3 bg-neutral-50/70 rounded-b-lg">
                            <button onClick={() => setIsIssueModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm">取消</button>
                            <button onClick={confirmIssueSelection} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-sm">{`确认关联 (${tempSelectedIssues.size})`}</button>
                        </footer>
                    </div>
                </div>
            )}
        </>
    );
};

export default PunishmentEditor;
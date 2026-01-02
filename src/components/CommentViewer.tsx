import React, { useState, useEffect } from 'react';
import { pageComments, PageKey, updatePageComment } from '../comments.data';
import { changelogData } from '../changelog.data';

interface CommentViewerProps {
    pageId: PageKey;
    onClose: () => void;
}

const CommentViewer: React.FC<CommentViewerProps> = ({ pageId, onClose }) => {
    const [activeTab, setActiveTab] = useState<'logic' | 'history'>('logic');
    const [isEditing, setIsEditing] = useState(false);
    const [editedContent, setEditedContent] = useState('');
    const [newNote, setNewNote] = useState('');

    const originalComment = pageComments[pageId] || '暂无此页面的注释内容。';
    const changelog = changelogData[pageId] || [];

    useEffect(() => {
        setEditedContent(originalComment);
        // Reset state when the page context changes
        setIsEditing(false);
        setNewNote('');
        setActiveTab('logic');
    }, [pageId, originalComment]);

    const handleSave = () => {
        const trimmedNewNote = newNote.trim();
        const finalContent = editedContent.trim() + (trimmedNewNote ? `\n\n---\n\n${trimmedNewNote}` : '');
        
        updatePageComment(pageId, finalContent);
        setEditedContent(finalContent);
        setNewNote('');
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditedContent(originalComment);
        setNewNote('');
        setIsEditing(false);
    };

    return (
        <div className="w-1/3 flex-shrink-0 bg-white border-l border-neutral-200/80 flex flex-col h-full animate-fade-in-down" style={{animationDuration: '0.3s'}}>
            <header className="p-4 border-b border-neutral-200/80 flex justify-between items-center sticky top-0 bg-white/80 backdrop-blur-sm z-10 flex-shrink-0">
                <h3 className="text-lg font-bold text-neutral-800 tracking-tight flex items-center space-x-3">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6 text-indigo-600">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                    </svg>
                    <span>页面上下文</span>
                </h3>
                <div className="flex items-center space-x-2">
                    {activeTab === 'logic' && !isEditing && (
                        <button onClick={() => setIsEditing(true)} title="编辑" className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-200/60 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M13.488 2.513a1.75 1.75 0 0 0-2.475 0L3 10.536V13h2.464L13.488 4.988a1.75 1.75 0 0 0 0-2.474Z" /><path d="M14.24 5.732 10.268 1.76a.75.75 0 0 0-1.06 1.06L12.939 6.56a.25.25 0 0 1 0 .354l-.353.353a.75.75 0 0 0 1.06 1.06l.354-.353a1.75 1.75 0 0 0 0-2.475Z" /></svg>
                        </button>
                    )}
                    <button onClick={onClose} title="关闭面板" className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-200/60 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M10.28 4.22a.75.75 0 0 1 0 1.06L7.56 8l2.72 2.72a.75.75 0 1 1-1.06 1.06L6.5 9.06l-2.72 2.72a.75.75 0 0 1-1.06-1.06L5.44 8 2.72 5.28a.75.75 0 0 1 1.06-1.06L6.5 6.94l2.72-2.72a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" /></svg>
                    </button>
                </div>
            </header>

            <div className="px-6 border-b border-neutral-200/80 flex-shrink-0">
                <div className="flex items-center space-x-4 -mb-px">
                    <button onClick={() => setActiveTab('logic')} className={`py-3 text-sm font-semibold border-b-2 ${activeTab === 'logic' ? 'text-indigo-600 border-indigo-600' : 'text-neutral-500 border-transparent hover:text-neutral-800'}`}>产品逻辑</button>
                    <button onClick={() => setActiveTab('history')} className={`py-3 text-sm font-semibold border-b-2 ${activeTab === 'history' ? 'text-indigo-600 border-indigo-600' : 'text-neutral-500 border-transparent hover:text-neutral-800'}`}>变更记录</button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {activeTab === 'logic' ? (
                    <div className="p-6">
                        {isEditing ? (
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-600 mb-1">编辑注释</label>
                                    <textarea 
                                        value={editedContent}
                                        onChange={(e) => setEditedContent(e.target.value)}
                                        className="w-full min-h-[40vh] bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-600 mb-1">新增一段注释</label>
                                    <textarea 
                                        value={newNote}
                                        onChange={(e) => setNewNote(e.target.value)}
                                        placeholder="在此处添加新的内容..."
                                        className="w-full min-h-[15vh] bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                                    />
                                </div>
                            </div>
                        ) : (
                            <pre className="whitespace-pre-wrap font-sans text-neutral-700 leading-relaxed text-sm">
                                {editedContent.trim()}
                            </pre>
                        )}
                    </div>
                ) : (
                    <div className="p-6">
                         {changelog.length > 0 ? (
                            <div className="relative border-l-2 border-neutral-200/80 ml-2 space-y-8">
                                {changelog.map((change, index) => (
                                    <div key={index} className="relative pl-8">
                                        <div className="absolute -left-[7px] top-1 flex h-3 w-3 items-center justify-center rounded-full bg-indigo-200 ring-4 ring-white">
                                            <div className="h-1.5 w-1.5 rounded-full bg-indigo-600"></div>
                                        </div>
                                        <p className="text-xs font-semibold text-neutral-500">{change.timestamp}</p>
                                        <p className="mt-2 text-sm text-neutral-700 whitespace-pre-wrap bg-neutral-50/70 p-3 rounded-md border border-neutral-200/60">{change.description}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-10 text-neutral-400 text-sm">
                                <p>此页面暂无变更记录。</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
            
            {isEditing && activeTab === 'logic' && (
                <div className="p-4 border-t border-neutral-200/80 bg-white/80 backdrop-blur-sm flex-shrink-0 flex justify-end space-x-3">
                    <button onClick={handleCancel} className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm">取消</button>
                    <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-sm">保存</button>
                </div>
            )}
        </div>
    );
};

export default CommentViewer;

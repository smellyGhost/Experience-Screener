import React, { useState, useRef, useEffect } from 'react';
import { Issue, SessionEvent } from '../services/data';

// Mock data for new sections
const consoleLogs = [
  { level: 'info', message: 'User authenticated successfully', timestamp: 2.5 },
  { level: 'info', message: 'Navigating to product page id: 123', timestamp: 11.8 },
  { level: 'warn', message: 'Image failed to load: /images/promo-banner.png', timestamp: 12.1 },
  { level: 'info', message: 'Adding item to cart: SKU-456', timestamp: 20.9 },
  { level: 'error', message: 'Uncaught TypeError: Cannot read properties of null (reading \'applyCode\')', file: 'checkout.js:152', timestamp: 41.5 },
];

const networkRequests = [
  { method: 'GET', url: '/api/v1/session/init', status: 200, time: '150ms', timestamp: 1.2 },
  { method: 'GET', url: '/api/v1/products/123', status: 200, time: '350ms', timestamp: 11.9 },
  { method: 'POST', url: '/api/v1/cart/add', status: 200, time: '280ms', timestamp: 21.0 },
  { method: 'POST', url: '/api/v1/checkout/promo', status: 500, time: '550ms', timestamp: 41.3 },
];

// --- Sub-components for the new design ---

const Icon = ({ path, className = "w-5 h-5" }: { path: string, className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
);

const getSeverityStyles = (severity: Issue['severity']) => {
    switch (severity) {
        case 'S': return { text: 'text-red-600', bg: 'bg-red-100', border: 'border-red-300', icon: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"' };
        case 'A': return { text: 'text-orange-600', bg: 'bg-orange-100', border: 'border-orange-300', icon: 'M12 9v3.75m0-6.375h.008v.008H12V6.375Zm-3.004 9.346a.75.75 0 0 1 .53-1.28l5.378-1.892a.75.75 0 0 1 .98 1.058l-5.378 1.892a.75.75 0 0 1-1.28-.53Z' };
        case 'B': return { text: 'text-yellow-600', bg: 'bg-yellow-100', border: 'border-yellow-300', icon: 'M11.25 11.25l.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z' };
        case 'C': return { text: 'text-sky-600', bg: 'bg-sky-100', border: 'border-sky-300', icon: 'm11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z' };
        default: return { text: 'text-neutral-600', bg: 'bg-neutral-100', border: 'border-neutral-300', icon: '' };
    }
};

const getStatusStyles = (status: Issue['status']) => {
    switch (status) {
        case '待处理': return { bg: 'bg-yellow-100', text: 'text-yellow-800', dot: 'bg-yellow-500' };
        case '跟进中': return { bg: 'bg-sky-100', text: 'text-sky-800', dot: 'bg-sky-500' };
        case '已确认': return { bg: 'bg-orange-100', text: 'text-orange-800', dot: 'bg-orange-500' };
        case '已修复': return { bg: 'bg-green-100', text: 'text-green-800', dot: 'bg-green-500' };
        case '已忽略': return { bg: 'bg-neutral-200', text: 'text-neutral-700', dot: 'bg-neutral-500' };
        default: return { bg: 'bg-neutral-200', text: 'text-neutral-700', dot: 'bg-neutral-500' };
    }
};

const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// --- Main Component ---
const IssueDetail: React.FC<{ issue: Issue, onClose: () => void }> = ({ issue, onClose }) => {
    const [activeTab, setActiveTab] = useState<'replay' | 'impact'>('replay');
    const [activeTechTab, setActiveTechTab] = useState<'events' | 'console' | 'network'>('events');
    
    const videoPlayer = useRef<HTMLVideoElement>(null);
    const videoContainer = useRef<HTMLDivElement>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [activeEventId, setActiveEventId] = useState<string | null>(issue.session?.events[0]?.id || null);

    useEffect(() => {
        const video = videoPlayer.current;
        if (!video) return;

        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        const handleLoadedMetadata = () => setDuration(video.duration);
        const handleTimeUpdate = () => {
            if (!video) return;
            setCurrentTime(video.currentTime);
            const currentEvents = issue.session?.events.filter(e => video.currentTime >= e.timestamp) || [];
            if (currentEvents.length > 0) {
                setActiveEventId(currentEvents[currentEvents.length - 1].id);
            }
        };

        video.addEventListener('play', handlePlay);
        video.addEventListener('pause', handlePause);
        video.addEventListener('timeupdate', handleTimeUpdate);
        video.addEventListener('loadedmetadata', handleLoadedMetadata);

        return () => {
            video.removeEventListener('play', handlePlay);
            video.removeEventListener('pause', handlePause);
            video.removeEventListener('timeupdate', handleTimeUpdate);
            video.removeEventListener('loadedmetadata', handleLoadedMetadata);
        };
    }, [issue.session]);

    const jumpToTime = (seconds: number) => {
        if (videoPlayer.current) {
            videoPlayer.current.currentTime = seconds;
            if (videoPlayer.current.paused) {
                videoPlayer.current.play();
            }
        }
    };

    const playPause = () => {
        if (videoPlayer.current) {
            isPlaying ? videoPlayer.current.pause() : videoPlayer.current.play();
        }
    };

    const severity = getSeverityStyles(issue.severity);
    const status = getStatusStyles(issue.status);
    
    return (
        <div className="h-full flex flex-col bg-neutral-50">
            {/* Header */}
            <header className="flex-shrink-0 px-8 py-4 border-b border-neutral-200/80 bg-white/50 backdrop-blur-sm flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-200/60 transition-colors">
                        <Icon path="M15.75 19.5 8.25 12l7.5-7.5" className="w-6 h-6 text-neutral-500" />
                    </button>
                    <div className="flex items-center space-x-3">
                        <div className={`p-1.5 rounded-md ${severity.bg}`}>
                            <Icon path={severity.icon} className={`w-5 h-5 ${severity.text}`} />
                        </div>
                        <h1 className="text-xl font-bold text-neutral-900 tracking-tight truncate max-w-xl" title={issue.description}>{issue.description}</h1>
                        <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-semibold ${status.bg} ${status.text}`}>
                            <div className={`w-2 h-2 rounded-full ${status.dot}`}></div>
                            <span>{issue.status}</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <button className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-white border border-neutral-300/80 rounded-lg hover:bg-neutral-100/70 transition-colors shadow-sm flex items-center space-x-2"><Icon path="M12 10.5v6m-7.071-2.929 2.121-2.121M6.343 6.343l2.121 2.121m0 0a1.5 1.5 0 1 1-2.121-2.121 1.5 1.5 0 0 1 2.121 2.121Zm5.657 5.657-2.121 2.121m0 0a1.5 1.5 0 1 0 2.121 2.121 1.5 1.5 0 0 0-2.121-2.121Zm-5.657-5.657-2.121-2.121m2.121 2.121a1.5 1.5 0 1 1-2.121 2.121 1.5 1.5 0 0 1 2.121-2.121Z" /> <span>分配任务</span></button>
                    <button className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700/90 transition-colors shadow-lg shadow-indigo-500/20 flex items-center space-x-2"><Icon path="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m-3.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM19.903 12.926a7.5 7.5 0 0 1-15.806 0" /><span>拉群讨论</span></button>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-8 grid grid-cols-5 gap-8">
                {/* Left Column (Evidence) */}
                <div className="col-span-3 flex flex-col space-y-6">
                   <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm flex-1 flex flex-col">
                     {issue.session ? (
                        <>
                            <div ref={videoContainer} className="w-full bg-neutral-900 rounded-lg overflow-hidden group relative shadow-inner">
                                <video ref={videoPlayer} className="w-full aspect-video" src={issue.session.videoUrl}></video>
                                {/* Video controls overlay */}
                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent text-white p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="relative h-1.5 bg-white/20 rounded-full mb-2 cursor-pointer group/progress" onClick={(e) => {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        const x = e.clientX - rect.left;
                                        if (duration > 0) jumpToTime((x / rect.width) * duration);
                                    }}>
                                        <div className="absolute h-1.5 bg-indigo-500 rounded-full" style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}></div>
                                        <div className="absolute h-3 w-3 -ml-1.5 -top-1 rounded-full bg-white shadow opacity-0 group-hover/progress:opacity-100" style={{ left: `${duration ? (currentTime / duration) * 100 : 0}%` }}></div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <button onClick={playPause}>{isPlaying ? <Icon path="M15.75 5.25v13.5m-6.75-13.5v13.5" className="w-6 h-6" /> : <Icon path="M5.25 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.647c1.295.742 1.295 2.545 0 3.286L8.029 20.99c-1.25.72-2.779-.217-2.779-1.643V5.653Z" className="w-6 h-6" />}</button>
                                            <div className="text-xs font-mono">{formatTime(currentTime)} / {formatTime(duration)}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Technical Details Tabs */}
                            <div className="mt-4 flex-1 flex flex-col">
                                <div className="border-b border-neutral-200/80 flex items-center space-x-4">
                                    <button onClick={() => setActiveTechTab('events')} className={`py-2 text-sm font-semibold border-b-2 ${activeTechTab === 'events' ? 'text-indigo-600 border-indigo-600' : 'text-neutral-500 border-transparent hover:text-neutral-800'}`}>事件流</button>
                                    <button onClick={() => setActiveTechTab('console')} className={`py-2 text-sm font-semibold border-b-2 ${activeTechTab === 'console' ? 'text-indigo-600 border-indigo-600' : 'text-neutral-500 border-transparent hover:text-neutral-800'}`}>控制台</button>
                                    <button onClick={() => setActiveTechTab('network')} className={`py-2 text-sm font-semibold border-b-2 ${activeTechTab === 'network' ? 'text-indigo-600 border-indigo-600' : 'text-neutral-500 border-transparent hover:text-neutral-800'}`}>网络</button>
                                </div>
                                <div className="flex-1 overflow-y-auto pt-3 pr-2 -mr-4 font-mono text-xs">
                                    {activeTechTab === 'events' && issue.session.events.map(event => (
                                        <div key={event.id} onClick={() => jumpToTime(event.timestamp)} className={`p-2 rounded-md flex items-center justify-between cursor-pointer ${activeEventId === event.id ? 'bg-indigo-50' : 'hover:bg-neutral-100/70'}`}>
                                            <div className="flex items-center space-x-3">
                                                <span className={`${activeEventId === event.id ? 'text-indigo-700' : 'text-neutral-500'}`}>{formatTime(event.timestamp)}</span>
                                                <span className={`${activeEventId === event.id ? 'text-indigo-800 font-semibold' : 'text-neutral-800'}`}>{event.name}</span>
                                            </div>
                                            <span className="text-neutral-400">{event.page}</span>
                                        </div>
                                    ))}
                                    {activeTechTab === 'console' && consoleLogs.map((log, i) => (
                                        <div key={i} className={`p-2 rounded-md flex items-start space-x-3 ${log.level === 'error' ? 'bg-red-50 text-red-900' : log.level === 'warn' ? 'bg-yellow-50 text-yellow-900' : 'hover:bg-neutral-100/70'}`}>
                                            <span className="text-neutral-500">{formatTime(log.timestamp)}</span>
                                            <pre className="flex-1 whitespace-pre-wrap">{log.message}{log.file && ` (${log.file})`}</pre>
                                        </div>
                                    ))}
                                    {activeTechTab === 'network' && networkRequests.map((req, i) => (
                                        <div key={i} className={`p-2 rounded-md flex items-center justify-between ${req.status >= 400 ? 'bg-red-50 text-red-900' : 'hover:bg-neutral-100/70'}`}>
                                            <div className="flex items-center space-x-3">
                                                <span className="text-neutral-500">{formatTime(req.timestamp)}</span>
                                                <span className={`font-semibold px-1.5 py-0.5 rounded ${req.status >= 400 ? 'bg-red-200' : 'bg-green-100 text-green-900'}`}>{req.status}</span>
                                                <span className={`font-semibold`}>{req.method}</span>
                                                <span className="flex-1 truncate">{req.url}</span>
                                            </div>
                                            <span>{req.time}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                     ) : (
                         <div className="flex flex-col items-center justify-center h-full text-center text-neutral-400">
                           <Icon path="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9A2.25 2.25 0 0 0 13.5 5.25h-9A2.25 2.25 0 0 0 2.25 7.5v9A2.25 2.25 0 0 0 4.5 18.75Z" className="w-12 h-12 text-neutral-300 mb-4" />
                           <h3 className="text-lg font-semibold text-neutral-800">无会话回放数据</h3>
                           <p className="text-neutral-500 mt-1">此问题没有关联的用户会话录像。</p>
                         </div>
                     )}
                   </div>
                </div>

                {/* Right Column (Summary & Action) */}
                <div className="col-span-2 flex flex-col space-y-6">
                    <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm">
                        <h3 className="text-lg font-semibold text-neutral-900 mb-4">关键指标</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><div className="text-neutral-500">严重等级</div><div className="font-bold text-neutral-800 text-xl tracking-tight">{issue.severity} 级</div></div>
                            <div><div className="text-neutral-500">影响 UV</div><div className="font-bold text-neutral-800 text-xl tracking-tight">{issue.impactUV.toLocaleString()}</div></div>
                            <div className="col-span-2"><div className="text-neutral-500">所属应用</div><div className="font-semibold text-neutral-800">{issue.application.name}</div><div className="text-xs text-neutral-400">负责人: {issue.application.owner}</div></div>
                        </div>
                    </div>
                     <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm">
                        <h3 className="text-lg font-semibold text-neutral-900 mb-4">设备环境</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><div className="text-neutral-500">设备</div><div className="font-semibold text-neutral-800">iPhone 13</div></div>
                            <div><div className="text-neutral-500">操作系统</div><div className="font-semibold text-neutral-800">iOS 17.2</div></div>
                            <div><div className="text-neutral-500">浏览器</div><div className="font-semibold text-neutral-800">Mobile Safari</div></div>
                            <div><div className="text-neutral-500">应用版本</div><div className="font-semibold text-neutral-800">v3.14.2</div></div>
                            <div><div className="text-neutral-500">IP 地址</div><div className="font-semibold text-neutral-800 font-mono">118.21.XX.XX</div></div>
                            <div><div className="text-neutral-500">网络</div><div className="font-semibold text-neutral-800">5G</div></div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm flex-1 flex flex-col">
                        <h3 className="text-lg font-semibold text-neutral-900 mb-4">动态与评论</h3>
                        <div className="flex-1 space-y-4 overflow-y-auto pr-2 -mr-4">
                            {issue.timeline.map((item, index) => (
                                <div key={index} className="flex items-start space-x-3">
                                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm flex-shrink-0">{item.actor[0]}</div>
                                    <div className="flex-1"><p className="text-sm"><span className="font-semibold text-neutral-800">{item.actor}</span> <span className="text-neutral-500">{item.status.includes('创建') ? '创建了此问题' : '更新了状态'}</span></p><p className="text-xs text-neutral-400">{item.date}</p></div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-neutral-200/80">
                           <div className="relative">
                             <input type="text" placeholder="添加评论... (@ to mention)" className="w-full bg-neutral-100 border-transparent rounded-lg py-2 pl-3 pr-10 text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                             <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-neutral-400 hover:bg-indigo-100 hover:text-indigo-600 transition-colors"><Icon path="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" className="w-5 h-5"/></button>
                           </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IssueDetail;

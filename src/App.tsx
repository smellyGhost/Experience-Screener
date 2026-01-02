
import React, { useState, Suspense, lazy } from 'react';
import { mainNavigationSections, secondaryNavigationSections } from './navigation.config';
import CommentViewer from './components/CommentViewer';
import { PageKey } from './comments.data';
import { InspectionRule } from './services/data';

const IssueList = lazy(() => import('./components/IssueList'));
const PlanList = lazy(() => import('./components/PlanList'));
const InspectionRuleList = lazy(() => import('./components/RuleList'));
const FeatureList = lazy(() => import('./components/FeatureList'));
const PlanEditor = lazy(() => import('./components/PlanEditor'));
const RuleEditor = lazy(() => import('./components/RuleEditor'));
const FeatureSourceList = lazy(() => import('./components/FeatureSourceList'));
const ApplicationSourceList = lazy(() => import('./components/ApplicationSourceList'));
const PageSourceList = lazy(() => import('./components/PageSourceList'));
const ProductSettings = lazy(() => import('./components/ProductSettings'));
const PunishmentList = lazy(() => import('./components/PunishmentList'));

type Page = 'issues' | 'plans' | 'rules' | 'features' | 'application-sources' | 'page-sources' | 'feature-sources' | 'product-settings' | 'punishments';

const LazyLoader = () => (
    <div className="p-8 h-full flex items-center justify-center">
        <p className="text-neutral-500">Loading...</p>
    </div>
);

const Icon = ({ html }: { html: string }) => (
    <span dangerouslySetInnerHTML={{ __html: html }} />
);

export const App = () => {
    const [activePage, setActivePage] = useState<Page>('rules');
    const [isCreatingPlan, setIsCreatingPlan] = useState(false);
    const [isEditingRule, setIsEditingRule] = useState(false);
    const [ruleToEdit, setRuleToEdit] = useState<InspectionRule | null>(null);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isCommentaryPanelOpen, setIsCommentaryPanelOpen] = useState(false);

    const navigateTo = (page: Page) => {
        setActivePage(page);
        setIsCreatingPlan(false);
        setIsEditingRule(false);
    };

    const showPlanEditor = () => {
        setActivePage('plans');
        setIsCreatingPlan(true);
    };

    const hidePlanEditor = () => {
        setIsCreatingPlan(false);
    };

     const showRuleEditor = (rule: InspectionRule | null = null) => {
        setRuleToEdit(rule);
        setActivePage('rules');
        setIsEditingRule(true);
    };

    const hideRuleEditor = () => {
        setIsEditingRule(false);
        setRuleToEdit(null);
    };

    const getCurrentPageKey = (): PageKey => {
        if (isCreatingPlan) return 'plan-editor';
        if (isEditingRule) return 'rule-editor';
        return activePage;
    };


    const renderPage = () => {
        if (isCreatingPlan) {
            return <PlanEditor onClose={hidePlanEditor} />;
        }
        if (isEditingRule) {
            return <RuleEditor rule={ruleToEdit} onClose={hideRuleEditor} />;
        }
        switch (activePage) {
            case 'issues': return <IssueList />;
            case 'plans': return <PlanList onCreate={showPlanEditor} />;
            case 'rules': return <InspectionRuleList onCreate={() => showRuleEditor()} onEdit={showRuleEditor} />;
            case 'features': return <FeatureList />;
            case 'application-sources': return <ApplicationSourceList />;
            case 'page-sources': return <PageSourceList />;
            case 'feature-sources': return <FeatureSourceList />;
            case 'product-settings': return <ProductSettings />;
            case 'punishments': return <PunishmentList />;
            default: return null;
        }
    };

    return (
        <div className="flex h-screen w-full font-sans bg-white">
            <nav 
                className={`flex-shrink-0 border-r border-neutral-200/80 bg-neutral-50/60 flex flex-col transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'}`}
            >
                <div className={`flex items-center h-20 px-4 justify-between border-b border-neutral-200/80 flex-shrink-0`}>
                    <div className={`flex items-center space-x-3 ${isSidebarCollapsed ? 'hidden' : 'flex'}`}>
                        <div className="p-2.5 rounded-lg bg-indigo-600 shadow-md shadow-indigo-500/20 flex items-center justify-center">
                            <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M16.189 22C18.946 22 21.188 19.757 21.188 17C21.188 14.243 18.946 12 16.189 12C13.432 12 11.189 14.243 11.189 17C11.189 19.757 13.432 22 16.189 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M7.81096 12C10.567 12 12.809 9.757 12.809 7C12.809 4.243 10.567 2 7.81096 2C5.05396 2 2.81103 4.243 2.81103 7C2.81103 9.757 5.05396 12 7.81096 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M12.811 7H14.189C15.753 7 17.18 7.83 17.953 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M11.189 17L10.042 15.223C9.28903 13.913 8.11303 12.868 6.70903 12.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </div>
                        <h1 className="text-xl font-bold text-neutral-900 tracking-tighter">UX Insight</h1>
                    </div>
                    <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-200/50 hover:text-neutral-800 transition-colors">
                        {isSidebarCollapsed ? (
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="m11.25 4.5 7.5 7.5-7.5 7.5m-6-15 7.5 7.5-7.5 7.5" /></svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="m18.75 4.5-7.5 7.5 7.5 7.5m-6-15L5.25 12l7.5 7.5" /></svg>
                        )}
                    </button>
                </div>
                
                <div className="flex-1 py-4 px-3 overflow-y-auto flex flex-col justify-between">
                    <div>
                        {mainNavigationSections.map(section => (
                            <div key={section.id} className={section.title ? 'mt-4 first:mt-0' : ''}>
                                {section.title && !isSidebarCollapsed && (
                                    <h2 className="px-3 text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">{section.title}</h2>
                                )}
                                <ul>
                                    {section.items.map(item => (
                                        <li key={item.id}>
                                            <button
                                                onClick={() => navigateTo(item.id as Page)}
                                                className={`w-full flex items-center space-x-3 py-2.5 px-3 rounded-lg transition-all duration-200 ${activePage === item.id && !isCreatingPlan && !isEditingRule ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm shadow-indigo-500/10' : 'text-neutral-500 hover:bg-neutral-200/50 hover:text-neutral-800'} ${isSidebarCollapsed ? 'justify-center' : ''}`}
                                                title={isSidebarCollapsed ? item.name : ''}
                                            >
                                                <Icon html={item.icon} />
                                                {!isSidebarCollapsed && (
                                                    <span className="text-sm">{item.name}</span>
                                                )}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                     <div>
                        {secondaryNavigationSections.map(section => (
                            <div key={section.id} className={section.title ? 'mt-4 first:mt-0' : ''}>
                                {section.title && !isSidebarCollapsed && (
                                    <h2 className="px-3 text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">{section.title}</h2>
                                )}
                                <ul>
                                    {section.items.map(item => (
                                        <li key={item.id}>
                                            <button
                                                onClick={() => navigateTo(item.id as Page)}
                                                className={`w-full flex items-center space-x-3 py-2.5 px-3 rounded-lg transition-all duration-200 ${activePage === item.id && !isCreatingPlan && !isEditingRule ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm shadow-indigo-500/10' : 'text-neutral-500 hover:bg-neutral-200/50 hover:text-neutral-800'} ${isSidebarCollapsed ? 'justify-center' : ''}`}
                                                title={isSidebarCollapsed ? item.name : ''}
                                            >
                                                <Icon html={item.icon} />
                                                {!isSidebarCollapsed && (
                                                    <span className="text-sm">{item.name}</span>
                                                )}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex-shrink-0 p-3">
                    <ul>
                        <li>
                            <button
                                onClick={() => navigateTo('product-settings')}
                                className={`w-full flex items-center space-x-3 py-2.5 px-3 rounded-lg transition-all duration-200 ${activePage === 'product-settings' ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm shadow-indigo-500/10' : 'text-neutral-500 hover:bg-neutral-200/50 hover:text-neutral-800'} ${isSidebarCollapsed ? 'justify-center' : ''}`}
                                title={isSidebarCollapsed ? '产品设置' : ''}
                            >
                                <Icon html='<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" /></svg>' />
                                {!isSidebarCollapsed && (
                                    <span className="text-sm">产品设置</span>
                                )}
                            </button>
                        </li>
                    </ul>

                    <div className={`mt-3 pt-3 border-t border-neutral-200/80 ${isSidebarCollapsed ? 'hidden' : 'flex'} items-center`}>
                        <img className="h-10 w-10 rounded-full" src="https://picsum.photos/id/40/40/40" alt="User Avatar" />
                        <div className="ml-3">
                            <p className="text-sm font-semibold text-neutral-800">王敏</p>
                            <p className="text-xs text-neutral-500">产品总监</p>
                        </div>
                        <button className="ml-auto p-2 rounded-lg text-neutral-500 hover:bg-neutral-200/50 hover:text-neutral-800 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" /></svg>
                        </button>
                    </div>
                </div>
            </nav>

            <div className="flex-1 flex flex-row overflow-hidden">
                <main className="flex-1 overflow-y-auto bg-neutral-100 relative">
                    <Suspense fallback={<LazyLoader />}>
                        {renderPage()}
                    </Suspense>
                    
                    {!isCommentaryPanelOpen && (
                        <button 
                            onClick={() => setIsCommentaryPanelOpen(true)}
                            className="absolute bottom-8 right-8 z-40 w-14 h-14 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-xl hover:bg-indigo-700 transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-indigo-500/50"
                            title="查看页面产品逻辑"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-7 h-7">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                            </svg>
                        </button>
                    )}
                </main>
    
                {isCommentaryPanelOpen && (
                    <CommentViewer 
                        pageId={getCurrentPageKey()} 
                        onClose={() => setIsCommentaryPanelOpen(false)} 
                    />
                )}
            </div>
        </div>
    );
};

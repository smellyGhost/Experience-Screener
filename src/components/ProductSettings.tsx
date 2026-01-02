
import React from 'react';

const ProductSettings = () => {
    return (
        <div className="p-8 h-full flex flex-col">
            <header className="flex-shrink-0 mb-6">
                <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">产品设置</h1>
                <p className="mt-1 text-neutral-500">管理您的产品信息和成员权限。</p>
            </header>

            <div className="flex-1 overflow-y-auto">
                <div className="max-w-2xl mx-auto space-y-8">
                    <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm">
                        <h2 className="text-lg font-semibold text-neutral-800 border-b border-neutral-200/80 pb-4">基本信息</h2>
                        <div className="mt-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-neutral-600 mb-1">产品名称</label>
                                <input type="text" defaultValue="UX Insight Platform" className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-neutral-600 mb-1">产品描述</label>
                                <textarea rows={3} className="w-full bg-white border border-neutral-300/80 rounded-md py-2 px-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">A platform to monitor user interactions, identify experience issues, and facilitate their resolution.</textarea>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-neutral-200/80 shadow-sm">
                        <h2 className="text-lg font-semibold text-neutral-800 border-b border-neutral-200/80 pb-4">成员管理</h2>
                         <div className="mt-4 text-center text-neutral-500 py-10">
                            <p>成员管理功能即将上线。</p>
                        </div>
                    </div>
                    
                     <div className="bg-red-50 p-6 rounded-xl border border-red-200 shadow-sm">
                        <h2 className="text-lg font-semibold text-red-800">危险区域</h2>
                         <div className="mt-4 flex items-center justify-between">
                            <div>
                                <p className="font-medium text-red-700">删除产品</p>
                                <p className="text-sm text-red-600">此操作不可逆，将永久删除所有相关数据。</p>
                            </div>
                            <button className="px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                                删除此产品
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductSettings;

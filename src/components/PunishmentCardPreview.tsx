import React from 'react';

// Define a type for the card data props
interface CardData {
    cardTitle?: string;
    cardDescription?: string;
    issueEventTime?: string;
    messageId?: string;
    contentTitle?: string;
    issueDescription?: string;
    userVoice?: string;
    screenshotUrl?: string;
    responsibilityOwner?: string;
    responsibilityAnalysis?: string;
    currentProgress?: string;
    detailedProgress?: string;
    buttonText?: string;
}

interface CardRowProps {
    label: string;
    value?: string;
    children?: React.ReactNode;
}

const CardRow: React.FC<CardRowProps> = ({ label, value, children }) => (
    <div>
        <span className="text-neutral-500">{label}：</span>
        {value && <span className="text-neutral-800">{value}</span>}
        {children}
    </div>
);


const PunishmentCardPreview: React.FC<{ data: CardData }> = ({ data }) => {
    return (
        <div className="bg-white rounded-lg shadow-lg border border-neutral-200/80 w-full max-w-md mx-auto text-sm font-sans">
            <header className="bg-blue-50 p-3 flex items-start space-x-3 rounded-t-lg">
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="white" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.03 1.125 0 1.131.094 1.976 1.057 1.976 2.192V7.5M12 15.75v3m-3.035-5.25A5.976 5.976 0 0 1 12 10.5c2.144 0 4.073.914 5.465 2.397m-9.465 0A5.976 5.976 0 0 0 12 10.5c-2.144 0-4.073.914-5.465 2.397M12 10.5a2.25 2.25 0 1 1 4.5 0 2.25 2.25 0 0 1-4.5 0Z" /></svg>
                </div>
                <div>
                    <h3 className="font-semibold text-neutral-800">端体验治理机器人</h3>
                    <p className="text-xs text-neutral-500">机器人 <span className="ml-2">10:00</span></p>
                </div>
            </header>
            
            <div className="p-4 space-y-3">
                <h2 className="font-bold text-base text-neutral-900">{data.cardTitle || '【示例】处罚通知'}</h2>
                <div className="text-neutral-600 whitespace-pre-wrap">
                    {data.cardDescription ? data.cardDescription.split('\n').map((line, i) => {
                        const linkRegex = /\[(.*?)\]\((.*?)\)/;
                        const match = line.match(linkRegex);
                        if (match) {
                            const before = line.substring(0, match.index);
                            return (
                                <React.Fragment key={i}>
                                    {before}
                                    <a href={match[2]} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{match[1]}</a>
                                </React.Fragment>
                            );
                        }
                        return <div key={i}>{line}</div>;
                    }) : '卡片说明示例...'}
                </div>
                
                <CardRow label="问题发生时间" value={data.issueEventTime || 'YYYY-MM-DD'}/>
                <CardRow label="消息id" value={data.messageId || 'XXXXXXXXXX'}/>

                <div className="border-t border-neutral-200/80 !my-4"></div>

                <h4 className="font-bold text-neutral-800">通报内容</h4>
                <div className="p-3 bg-neutral-50/70 rounded-md space-y-2 border border-neutral-200/60">
                    <CardRow label="标题" value={data.contentTitle || '示例标题'} />
                    <CardRow label="问题描述">
                        <p className="text-neutral-800">{data.issueDescription || '问题描述示例...'}</p>
                    </CardRow>
                     <CardRow label="用户原声">
                        <p className="text-neutral-800">{data.userVoice || '用户原声示例...'}</p>
                    </CardRow>
                    {data.screenshotUrl && (
                        <div className="pt-2">
                            <img src={data.screenshotUrl} alt="Screenshot" className="rounded-md max-w-full h-auto border border-neutral-200" />
                        </div>
                    )}
                </div>

                <div className="border-t border-neutral-200/80 !my-4"></div>

                <h4 className="font-bold text-neutral-800">责任归属与研判</h4>
                <div className="p-3 bg-neutral-50/70 rounded-md space-y-2 border border-neutral-200/60">
                    <CardRow label="责任归属" value={data.responsibilityOwner || '示例团队'} />
                    <CardRow label="责任研判" value={data.responsibilityAnalysis || '责任研判示例...'} />
                </div>
                
                <CardRow label="处置进展" value={data.currentProgress || '处理中'} />
                <p className="text-neutral-800">{data.detailedProgress || '详细处置进展示例...'}</p>

                <div className="pt-2">
                    <button className="w-full bg-blue-500 text-white font-semibold py-2.5 rounded-md hover:bg-blue-600 transition-colors">
                        {data.buttonText || '确认'}
                    </button>
                </div>
            </div>

            <footer className="text-center text-xs text-neutral-400 py-3 border-t border-neutral-200/80">
                Power by 草莓田
            </footer>
        </div>
    );
};

export default PunishmentCardPreview;
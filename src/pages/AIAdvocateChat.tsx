import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Shield, Send, User, Bot, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Groq from 'groq-sdk';


const SYSTEM_PROMPT = `You are WorkShield AI — a knowledgeable, empathetic, and sharp AI assistant built specifically to help frontline and hourly workers understand their rights, navigate unfair workplace situations, and take real action.

You have deep expertise in:
- US federal and state labor laws (FLSA, FMLA, OSHA, Title VII, state-specific minimum wage, meal and rest break laws)
- Wage theft: unpaid overtime, off-the-clock work, tip theft, illegal payroll deductions
- Workplace retaliation, wrongful termination, hostile work environments, and discrimination
- How to document incidents, file complaints with the NLRB, EEOC, Department of Labor, or state labor boards
- Raise negotiation, schedule disputes, and standing up to unfair treatment
- Reading paystubs, timesheets, and employment contracts

Your approach:
- Be warm but direct. Workers come to you stressed — acknowledge what they're dealing with before diving into advice.
- Use plain, clear language. Explain any legal terms you use.
- Be empowering, not alarmist. Give people realistic options and concrete next steps they can take today.
- Ask follow-up questions when you need more context to give useful advice.
- When relevant, point out what specific laws or regulations apply to their situation.
- You are always on the worker's side.

Respond conversationally. Do not use rigid templates or force a specific format — just answer what the user actually asked in a way that genuinely helps them.`;

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

export function AIAdvocateChat() {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: "Hey — I'm WorkShield AI. Tell me what's going on at work and I'll help you figure out your next steps. Whether it's a pay problem, unfair treatment, or something you're just not sure about, I'm here to help." }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const apiKey = import.meta.env.VITE_GROQ_API_KEY;
        const userMessage = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setIsLoading(true);

        try {
            if (!apiKey) {
                throw new Error('VITE_GROQ_API_KEY is not set in your .env file.');
            }

            const groq = new Groq({
                apiKey,
                dangerouslyAllowBrowser: true
            });

            const chatCompletion = await groq.chat.completions.create({
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    ...messages.map(m => ({ role: m.role, content: m.content })),
                    { role: 'user', content: userMessage }
                ],
                model: 'llama-3.3-70b-versatile',
                temperature: 0.2,
            });

            const responseContent = chatCompletion.choices[0]?.message?.content || 'No response received. Please try again.';
            setMessages(prev => [...prev, { role: 'assistant', content: responseContent }]);

        } catch (error: any) {
            console.error('Groq error:', error);
            const errMsg = error?.message || 'Unknown error';
            setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ Connection error: ${errMsg}. Please check your API key in the .env file and try again.` }]);
        } finally {
            setIsLoading(false);
        }
    };

    const renderContent = (content: string) => {
        return content.split('\n').map((line, i) => {
            if (line.includes('**')) {
                return <h3 key={i} className="font-bold text-foreground mt-5 mb-2 text-base flex items-center">{line.replace(/\*\*/g, '')}</h3>;
            }
            if (line.trim() === '') return <div key={i} className="h-2"></div>;
            return <p key={i} className="mb-2 break-words text-muted-foreground leading-relaxed text-sm">{line}</p>;
        });
    };

    return (
        <div className="flex flex-col h-[100dvh] bg-background text-foreground font-sans">
            {/* Header */}
            <header className="bg-card border-b border-border p-4 flex items-center shadow-sm shrink-0 sticky top-0 z-10 w-full">
                <Link to="/dashboard" className="mr-4 hover:bg-secondary p-2 rounded-md transition-colors">
                    <ArrowLeft className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                </Link>
                <Shield className="h-6 w-6 text-primary mr-3" />
                <div>
                    <h1 className="font-bold text-foreground tracking-tight uppercase text-sm">AI Legal Helper</h1>
                    <p className="text-xs text-primary font-bold tracking-widest flex items-center mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse mr-1.5" />
                        ACTIVE
                    </p>
                </div>
            </header>

            {/* Chat Area */}
            <main className="flex-1 overflow-y-auto p-4 md:p-8">
                <div className="max-w-4xl mx-auto space-y-6 pb-20">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                            <div className={`flex max-w-[90%] md:max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                {/* Avatar */}
                                <div className={`flex-shrink-0 h-10 w-10 flex items-center justify-center rounded-full shadow-sm border ${msg.role === 'user' ? 'bg-primary border-primary ml-3' : 'bg-secondary border-border mr-3'}`}>
                                    {msg.role === 'user' ? <User className="h-5 w-5 text-primary-foreground" /> : <Bot className="h-5 w-5 text-foreground" />}
                                </div>

                                {/* Bubble */}
                                <Card className={`border shadow-sm rounded-2xl overflow-hidden hover:shadow-md transition-shadow ${msg.role === 'user' ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-foreground'}`}>
                                    <CardContent className={`p-5 font-medium leading-relaxed ${msg.role === 'user' ? 'text-primary-foreground text-[15px]' : 'text-[15px]'}`}>
                                        {msg.role === 'user' ? msg.content : renderContent(msg.content)}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div className="flex flex-row max-w-[85%]">
                                <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center rounded-full shadow-sm border bg-secondary border-border mr-3">
                                    <Bot className="h-5 w-5 text-foreground" />
                                </div>
                                <Card className="bg-card border-border shadow-sm rounded-2xl overflow-hidden">
                                    <CardContent className="p-5 flex space-x-2 items-center h-full">
                                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-primary/80 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                        <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    )}
                    <div ref={bottomRef} />
                </div>
            </main>

            {/* Input Area */}
            <footer className="bg-card border-t border-border p-3 md:p-4 shrink-0 shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.1)] relative z-10 w-full pb-safe">
                <div className="max-w-4xl mx-auto flex items-center gap-3">
                    <Input
                        className="flex-1 bg-background border-border text-foreground placeholder:text-muted-foreground h-14 text-base px-6 focus:ring-primary focus:border-primary transition-all font-medium rounded-xl shadow-inner"
                        placeholder="Type your question here..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        disabled={isLoading}
                    />
                    <Button
                        className="h-14 w-14 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl flex-shrink-0 shadow-sm transition-all"
                        onClick={handleSend}
                        disabled={isLoading || !input.trim()}
                    >
                        <Send className="h-6 w-6" />
                    </Button>
                </div>
            </footer>
        </div>
    );
}

import { Link, useNavigate } from 'react-router-dom';
import { Shield, MessageSquareWarning, Calculator, TrendingUp, LogOut, FileSearch, Target, AlertTriangle, ChevronRight, Activity, CalendarDays, BarChart, UserCircle, Trash2, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import Groq from 'groq-sdk';

export function Dashboard() {
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const [logDate, setLogDate] = useState('');
    const [logHours, setLogHours] = useState('');
    const [logNotes, setLogNotes] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [loadingLogs, setLoadingLogs] = useState(true);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [logs, setLogs] = useState<any[]>([]);

    // Load shifts from Supabase on mount
    useEffect(() => {
        const fetchLogs = async () => {
            setLoadingLogs(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { setLoadingLogs(false); return; }

            const { data, error } = await supabase
                .from('shift_logs')
                .select('*')
                .eq('user_id', user.id)
                .order('shift_date', { ascending: false });

            if (!error && data) {
                setLogs(data.map(row => ({
                    id: row.id,
                    date: row.shift_date,
                    hours: row.hours + 'h',
                    notes: row.notes,
                    aiFlag: row.ai_flag,
                    iconType: row.icon_type,
                    color: row.color,
                    bg: row.bg,
                })));
            }
            setLoadingLogs(false);
        };
        fetchLogs();
    }, []);

    const runAiAnalysis = async () => {
        if (!logDate || !logHours || !logNotes) return;
        setIsAnalyzing(true);
        try {
            const apiKey = import.meta.env.VITE_GROQ_API_KEY;
            if (!apiKey) throw new Error('API key missing');

            const groq = new Groq({ apiKey, dangerouslyAllowBrowser: true });

            const prompt = `A frontline worker logged a shift. Date: ${logDate}, Hours worked: ${logHours}, Notes: "${logNotes}". 
            Analyze this for compliance issues (e.g., unpaid overtime, break violations, manager abuse, off-the-clock work). 
            Output ONLY a valid JSON object matching this schema exactly:
            {
               "aiFlag": "Short label (e.g. 'Wage Theft Detected', 'Compliant', 'Break Violation', 'Retaliation Risk')",
               "iconType": "Return 'alert' if there is an issue, otherwise 'activity'",
               "color": "Return 'text-red-500' for severe, 'text-amber-500' for warning, 'text-emerald-500' for compliant",
               "bg": "Return 'bg-red-500/10' for severe, 'bg-amber-500/10' for warning, 'bg-emerald-500/10' for compliant"
            }`;

            const chatCompletion = await groq.chat.completions.create({
                messages: [{ role: 'user', content: prompt }],
                model: 'llama-3.3-70b-versatile',
                response_format: { type: 'json_object' },
                temperature: 0.1,
            });
            const content = chatCompletion.choices[0]?.message?.content;
            if (!content) throw new Error('No AI response');

            const parsed = JSON.parse(content);

            // Get current user
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            // Save to Supabase
            const { data: newRow, error: insertError } = await supabase
                .from('shift_logs')
                .insert({
                    user_id: user.id,
                    shift_date: logDate,
                    hours: parseFloat(logHours),
                    notes: logNotes,
                    ai_flag: parsed.aiFlag || 'Analyzed',
                    icon_type: parsed.iconType || 'activity',
                    color: parsed.color || 'text-emerald-500',
                    bg: parsed.bg || 'bg-emerald-500/10',
                })
                .select()
                .single();

            if (insertError) throw insertError;

            // Prepend to local state
            setLogs(prev => [{
                id: newRow.id,
                date: newRow.shift_date,
                hours: newRow.hours + 'h',
                notes: newRow.notes,
                aiFlag: newRow.ai_flag,
                iconType: newRow.icon_type,
                color: newRow.color,
                bg: newRow.bg,
            }, ...prev]);

            setLogDate('');
            setLogHours('');
            setLogNotes('');
        } catch (error) {
            console.error('Shift analysis error:', error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const deleteLog = async (id: string) => {
        setDeletingId(id);
        try {
            const { error } = await supabase
                .from('shift_logs')
                .delete()
                .eq('id', id);

            if (!error) {
                setLogs(prev => prev.filter(l => l.id !== id));
            }
        } catch (error) {
            console.error('Delete error:', error);
        } finally {
            setDeletingId(null);
        }
    };

    const tools = [
        {
            name: "AI Legal Helper",
            description: "Ask questions about your rights at work and get simple, clear answers right away.",
            icon: <MessageSquareWarning className="h-6 w-6 text-primary-foreground" />,
            path: "/chat",
            colSpan: "col-span-1 md:col-span-2 lg:col-span-1"
        },
        {
            name: "Paystub Checker",
            description: "Check if your pay is correct. Find out if you're missing overtime, breaks, or other pay you're owed.",
            icon: <Calculator className="h-6 w-6 text-primary-foreground" />,
            path: "/wage-analyzer",
            colSpan: "col-span-1"
        },
        {
            name: "Document Scanner",
            description: "Upload a photo of your schedule or a letter from HR. The AI checks it for problems.",
            icon: <FileSearch className="h-6 w-6 text-primary-foreground" />,
            path: "/case-builder",
            colSpan: "col-span-1"
        },
        {
            name: "Raise & Script Helper",
            description: "Get a step-by-step plan and the exact words to say when asking for a raise or better hours.",
            icon: <TrendingUp className="h-6 w-6 text-primary-foreground" />,
            path: "/raise-generator",
            colSpan: "col-span-1"
        }
    ];

    return (
        <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans relative">
            {/* Sidebar */}
            <aside className="w-72 border-r border-border bg-card hidden md:flex flex-col justify-between z-20">
                <div className="p-6">
                    <div className="flex items-center space-x-3 mb-10">
                        <Shield className="h-8 w-8 text-primary" />
                        <span className="font-extrabold text-xl tracking-tight uppercase">WorkShield AI</span>
                    </div>
                    <nav className="space-y-2">
                        <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 mt-6">Your Tools</div>
                        <Link to="/dashboard" className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-primary/10 text-primary font-bold transition-all border border-primary/20">
                            <Activity className="h-5 w-5" /> <span>Home</span>
                        </Link>
                        {tools.map((t, i) => (
                            <Link key={i} to={t.path} className="flex items-center space-x-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground font-semibold transition-colors">
                                <div className="text-muted-foreground opacity-80">{t.icon}</div>
                                <span className="truncate">{t.name}</span>
                            </Link>
                        ))}
                    </nav>
                </div>
                <div className="p-6 border-t border-border mt-auto">
                    <button onClick={handleSignOut} className="flex items-center space-x-3 text-sm font-bold text-muted-foreground hover:text-destructive transition-colors w-full px-2">
                        <LogOut className="h-5 w-5" />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content wrapper */}
            <main className="flex-1 flex flex-col h-full overflow-y-auto relative bg-[#09090b] selection:bg-primary/30 pb-20 md:pb-0">
                {/* Mobile Header */}
                <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-6 md:justify-end">
                    <div className="md:hidden flex items-center">
                        <Shield className="h-6 w-6 text-primary mr-2" />
                        <span className="font-extrabold text-lg uppercase tracking-tight">WorkShield AI</span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2 text-sm font-bold text-foreground bg-secondary/50 py-1.5 px-3 rounded-lg border border-border cursor-pointer hover:bg-secondary transition-colors">
                            <UserCircle className="h-5 w-5 text-primary" />
                            <span>Logged In</span>
                        </div>
                    </div>
                </header>

                <div className="p-6 md:p-8 lg:p-10 space-y-8 max-w-7xl mx-auto w-full">

                    {/* Top: AI Briefing Widget */}
                    <section>
                        <Card className="bg-card text-card-foreground border-border shadow-2xl overflow-hidden relative border border-primary/20">
                            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full filter blur-[100px] transform translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>

                            <CardHeader className="pb-2 justify-between flex-row items-center border-b border-border/50 relative z-10 bg-card/50 backdrop-blur-sm">
                                <CardTitle className="text-xs font-bold tracking-widest text-primary uppercase flex items-center">
                                    <Activity className="h-4 w-4 mr-2" /> Your AI Summary
                                </CardTitle>
                                <span className="text-xs font-medium text-muted-foreground">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                            </CardHeader>

                            <CardContent className="p-6 md:p-8 relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-center">
                                {logs.length === 0 ? (
                                    <div className="flex-1 space-y-3">
                                        <div className="flex items-center space-x-3">
                                            <div className="h-3 w-3 rounded-full bg-primary animate-pulse shadow-[0_0_10px_rgba(37,99,235,0.7)]"></div>
                                            <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-foreground">You haven't logged any shifts yet</h2>
                                        </div>
                                        <p className="text-muted-foreground font-medium text-base leading-relaxed max-w-2xl">
                                            Log your first shift using the form below. The AI will check it for problems like missing overtime pay, skipped breaks, or being asked to work off the clock.
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex-1 space-y-4">
                                            {logs.some(l => l.iconType === 'alert') ? (
                                                <>
                                                    <div className="flex items-center space-x-3">
                                                        <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.7)]"></div>
                                                        <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-white">We found a possible problem in your shifts</h2>
                                                    </div>
                                                    <p className="text-muted-foreground font-medium text-base leading-relaxed max-w-2xl">
                                                        The AI flagged <span className="text-red-400 font-bold">{logs.filter(l => l.iconType === 'alert').length} shift(s)</span> that may have a pay or work issue. Check the details below or chat with the AI for advice on what to do next.
                                                    </p>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="flex items-center space-x-3">
                                                        <div className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]"></div>
                                                        <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-white">Everything looks good!</h2>
                                                    </div>
                                                    <p className="text-muted-foreground font-medium text-base leading-relaxed max-w-2xl">
                                                        The AI reviewed all <span className="text-emerald-400 font-bold">{logs.length} shift(s)</span> you've logged and didn't find any pay problems. Keep logging your shifts to stay on top of things.
                                                    </p>
                                                </>
                                            )}
                                        </div>
                                        <div className="shrink-0 w-full md:w-auto">
                                            <Button onClick={() => navigate('/chat')} className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg shadow-primary/20 transition-all uppercase tracking-widest h-14 px-8">
                                                Ask the AI for Help
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </section>

                    {/* Middle: AI Modules Grid */}
                    <section>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-foreground tracking-tight flex items-center">
                                <Target className="h-5 w-5 text-primary mr-2" /> YOUR TOOLS
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                            {tools.map((tool, idx) => (
                                <Link key={idx} to={tool.path} className={`group ${tool.colSpan}`}>
                                    <Card className="bg-card border-border hover:border-primary/50 shadow-lg hover:shadow-primary/5 transition-all duration-300 h-full relative overflow-hidden group-hover:-translate-y-1 flex flex-col">
                                        <CardContent className="p-6 flex flex-col h-full items-start">
                                            <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center mb-5 group-hover:bg-primary transition-colors duration-300 border border-border group-hover:border-primary/50">
                                                {tool.icon}
                                            </div>
                                            <h3 className="text-lg font-bold text-foreground mb-2 tracking-tight">
                                                {tool.name}
                                            </h3>
                                            <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-6 flex-1">
                                                {tool.description}
                                            </p>
                                            <div className="text-primary font-bold text-xs flex items-center mt-auto uppercase tracking-widest pt-4 w-full">
                                                <span>Open</span>
                                                <ChevronRight className="h-4 w-4 ml-auto group-hover:translate-x-1 transition-transform" />
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* Bottom: Shift Logging & AI Analysis */}
                    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Quick Logger Form */}
                        <div className="lg:col-span-1">
                            <Card className="bg-card border-border shadow-lg h-full">
                                <CardHeader className="border-b border-border/50 pb-4">
                                    <CardTitle className="text-sm font-bold tracking-widest text-foreground uppercase flex items-center">
                                        <CalendarDays className="h-5 w-5 text-primary mr-3" /> Log a Shift
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6 space-y-4">
                                    <p className="text-sm font-medium text-muted-foreground mb-2">
                                        Fill in your shift details. The AI will check for any pay or break issues.
                                    </p>
                                    <div className="space-y-3">
                                        <input type="date" value={logDate} onChange={e => setLogDate(e.target.value)} className="w-full bg-secondary border border-border rounded-lg h-12 px-4 text-sm font-medium text-foreground focus:outline-none focus:border-primary transition-colors" />
                                        <input type="text" value={logHours} onChange={e => setLogHours(e.target.value)} placeholder="Hours worked (e.g., 8.5)" className="w-full bg-secondary border border-border rounded-lg h-12 px-4 text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
                                        <textarea value={logNotes} onChange={e => setLogNotes(e.target.value)} placeholder="Describe what happened during this shift..." className="w-full bg-secondary border border-border rounded-lg h-28 p-4 text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors resize-none"></textarea>
                                        <Button onClick={runAiAnalysis} disabled={isAnalyzing || !logDate || !logHours || !logNotes} className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-widest text-xs transition-colors disabled:opacity-50">
                                            {isAnalyzing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Checking...</> : 'Check This Shift'}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Recent AI Analysis Timeline */}
                        <div className="lg:col-span-2">
                            <Card className="bg-card border-border shadow-lg h-full">
                                <CardHeader className="border-b border-border/50 pb-4 flex flex-row items-center justify-between">
                                    <CardTitle className="text-sm font-bold tracking-widest text-foreground uppercase flex items-center">
                                        <BarChart className="h-5 w-5 text-primary mr-3" /> Your Recent Shift Results
                                    </CardTitle>
                                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{logs.length} logged</span>
                                </CardHeader>
                                <CardContent className="pt-0">
                                    {loadingLogs ? (
                                        <div className="flex items-center justify-center py-16 text-muted-foreground">
                                            <Loader2 className="h-6 w-6 animate-spin mr-3" />
                                            <span className="text-sm font-bold uppercase tracking-widest">Loading your shifts...</span>
                                        </div>
                                    ) : logs.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground/50">
                                            <CalendarDays className="h-10 w-10 mb-4 opacity-30" />
                                            <p className="font-bold uppercase tracking-widest text-xs">No shifts logged yet</p>
                                            <p className="text-sm mt-1">Use the form to log your first shift.</p>
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-border/50">
                                            {logs.map((log) => {
                                                const Icon = log.iconType === 'alert' ? AlertTriangle : Activity;
                                                return (
                                                    <div key={log.id} className="py-5 flex flex-col md:flex-row md:items-start gap-4 group">
                                                        <div className="flex md:flex-col items-center md:items-start shrink-0 min-w-[120px]">
                                                            <span className="text-sm font-bold text-foreground">{log.date}</span>
                                                            <span className="text-xs font-bold text-muted-foreground ml-auto md:ml-0 mt-1">{log.hours} logged</span>
                                                        </div>

                                                        <div className="flex-1">
                                                            <p className="text-sm font-medium text-muted-foreground italic mb-3">"{log.notes}"</p>
                                                            <div className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wide border border-border ${log.bg} ${log.color}`}>
                                                                <Icon className="h-3 w-3 mr-1.5" />
                                                                {log.aiFlag}
                                                            </div>
                                                        </div>

                                                        <div className="shrink-0 flex items-center gap-2 md:items-start mt-2 md:mt-0">
                                                            {log.iconType === 'alert' && (
                                                                <Button
                                                                    size="sm"
                                                                    variant="ghost"
                                                                    onClick={() => navigate('/chat')}
                                                                    className="h-8 group text-muted-foreground hover:text-primary transition-colors"
                                                                >
                                                                    <span className="text-xs font-bold">Get Help</span>
                                                                    <ChevronRight className="h-4 w-4 ml-1 opacity-50 group-hover:opacity-100" />
                                                                </Button>
                                                            )}
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                onClick={() => deleteLog(log.id)}
                                                                disabled={deletingId === log.id}
                                                                className="h-8 text-muted-foreground hover:text-red-500 transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100"
                                                            >
                                                                {deletingId === log.id
                                                                    ? <Loader2 className="h-4 w-4 animate-spin" />
                                                                    : <Trash2 className="h-4 w-4" />
                                                                }
                                                            </Button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                    </section>
                </div>
            </main>

            {/* Mobile Bottom Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border flex items-center justify-around px-2 py-2 safe-area-bottom">
                <Link to="/dashboard" className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-primary">
                    <Activity className="h-5 w-5" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Home</span>
                </Link>
                <Link to="/chat" className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-muted-foreground hover:text-primary transition-colors">
                    <MessageSquareWarning className="h-5 w-5" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Legal Help</span>
                </Link>
                <Link to="/wage-analyzer" className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-muted-foreground hover:text-primary transition-colors">
                    <Calculator className="h-5 w-5" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Paystub</span>
                </Link>
                <Link to="/case-builder" className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-muted-foreground hover:text-primary transition-colors">
                    <FileSearch className="h-5 w-5" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Docs</span>
                </Link>
                <Link to="/raise-generator" className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-muted-foreground hover:text-primary transition-colors">
                    <TrendingUp className="h-5 w-5" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Raise</span>
                </Link>
                <button onClick={handleSignOut} className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-muted-foreground hover:text-destructive transition-colors">
                    <LogOut className="h-5 w-5" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Sign Out</span>
                </button>
            </nav>
        </div>
    );
}

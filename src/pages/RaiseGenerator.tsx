import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { TrendingUp, ArrowRight, FileText, ArrowLeft, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import Groq from 'groq-sdk';

const groq = new Groq({
    apiKey: import.meta.env.VITE_GROQ_API_KEY || 'dummy_key',
    dangerouslyAllowBrowser: true
});

export function RaiseGenerator() {
    const [role, setRole] = useState('');
    const [experience, setExperience] = useState('');
    const [highlights, setHighlights] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const generateStrategy = async () => {
        setLoading(true);

        try {
            const prompt = `Act as an expert labor negotiator and career coach. The user is a ${role} with ${experience} of experience. Their key highlights are: ${highlights}.
            
            Output a JSON object EXACTLY like this (NO Markdown, strictly parsable JSON):
            {
              "strategy": ["step 1", "step 2", "step 3"],
              "script": "The exact script they should say or email...",
              "coaching": "1-3 sentences of psychological or behavioral advice."
            }`;

            const chatCompletion = await groq.chat.completions.create({
                messages: [{ role: 'user', content: prompt }],
                model: 'llama-3.3-70b-versatile',
                response_format: { type: "json_object" },
                temperature: 0.1,
            });

            const content = chatCompletion.choices[0]?.message?.content;
            if (content) {
                setResult(JSON.parse(content));
            } else {
                throw new Error("No content");
            }
        } catch (error) {
            console.error(error);
            setResult({
                strategy: ["Gather exact wage data for your region.", "Document your daily added responsibilities.", "Roleplay the conversation with a peer."],
                script: `Hi [Manager], I'd like to align on my role's trajectory... [Error connecting to AI inference, substituted with fallback template.]`,
                coaching: "Stay calm and do not let silence compel you to apologize."
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30 pb-20 md:pb-0">
            <header className="bg-card border-b border-border p-4 flex items-center shadow-lg shrink-0 sticky top-0 z-20 w-full backdrop-blur-md bg-opacity-90">
                <Link to="/dashboard" className="mr-4 hover:bg-secondary p-2 rounded-md transition-colors">
                    <ArrowLeft className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
                </Link>
                <TrendingUp className="h-6 w-6 text-primary mr-3" />
                <div>
                    <h1 className="font-bold text-foreground tracking-tight uppercase text-sm">Raise &amp; Script Helper</h1>
                    <p className="text-xs text-primary font-bold tracking-widest flex items-center mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse mr-1.5 shadow-[0_0_10px_rgba(37,99,235,0.7)]" />
                        SCRIPT BUILDER
                    </p>
                </div>
            </header>

            <main className="max-w-4xl mx-auto space-y-8 p-4 md:p-8 relative">

                {/* Background glow effects */}
                <div className="absolute top-20 right-0 w-64 h-64 bg-primary/5 rounded-full filter blur-[100px] pointer-events-none -translate-y-1/2"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full filter blur-[120px] pointer-events-none translate-y-1/2 -translate-x-1/2"></div>

                <div className="flex items-center space-x-3 mb-8 relative z-10">
                    <Zap className="h-6 w-6 text-primary" />
                    <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-foreground uppercase">Tell Us About Your Job</h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
                    <Card className="bg-card border-border shadow-2xl hover:border-primary/50 transition-colors h-fit">
                        <CardHeader className="border-b border-border/50 pb-4 bg-secondary/20">
                            <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-widest">About You</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-6">
                            <div className="space-y-2">
                                <Label htmlFor="role" className="font-bold text-muted-foreground uppercase tracking-widest text-xs">Your Job Title</Label>
                                <Input id="role" placeholder="e.g. Shift Supervisor" value={role} onChange={(e) => setRole(e.target.value)} className="bg-secondary/50 border-border text-foreground focus:border-primary focus:ring-primary shadow-inner h-12 transition-all hover:bg-secondary" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="experience" className="font-bold text-muted-foreground uppercase tracking-widest text-xs">How Long You've Been in This Role</Label>
                                <Input id="experience" placeholder="e.g. 2 years" value={experience} onChange={(e) => setExperience(e.target.value)} className="bg-secondary/50 border-border text-foreground focus:border-primary focus:ring-primary shadow-inner h-12 transition-all hover:bg-secondary" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="highlights" className="font-bold text-muted-foreground uppercase tracking-widest text-xs">Your Strengths & Wins</Label>
                                <Textarea id="highlights" placeholder="e.g. Trained 5 new hires, 100% attendance." className="h-32 resize-none bg-secondary/50 border-border text-foreground focus:border-primary focus:ring-primary shadow-inner transition-all hover:bg-secondary p-4" value={highlights} onChange={(e) => setHighlights(e.target.value)} />
                            </div>
                        </CardContent>
                        <CardFooter className="pt-2 pb-6 px-6">
                            <Button onClick={generateStrategy} disabled={loading || !role || !experience || !highlights} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold tracking-widest uppercase shadow-lg shadow-primary/20 h-14 disabled:opacity-50 transition-all text-sm group">
                                {loading ? 'Building your script...' : 'Build My Script'}
                                {!loading && <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />}
                            </Button>
                        </CardFooter>
                    </Card>

                    <div className="space-y-6 h-full">
                        <Card className={`bg-card border-border shadow-2xl transition-opacity duration-500 relative overflow-hidden h-full flex flex-col border-t border-t-primary/30 ${!result ? 'opacity-50 pointer-events-none' : ''}`}>
                            <div className="absolute inset-0 bg-primary/5 pointer-events-none"></div>

                            <CardHeader className="bg-secondary/30 border-b border-border/50 pb-4 relative z-10 flex flex-row items-center space-x-3">
                                <FileText className="h-5 w-5 text-primary" />
                                <CardTitle className="text-xs font-bold tracking-widest text-muted-foreground uppercase m-0">Your Custom Plan</CardTitle>
                            </CardHeader>

                            <CardContent className="p-6 md:p-8 space-y-8 relative z-10 flex-1">
                                {!result ? (
                                    <div className="flex flex-col items-center justify-center h-full text-center py-12">
                                        <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-6 border border-border">
                                            <TrendingUp className="h-8 w-8 text-muted-foreground/50" />
                                        </div>
                                        <p className="text-muted-foreground/70 font-bold uppercase tracking-widest text-xs max-w-[200px] leading-relaxed">
                                            Fill in your details to get your custom script.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-8">
                                        <div className="space-y-4">
                                            <h3 className="font-bold text-xs tracking-widest uppercase text-primary border-b border-primary/20 pb-3 flex items-center">
                                                <div className="w-2 h-2 rounded-full bg-primary mr-2 shadow-[0_0_8px_rgba(37,99,235,0.8)]"></div>
                                                Steps to Take
                                            </h3>
                                            <ul className="space-y-4">
                                                {result.strategy.map((item: string, idx: number) => (
                                                    <li key={idx} className="text-foreground font-medium leading-relaxed bg-secondary/30 p-4 rounded-xl border border-border shadow-inner text-sm flex items-start">
                                                        <span className="text-primary font-bold mr-3 mt-0.5">{idx + 1}.</span>{item}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="space-y-4">
                                            <h3 className="font-bold text-xs tracking-widest uppercase text-primary border-b border-primary/20 pb-3 flex items-center">
                                                <div className="w-2 h-2 rounded-full bg-primary mr-2 shadow-[0_0_8px_rgba(37,99,235,0.8)]"></div>
                                                Your Script (Copy & Use This)
                                            </h3>
                                            <div className="bg-secondary/50 p-6 rounded-2xl border border-border/80 shadow-inner relative group">
                                                <Button size="sm" variant="outline" className="absolute top-4 right-4 h-8 px-3 opacity-0 group-hover:opacity-100 transition-opacity bg-background hover:bg-secondary border-border text-xs uppercase font-bold tracking-widest">Copy</Button>
                                                <p className="text-foreground/90 font-serif leading-loose text-base whitespace-pre-wrap">{result.script}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-4 bg-primary/10 border border-primary/30 p-6 rounded-2xl shadow-inner relative overflow-hidden">
                                            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/20 blur-2xl rounded-full"></div>
                                            <h3 className="font-bold tracking-widest uppercase text-xs text-primary flex items-center relative z-10">
                                                <Zap className="h-4 w-4 mr-2" /> Quick Tip
                                            </h3>
                                            <p className="text-primary-foreground/90 font-medium text-sm leading-relaxed relative z-10">{result.coaching}</p>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}

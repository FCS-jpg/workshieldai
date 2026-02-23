import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { AlertTriangle, CheckCircle, Calculator, ArrowLeft, Target, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Groq from 'groq-sdk';

export function WageAnalyzer() {
    const [wage, setWage] = useState('');
    const [hours, setHours] = useState('');
    const [overtime, setOvertime] = useState('');
    const [stateLoc, setStateLoc] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [copied, setCopied] = useState(false);

    const analyzeWages = async () => {
        if (!wage || !hours) return;
        setLoading(true);
        setResult(null);

        try {
            const apiKey = import.meta.env.VITE_GROQ_API_KEY;
            if (!apiKey) throw new Error('API key missing');

            const groq = new Groq({ apiKey, dangerouslyAllowBrowser: true });

            const hourlyRate = parseFloat(wage);
            const regularHours = parseFloat(hours);
            const otHours = parseFloat(overtime) || 0;

            // Do the math ourselves for precision, ask AI for legal interpretation
            const regularPay = hourlyRate * Math.min(regularHours, 40);
            const overtimeHoursTotal = Math.max(0, regularHours - 40) + otHours;
            const overtimePay = overtimeHoursTotal * hourlyRate * 1.5;
            const totalExpected = regularPay + overtimePay;

            const prompt = `A worker earns $${hourlyRate}/hour. They worked ${regularHours} regular hours and ${otHours} additional overtime hours this week${stateLoc ? ` in ${stateLoc}` : ''}.

Calculated expected pay:
- Regular pay (up to 40 hrs): $${regularPay.toFixed(2)}
- Overtime hours: ${overtimeHoursTotal} hrs at 1.5x = $${overtimePay.toFixed(2)}
- Total expected: $${totalExpected.toFixed(2)}
- Federal minimum wage: $7.25/hr

Analyze this situation. Output ONLY valid JSON (no markdown):
{
  "totalExpected": "${totalExpected.toFixed(2)}",
  "summary": "1-2 sentence plain-English summary of their pay situation",
  "flags": ["list", "of", "specific", "issues", "or", "empty array if none"],
  "hasIssues": true or false,
  "stateNote": "If a state was provided, mention any relevant state-specific minimum wage or overtime rules. Otherwise empty string.",
  "nextStep": "One concrete action the worker should take right now"
}`;

            const completion = await groq.chat.completions.create({
                messages: [{ role: 'user', content: prompt }],
                model: 'llama-3.3-70b-versatile',
                response_format: { type: 'json_object' },
                temperature: 0.1,
            });

            const content = completion.choices[0]?.message?.content;
            if (content) {
                const parsed = JSON.parse(content);

                // Build a ready-to-paste copilot prompt if issues found
                let copilotPrompt = '';
                if (parsed.hasIssues) {
                    const otText = overtimeHoursTotal > 0 ? ` I also worked ${overtimeHoursTotal} additional overtime hours.` : '';
                    const stateText = stateLoc ? ` I work in ${stateLoc}.` : '';
                    copilotPrompt = `I used the Paystub Auditor and it found potential pay issues. Here's my situation: I earn $${hourlyRate}/hour and worked ${regularHours} hours this week.${otText}${stateText} The AI flagged these issues: ${(parsed.flags || []).join('; ')}. My expected pay was $${totalExpected.toFixed(2)}. What are my legal rights and exactly what should I do to get this corrected?`;
                }

                setResult({ ...parsed, copilotPrompt });
            }
        } catch (error: any) {
            console.error(error);
            setResult({ error: error.message || 'Something went wrong. Please try again.' });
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
                <Calculator className="h-6 w-6 text-primary mr-3" />
                <div>
                    <h1 className="font-bold text-foreground tracking-tight uppercase text-sm">Paystub Checker</h1>
                    <p className="text-xs text-primary font-bold tracking-widest flex items-center mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse mr-1.5 shadow-[0_0_10px_rgba(37,99,235,0.7)]" />
                        PAY CHECKER
                    </p>
                </div>
            </header>

            <main className="max-w-4xl mx-auto space-y-8 p-4 md:p-8 relative">
                <div className="absolute top-20 right-0 w-64 h-64 bg-primary/5 rounded-full filter blur-[100px] pointer-events-none -translate-y-1/2"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full filter blur-[120px] pointer-events-none translate-y-1/2 -translate-x-1/2"></div>

                <div className="flex items-center space-x-3 mb-8 relative z-10">
                    <Target className="h-6 w-6 text-primary" />
                    <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-foreground uppercase">Enter Your Pay Info</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                    <Card className="bg-card border-border shadow-2xl hover:border-primary/50 transition-colors">
                        <CardHeader className="border-b border-border/50 pb-4 bg-secondary/20">
                            <CardTitle className="text-sm font-bold text-muted-foreground tracking-widest uppercase">Your Pay Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-6">
                            <div className="space-y-2">
                                <Label htmlFor="wage" className="font-bold text-muted-foreground uppercase tracking-widest text-xs">Hourly Wage ($)</Label>
                                <Input id="wage" type="number" step="0.01" placeholder="e.g. 15.00" value={wage} onChange={(e) => setWage(e.target.value)} className="bg-secondary/50 border-border text-foreground focus:border-primary focus:ring-primary shadow-inner h-12 transition-all hover:bg-secondary" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="hours" className="font-bold text-muted-foreground uppercase tracking-widest text-xs">Hours Worked This Week</Label>
                                <Input id="hours" type="number" placeholder="e.g. 40" value={hours} onChange={(e) => setHours(e.target.value)} className="bg-secondary/50 border-border text-foreground focus:border-primary focus:ring-primary shadow-inner h-12 transition-all hover:bg-secondary" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="overtime" className="font-bold text-muted-foreground uppercase tracking-widest text-xs">Additional Overtime Hours (if any)</Label>
                                <Input id="overtime" type="number" placeholder="e.g. 5" value={overtime} onChange={(e) => setOvertime(e.target.value)} className="bg-secondary/50 border-border text-foreground focus:border-primary focus:ring-primary shadow-inner h-12 transition-all hover:bg-secondary" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="state" className="font-bold text-muted-foreground uppercase tracking-widest text-xs">State (optional, for state-specific laws)</Label>
                                <Input id="state" placeholder="e.g. California" value={stateLoc} onChange={(e) => setStateLoc(e.target.value)} className="bg-secondary/50 border-border text-foreground focus:border-primary focus:ring-primary shadow-inner h-12 transition-all hover:bg-secondary" />
                            </div>
                        </CardContent>
                        <CardFooter className="pt-2 pb-6 px-6">
                            <Button onClick={analyzeWages} disabled={!wage || !hours || loading} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold tracking-widest uppercase h-14 shadow-lg shadow-primary/20 transition-all disabled:opacity-50 text-sm">
                                {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Checking...</> : 'Check My Pay'}
                            </Button>
                        </CardFooter>
                    </Card>

                    <div className="space-y-6">
                        {result ? (
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-6">
                                {result.error ? (
                                    <Card className="bg-card border-red-500/30 border shadow-2xl">
                                        <CardContent className="p-6">
                                            <p className="text-red-400 font-medium">{result.error}</p>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <>
                                        <Card className="bg-card border-border shadow-2xl overflow-hidden relative border-t border-t-primary/30">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full mix-blend-screen filter blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
                                            <CardHeader className="border-b border-border/50 pb-4 relative z-10 bg-secondary/20">
                                                <CardTitle className="text-xs font-bold tracking-widest text-muted-foreground uppercase">What You Should Be Paid This Week</CardTitle>
                                            </CardHeader>
                                            <CardContent className="pt-8 pb-6 relative z-10">
                                                <div className="text-6xl font-extrabold tracking-tighter text-foreground mb-4 drop-shadow-md flex items-start">
                                                    <span className="text-3xl text-primary mt-2 mr-1">$</span>
                                                    {result.totalExpected}
                                                </div>
                                                <p className="text-muted-foreground font-medium text-sm leading-relaxed">{result.summary}</p>
                                                {result.stateNote && (
                                                    <p className="text-primary/80 font-medium text-xs mt-3 bg-primary/10 p-3 rounded-lg border border-primary/20">{result.stateNote}</p>
                                                )}
                                            </CardContent>
                                        </Card>

                                        {result.hasIssues && result.flags?.length > 0 ? (
                                            <Card className="bg-card border-red-500/30 shadow-2xl overflow-hidden border">
                                                <CardHeader className="bg-red-500/10 border-b border-red-500/20 pb-4 flex flex-row items-center space-x-3">
                                                    <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
                                                    <CardTitle className="text-xs font-bold text-red-400 uppercase tracking-widest m-0">Pay Problems Found</CardTitle>
                                                </CardHeader>
                                                <CardContent className="pt-6">
                                                    <ul className="space-y-4">
                                                        {result.flags.map((flag: string, idx: number) => (
                                                            <li key={idx} className="flex items-start bg-red-500/5 p-4 rounded-lg border border-red-500/10">
                                                                <AlertTriangle className="h-5 w-5 text-red-500 mr-3 shrink-0 mt-0.5" />
                                                                <span className="text-red-200/90 font-medium leading-relaxed">{flag}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                    {result.nextStep && (
                                                        <p className="text-foreground/80 font-medium text-sm mt-4 p-3 bg-secondary/50 rounded-lg border border-border">{result.nextStep}</p>
                                                    )}

                                                    {/* Emergency Copilot Prompt Card */}
                                                    {result.copilotPrompt && (
                                                        <div className="mt-6 pt-6 border-t border-border/50 space-y-4">
                                                            <div className="flex items-center space-x-2">
                                                                <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></div>
                                                                <p className="font-bold text-red-400 text-xs tracking-widest uppercase">Action Needed — Get Help from the AI Chat</p>
                                                            </div>
                                                            <p className="text-muted-foreground text-xs font-medium leading-relaxed">
                                                                Copy this message and paste it in the AI chat for step-by-step help with your pay issue.
                                                            </p>
                                                            <div className="relative bg-secondary/80 border border-border rounded-xl p-4 group shadow-inner">
                                                                <p className="text-foreground/90 text-sm font-medium leading-relaxed pr-8">{result.copilotPrompt}</p>
                                                                <button
                                                                    onClick={() => {
                                                                        navigator.clipboard.writeText(result.copilotPrompt);
                                                                        setCopied(true);
                                                                        setTimeout(() => setCopied(false), 2000);
                                                                    }}
                                                                    className="absolute top-3 right-3 text-xs font-bold uppercase tracking-widest text-primary hover:text-primary/80 bg-primary/10 hover:bg-primary/20 px-2 py-1 rounded-md border border-primary/20 transition-all"
                                                                >
                                                                    {copied ? '✓ Copied' : 'Copy'}
                                                                </button>
                                                            </div>
                                                            <Link to="/chat">
                                                                <Button className="w-full font-bold uppercase tracking-widest bg-red-600 hover:bg-red-700 text-white h-14 shadow-lg shadow-red-600/20 transition-all text-sm mt-2">
                                                                    Open AI Chat Now →
                                                                </Button>
                                                            </Link>
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        ) : (
                                            <Card className="bg-card border-emerald-500/30 shadow-2xl border">
                                                <CardHeader className="bg-emerald-500/10 border-b border-emerald-500/20 pb-4 flex flex-row items-center space-x-3">
                                                    <CheckCircle className="h-5 w-5 text-emerald-500" />
                                                    <CardTitle className="text-xs font-bold text-emerald-400 uppercase tracking-widest m-0">Your Pay Looks Good</CardTitle>
                                                </CardHeader>
                                                <CardContent className="pt-6">
                                                    <p className="text-emerald-200/80 font-medium leading-relaxed bg-emerald-500/5 p-4 rounded-lg border border-emerald-500/10">{result.nextStep || 'Your pay appears to be compliant based on the information provided.'}</p>
                                                </CardContent>
                                            </Card>
                                        )}
                                    </>
                                )}
                            </div>
                        ) : (
                            <Card className="bg-card border-dashed border-2 border-border shadow-none h-full flex flex-col items-center justify-center min-h-[350px] bg-secondary/10">
                                <CardContent className="text-center p-8 flex flex-col items-center justify-center text-muted-foreground/50">
                                    <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-6 border border-border">
                                        <Calculator className="h-8 w-8 text-muted-foreground/50" />
                                    </div>
                                    <span className="font-bold uppercase tracking-widest text-xs text-muted-foreground/70 mb-2">Enter your details to get started</span>
                                    <span className="text-sm font-medium">Type in your hours and pay rate to check if you were paid correctly.</span>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

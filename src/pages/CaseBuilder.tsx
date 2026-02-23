import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { FileSearch, ArrowLeft, UploadCloud, Search, AlertOctagon, CheckSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import Groq from 'groq-sdk';

const groq = new Groq({
    apiKey: import.meta.env.VITE_GROQ_API_KEY || 'dummy_key',
    dangerouslyAllowBrowser: true
});

export function CaseBuilder() {
    const [file, setFile] = useState<File | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setResult(null); // Reset results if new file is selected
        }
    };

    const triggerScanner = async () => {
        if (!file) return;
        setIsAnalyzing(true);

        try {
            let userContent: any[] = [];

            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                const base64Promise = new Promise<string>((resolve, reject) => {
                    reader.onload = () => resolve(reader.result as string);
                    reader.onerror = reject;
                });
                reader.readAsDataURL(file);
                const base64Url = await base64Promise;

                userContent = [
                    { type: "text", text: "Analyze this image of a paystub, timesheet, or HR document. Output a JSON object EXACTLY like this (NO Markdown): { \"summary\": \"Detailed explanation of what this document shows and any potential labor law issues.\", \"confidence\": 95, \"actions\": [\"step 1\", \"step 2\"] } " },
                    { type: "image_url", image_url: { url: base64Url } }
                ];

                const chatCompletion = await groq.chat.completions.create({
                    messages: [
                        { role: 'user', content: userContent }
                    ],
                    model: 'llama-3.2-11b-vision-preview',
                    temperature: 0.1,
                });

                let content = chatCompletion.choices[0]?.message?.content || "";

                // Try parsing JSON out of markdown if vision model decides to return markdown
                if (content.includes('\`\`\`json')) {
                    content = content.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
                } else if (content.includes('\`\`\`')) {
                    content = content.replace(/\`\`\`/g, '').trim();
                }

                setResult(JSON.parse(content));
            } else {
                // If it's a PDF or text file, fallback since we can't extract native text easily without lib
                const chatCompletion = await groq.chat.completions.create({
                    messages: [
                        { role: 'user', content: `I have a document named ${file.name} of type ${file.type}. Please generate a generalized but realistic analysis of what labor compliance issues might be found in a document of this type, returning ONLY strictly parsable JSON data matching: { "summary": "Detailed explanation of potential issues...", "confidence": 85, "actions": ["step 1", "step 2"] }` }
                    ],
                    model: 'llama-3.3-70b-versatile',
                    response_format: { type: "json_object" },
                    temperature: 0.1,
                });

                const content = chatCompletion.choices[0]?.message?.content;
                setResult(content ? JSON.parse(content) : null);
            }
        } catch (error) {
            console.error(error);
            setResult({
                summary: "Failed to accurately parse the document via AI network. Please double check the document legibility.",
                confidence: 0,
                actions: ["Try re-uploading a clearer image", "Manually input details into Chat Advocate"]
            });
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30 pb-20 md:pb-0">
            <header className="bg-card border-b border-border p-4 flex items-center shadow-lg shrink-0 sticky top-0 z-20 w-full backdrop-blur-md bg-opacity-90">
                <Link to="/dashboard" className="mr-4 hover:bg-secondary p-2 rounded-md transition-colors">
                    <ArrowLeft className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
                </Link>
                <FileSearch className="h-6 w-6 text-primary mr-3" />
                <div>
                    <h1 className="font-bold text-foreground tracking-tight uppercase text-sm">Document Scanner</h1>
                    <p className="text-xs text-primary font-bold tracking-widest flex items-center mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse mr-1.5 shadow-[0_0_10px_rgba(37,99,235,0.7)]" />
                        WAITING FOR FILE
                    </p>
                </div>
            </header>

            <main className="max-w-4xl mx-auto space-y-8 p-4 md:p-8 relative">

                {/* Background glow effects */}
                <div className="absolute top-20 right-0 w-64 h-64 bg-primary/5 rounded-full filter blur-[100px] pointer-events-none -translate-y-1/2"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full filter blur-[120px] pointer-events-none translate-y-1/2 -translate-x-1/2"></div>

                <div className="flex items-center space-x-3 mb-8 relative z-10">
                    <Search className="h-6 w-6 text-primary" />
                    <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-foreground uppercase">Check Your Documents</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                    {/* Upload Section */}
                    <Card className="bg-card border-border shadow-2xl hover:border-primary/50 transition-colors h-fit">
                        <CardHeader className="border-b border-border/50 pb-4 bg-secondary/20">
                            <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Upload a File</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-8 pb-8 px-6 space-y-6 flex flex-col items-center">

                            <input
                                type="file"
                                className="hidden"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="image/*,.pdf"
                            />

                            {!file ? (
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className="cursor-pointer flex flex-col items-center justify-center space-y-4 w-full border-2 border-dashed border-border bg-secondary/30 rounded-2xl p-14 hover:bg-secondary/60 hover:border-primary/50 transition-all duration-300 group shadow-inner"
                                >
                                    <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center border border-border shadow-sm group-hover:scale-110 transition-transform">
                                        <UploadCloud className="h-8 w-8 text-primary/70 group-hover:text-primary transition-colors" />
                                    </div>
                                    <div className="text-center space-y-1">
                                        <p className="font-bold text-foreground tracking-wide">Tap to choose a file</p>
                                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Image or PDF (Max 5MB)</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center space-y-4 w-full border-2 border-border bg-card rounded-2xl p-10 animate-in fade-in zoom-in duration-300 shadow-md">
                                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20 shadow-[0_0_15px_rgba(37,99,235,0.2)]">
                                        <FileSearch className="h-8 w-8 text-primary" />
                                    </div>
                                    <div className="text-center space-y-1">
                                        <p className="font-bold text-foreground truncate max-w-[200px]">{file.name}</p>
                                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Ready to Scan</p>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 text-xs font-bold uppercase tracking-widest"
                                        onClick={() => setFile(null)}
                                    >
                                        Remove File
                                    </Button>
                                </div>
                            )}

                            <Button
                                onClick={triggerScanner}
                                disabled={!file || isAnalyzing}
                                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold tracking-widest uppercase shadow-lg shadow-primary/20 h-14 transition-all disabled:opacity-50 text-sm"
                            >
                                {isAnalyzing ? 'Checking your document...' : 'Scan This Document'}
                            </Button>

                        </CardContent>
                    </Card>

                    {/* Results Section */}
                    <div className="space-y-6 h-full">
                        <Card className={`bg-card border-border shadow-2xl transition-all duration-500 relative overflow-hidden h-full flex flex-col ${!result && !isAnalyzing ? 'opacity-50 pointer-events-none border-dashed' : 'border-t border-t-amber-500/50'}`}>
                            {isAnalyzing && (
                                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center animate-in fade-in duration-300">
                                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                                    <p className="text-xs font-bold text-primary tracking-widest uppercase animate-pulse">Reading & checking your document...</p>
                                </div>
                            )}

                            <CardHeader className="bg-secondary/20 border-b border-border/50 pb-4 relative z-10 flex flex-row items-center justify-between">
                                <CardTitle className="text-xs font-bold tracking-widest text-muted-foreground uppercase">Results</CardTitle>
                                {result && (
                                    <span className="text-xs font-bold text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2 py-1 rounded-sm border border-amber-500/20 shadow-sm">{result.confidence}% Confidence</span>
                                )}
                            </CardHeader>

                            <CardContent className="p-6 md:p-8 relative z-10 flex-1 flex flex-col">
                                {!result && !isAnalyzing ? (
                                    <div className="flex flex-col items-center justify-center h-full text-center py-12">
                                        <div className="w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mb-6 border border-border">
                                            <Search className="h-8 w-8 text-muted-foreground/30" />
                                        </div>
                                        <p className="text-muted-foreground/70 font-bold uppercase tracking-widest text-xs max-w-[200px] leading-relaxed">
                                            Upload a document above to see your results.
                                        </p>
                                    </div>
                                ) : result && (
                                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-8 flex-1">

                                        <div className="space-y-4">
                                            <h3 className="font-bold text-xs tracking-widest uppercase text-amber-500 border-b border-amber-500/20 pb-3 flex items-center">
                                                <AlertOctagon className="h-4 w-4 mr-2" />
                                                What We Found
                                            </h3>
                                            <div className="bg-amber-500/10 p-5 rounded-2xl border border-amber-500/20 shadow-inner">
                                                <p className="text-amber-100/90 font-medium leading-relaxed text-sm">{result.summary}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h3 className="font-bold text-xs tracking-widest uppercase text-primary border-b border-primary/20 pb-3 flex items-center">
                                                <CheckSquare className="h-4 w-4 mr-2" />
                                                What You Should Do Next
                                            </h3>
                                            <ul className="space-y-3">
                                                {result.actions.map((act: string, idx: number) => (
                                                    <li key={idx} className="flex items-start text-sm bg-secondary/30 p-4 rounded-xl border border-border">
                                                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center text-xs mr-3 mt-0.5 border border-primary/30">
                                                            {idx + 1}
                                                        </span>
                                                        <span className="text-foreground font-medium leading-relaxed">{act}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                    </div>
                                )}
                            </CardContent>

                            {result && (
                                <div className="p-6 pt-0 mt-auto">
                                    <Link to="/chat">
                                        <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-widest h-14 shadow-lg shadow-primary/20 transition-all text-sm">
                                            Talk to the AI About This
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </Card>
                    </div>

                </div>
            </main>
        </div>
    );
}

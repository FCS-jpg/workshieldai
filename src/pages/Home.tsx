import { Link } from 'react-router-dom';
import { Shield, ArrowRight, Play, MessageSquareWarning, FileSearch, ShieldCheck, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function Home() {
    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
            {/* Navigation */}
            <nav className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50 shadow-sm">
                <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <Shield className="h-8 w-8 text-primary group-hover:scale-110 transition-transform duration-300" />
                        <span className="font-extrabold text-2xl tracking-tight text-foreground uppercase">WorkShield AI</span>
                    </div>
                    <div className="hidden md:flex items-center space-x-8">
                        <Link to="/auth">
                            <span className="text-sm font-bold text-foreground uppercase tracking-widest hover:text-primary transition-colors">Login</span>
                        </Link>
                        <Link to="/auth">
                            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 h-12 shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] transition-all uppercase tracking-widest transform hover:-translate-y-0.5">
                                Get Started
                            </Button>
                        </Link>
                    </div>
                    {/* Mobile nav button */}
                    <div className="md:hidden">
                        <Link to="/auth">
                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-5 h-10 uppercase tracking-widest text-xs">
                                Get Started
                            </Button>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <main>
                <section className="relative pt-16 pb-20 md:pt-24 md:pb-32 overflow-hidden px-6 lg:px-0 bg-[#09090b]">
                    {/* Abstract background grids/blobs */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60rem] h-[60rem] bg-primary/20 rounded-full mix-blend-screen filter blur-[120px] opacity-50 animate-pulse pointer-events-none"></div>

                    <div className="max-w-4xl mx-auto text-center relative z-10 px-4">
                        <div className="inline-flex items-center px-4 py-2 bg-secondary border border-border rounded-full text-xs font-bold text-muted-foreground uppercase tracking-widest mb-8 shadow-sm">
                            <span className="flex h-2 w-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
                            Active & Secure • Your Data is Protected
                        </div>
                        <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tighter text-foreground mb-6 md:mb-8 leading-[1.1]">
                            Your Personal <span className="text-primary drop-shadow-[0_0_15px_rgba(37,99,235,0.5)]">Workplace Helper.</span>
                        </h1>
                        <p className="text-base md:text-xl text-muted-foreground mb-10 md:mb-12 max-w-2xl mx-auto leading-relaxed font-medium">
                            Upload your paystub. Log what happened at work. Get help asking for what you deserve. WorkShield AI is the free tool that helps workers like you spot pay problems and stand up for your rights.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                            <Link to="/auth" className="w-full sm:w-auto">
                                <Button className="w-full sm:w-auto h-16 px-10 bg-primary hover:bg-primary/90 text-primary-foreground text-lg font-bold shadow-[0_0_30px_rgba(37,99,235,0.4)] transition-all uppercase tracking-widest group">
                                    Get Started Free <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-2 transition-transform" />
                                </Button>
                            </Link>
                            <Link to="/auth" className="w-full sm:w-auto">
                                <Button variant="outline" className="w-full sm:w-auto h-16 px-10 text-lg font-bold bg-transparent text-foreground border-border hover:bg-secondary hover:text-primary transition-colors uppercase tracking-widest shadow-sm">
                                    <Play className="mr-2 h-5 w-5 fill-current" /> See How It Works
                                </Button>
                            </Link>
                        </div>
                    </div>
                </section>

                <section className="py-24 border-b border-border bg-card/50 relative overflow-hidden hidden md:block">
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[30rem] h-[30rem] bg-amber-500/5 rounded-full filter blur-[100px] pointer-events-none"></div>
                    <div className="max-w-7xl mx-auto px-6 text-center">
                        <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-10">Used By Workers At</p>
                        <div className="flex flex-wrap justify-center gap-12 md:gap-24 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                            {/* Fictional Logos */}
                            <div className="text-2xl font-black tracking-tighter text-foreground uppercase">Amazonia Logisx</div>
                            <div className="text-2xl font-black tracking-tighter text-foreground uppercase">Uber Fleet</div>
                            <div className="text-2xl font-black tracking-tighter text-foreground uppercase">MegaMart</div>
                            <div className="text-2xl font-black tracking-tighter text-foreground uppercase">CareNet Health</div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section id="features" className="py-32 bg-background relative overflow-hidden">
                    <div className="max-w-7xl mx-auto px-6 relative z-10">
                        <div className="text-center mb-20">
                            <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight text-foreground uppercase mb-4">What WorkShield Can Do For You</h2>
                            <p className="text-muted-foreground font-medium max-w-xl mx-auto text-base md:text-lg">Four easy-to-use tools built to protect your paycheck and help you speak up at work.</p>
                        </div>
                        <div className="grid md:grid-cols-3 gap-8">
                            <Card className="bg-card border-border shadow-xl relative overflow-hidden group hover:-translate-y-2 transition-transform duration-300 hover:shadow-2xl hover:border-primary/50">
                                <div className="p-10 flex flex-col h-full">
                                    <div className="w-16 h-16 bg-secondary/50 rounded-2xl flex items-center justify-center mb-8 border border-border group-hover:bg-primary transition-colors duration-300">
                                        <MessageSquareWarning className="h-8 w-8 text-primary group-hover:text-primary-foreground transition-colors" />
                                    </div>
                                    <h3 className="text-2xl font-extrabold text-foreground mb-4 uppercase tracking-tight">AI Legal Helper</h3>
                                    <p className="text-muted-foreground font-medium leading-relaxed">
                                        Ask questions and get simple answers about your rights at work. Find out what to do if your boss is treating you unfairly, you're not getting breaks, or you think you've been retaliated against.
                                    </p>
                                </div>
                            </Card>

                            <Card className="bg-card border-border shadow-xl relative overflow-hidden group hover:-translate-y-2 transition-transform duration-300 hover:shadow-2xl hover:border-primary/50">
                                <div className="p-10 flex flex-col h-full">
                                    <div className="w-16 h-16 bg-secondary/50 rounded-2xl flex items-center justify-center mb-8 border border-border group-hover:bg-primary transition-colors duration-300">
                                        <FileSearch className="h-8 w-8 text-primary group-hover:text-primary-foreground transition-colors" />
                                    </div>
                                    <h3 className="text-2xl font-extrabold text-foreground mb-4 uppercase tracking-tight">AI Document Checker</h3>
                                    <p className="text-muted-foreground font-medium leading-relaxed">
                                        Upload a photo of your schedule or paystub. The AI reads it and tells you if anything looks wrong — like missing pay or hours that weren't counted — no math required.
                                    </p>
                                </div>
                            </Card>

                            <Card className="bg-card border-border shadow-xl relative overflow-hidden group hover:-translate-y-2 transition-transform duration-300 hover:shadow-2xl hover:border-primary/50">
                                <div className="p-10 flex flex-col h-full">
                                    <div className="w-16 h-16 bg-secondary/50 rounded-2xl flex items-center justify-center mb-8 border border-border group-hover:bg-primary transition-colors duration-300">
                                        <ShieldCheck className="h-8 w-8 text-primary group-hover:text-primary-foreground transition-colors" />
                                    </div>
                                    <h3 className="text-2xl font-extrabold text-foreground mb-4 uppercase tracking-tight">Raise & Script Helper</h3>
                                    <p className="text-muted-foreground font-medium leading-relaxed">
                                        Not sure how to ask for a raise or a schedule change? The AI writes the exact words for you — so you feel confident walking into that conversation.
                                    </p>
                                </div>
                            </Card>
                        </div>
                    </div>
                    {/* Background decor */}
                    <div className="absolute left-0 bottom-0 w-full h-[500px] bg-gradient-to-t from-primary/5 to-transparent pointer-events-none"></div>
                </section>

                {/* Founders Section */}
                <section className="py-24 bg-card/30 border-t border-b border-border relative overflow-hidden">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
                    <div className="max-w-5xl mx-auto px-6 relative z-10">
                        <div className="text-center mb-14">
                            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-3">The People Behind It</p>
                            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground uppercase mb-4">Meet the Founders</h2>
                            <p className="text-muted-foreground font-medium max-w-lg mx-auto">
                                Built by people who believe every worker deserves to know their rights — no lawyer required.
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-8 justify-center items-stretch">

                            {/* Founder Card — Ali */}
                            <div className="flex-1 max-w-sm mx-auto sm:mx-0 bg-card border border-border rounded-3xl p-8 flex flex-col items-center text-center shadow-xl hover:border-primary/40 hover:-translate-y-1 transition-all duration-300 group">
                                <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors shadow-[0_0_20px_rgba(37,99,235,0.15)]">
                                    <span className="text-2xl font-extrabold text-primary tracking-tight">AM</span>
                                </div>
                                <h3 className="text-xl font-extrabold text-foreground tracking-tight mb-1">Ali Makhmudov</h3>
                                <p className="text-xs font-bold text-primary uppercase tracking-widest mb-4">Founder</p>
                                <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                                    Passionate about using technology to level the playing field for hourly and frontline workers everywhere.
                                </p>
                            </div>

                            {/* Co-Founder Card — Adith */}
                            <div className="flex-1 max-w-sm mx-auto sm:mx-0 bg-card border border-border rounded-3xl p-8 flex flex-col items-center text-center shadow-xl hover:border-primary/40 hover:-translate-y-1 transition-all duration-300 group">
                                <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors shadow-[0_0_20px_rgba(37,99,235,0.15)]">
                                    <span className="text-2xl font-extrabold text-primary tracking-tight">AV</span>
                                </div>
                                <h3 className="text-xl font-extrabold text-foreground tracking-tight mb-1">Adith Vemireddy</h3>
                                <p className="text-xs font-bold text-primary uppercase tracking-widest mb-4">Co-Founder</p>
                                <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                                    Dedicated to building tools that are simple, powerful, and actually useful for real people on the job.
                                </p>
                            </div>

                        </div>
                    </div>
                </section>

                {/* Proof Section / Final CTA */}
                <section className="py-16 md:py-32 bg-primary relative overflow-hidden text-center text-primary-foreground">
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
                    <div className="max-w-4xl mx-auto px-6 relative z-10">
                        <Zap className="h-16 w-16 mx-auto mb-8 opacity-80" />
                        <h2 className="text-4xl md:text-6xl font-extrabold tracking-tighter mb-8 uppercase leading-tight">
                            Stop Wondering. <br /> Start Getting Answers.
                        </h2>
                        <p className="text-xl mb-12 opacity-90 font-medium max-w-2xl mx-auto">
                            It can be hard to know your rights when you're working long shifts. WorkShield AI puts the information and tools you need right in your hands — for free.
                        </p>
                        <Link to="/auth">
                            <Button className="h-16 px-12 bg-background hover:bg-secondary text-primary font-extrabold text-lg shadow-2xl transition-transform hover:scale-105 uppercase tracking-widest border border-border">
                                Create Your Free Account
                            </Button>
                        </Link>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="bg-background py-12 border-t border-border text-center">
                <div className="max-w-6xl mx-auto px-6 flex flex-col items-center">
                    <Shield className="h-8 w-8 text-primary/50 mb-4" />
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                        WorkShield AI • Built for Everyday Workers
                    </p>
                    <p className="text-xs text-muted-foreground/50 mt-2 font-medium">
                        Not official legal counsel. For informational and strategic purposes only.
                    </p>
                </div>
            </footer>
        </div>
    );
}

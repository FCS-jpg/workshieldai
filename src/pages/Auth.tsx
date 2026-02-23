import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Shield, Lock, ArrowLeft } from 'lucide-react';

export function Auth() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const { error, data } = isSignUp
            ? await supabase.auth.signUp({ email, password })
            : await supabase.auth.signInWithPassword({ email, password });

        if (error) {
            setError(error.message);
        } else if (data) {
            navigate('/dashboard');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center p-4 font-sans relative overflow-hidden">
            <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full filter blur-[100px] pointer-events-none -translate-x-1/2 -translate-y-1/2"></div>

            <div className="w-full max-w-md mb-8 relative z-10 flex flex-col items-center">
                <Link to="/" className="self-start inline-flex items-center text-muted-foreground font-bold uppercase tracking-widest text-xs hover:text-primary transition-colors mb-6">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Return to Homepage
                </Link>
                <div className="flex items-center">
                    <Shield className="h-8 w-8 text-primary mr-3" />
                    <span className="font-extrabold text-2xl tracking-tight text-foreground uppercase">WorkShield AI</span>
                </div>
            </div>

            <Card className="w-full max-w-md bg-card border-border shadow-2xl relative z-10 border-t-4 border-t-primary">
                <CardHeader className="space-y-1 pb-4 text-center">
                    <CardTitle className="text-xl font-bold text-foreground uppercase tracking-tight">
                        {isSignUp ? 'Create Your Account' : 'Welcome Back'}
                    </CardTitle>
                    <CardDescription className="text-muted-foreground font-medium">
                        {isSignUp ? 'Sign up below to get started for free' : 'Enter your email and password to log in'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                    <form onSubmit={handleAuth} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-muted-foreground font-bold uppercase tracking-wider text-xs">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="m@example.com"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="bg-secondary border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:ring-primary h-12 shadow-inner"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-muted-foreground font-bold uppercase tracking-wider text-xs">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="bg-secondary border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:ring-primary h-12 shadow-inner"
                            />
                        </div>
                        {error && <p className="text-red-400 text-sm font-bold bg-red-500/10 p-3 rounded-md border border-red-500/20">{error}</p>}

                        <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-12 mt-6 shadow-sm transition-all uppercase tracking-widest text-sm" type="submit" disabled={loading}>
                            {loading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Log In')}
                        </Button>
                    </form>



                </CardContent>
                <CardFooter className="flex flex-col border-t border-border bg-secondary/30 p-6 rounded-b-xl">
                    <p className="text-center text-sm text-muted-foreground mt-2 mb-6 font-medium">
                        {isSignUp ? "Already have an account?" : "Don't have an account yet?"}{" "}
                        <button
                            type="button"
                            className="underline text-primary font-bold hover:text-primary/80 transition-colors uppercase tracking-wider text-xs ml-1"
                            onClick={() => setIsSignUp(!isSignUp)}
                        >
                            {isSignUp ? 'Log In' : 'Sign Up Free'}
                        </button>
                    </p>
                    <div className="flex items-center justify-center p-3 bg-emerald-500/10 text-emerald-400 rounded-md border border-emerald-500/20 w-full shadow-sm">
                        <Lock className="h-4 w-4 mr-2" />
                        <span className="text-xs font-bold tracking-widest uppercase">Your data is secure & encrypted</span>
                    </div>
                </CardFooter>
            </Card>

            <p className="mt-8 text-xs text-muted-foreground/60 font-bold tracking-widest uppercase">
                WorkShield AI • Free for all workers
            </p>
        </div>
    );
}

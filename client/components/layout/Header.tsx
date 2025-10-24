import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import AddSoilModal from "@/components/Soil/AddSoilModal";

export default function Header() {
  const { pathname } = useLocation();
  const { user, signIn, signUp, signOut, firebaseIsConfigured } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    try {
      setError(null);
      if (mode === "signin") await signIn(email, password);
      else await signUp(email, password);
      setEmail(""); setPassword("");
      const el = document.querySelector<HTMLButtonElement>("button[data-close-auth]");
      el?.click();
    } catch (e: any) {
      setError(e?.message ?? "Authentication error");
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-xl">
          <img src="/logo.svg" alt="Soil Farming Agent Logo" className="h-8 w-8" />
          <span>Soil Farming Agent</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link to="/" className={pathname === "/" ? "text-foreground" : "text-muted-foreground hover:text-foreground"}>Home</Link>
          <Link to="/soils" className={pathname.startsWith("/soils") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}>Soil Details</Link>
          <Link to="/admin" className={pathname.startsWith("/admin") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}>Admin</Link>
        </nav>
        <div className="flex items-center gap-2">
          <AddSoilModal />
          {!firebaseIsConfigured && (
            <span className="text-xs text-muted-foreground hidden sm:block">Configure Firebase to enable Auth</span>
          )}
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">{user.email}</span>
              <Button variant="outline" onClick={() => signOut()}>Sign out</Button>
            </div>
          ) : (
            <Dialog>
              <DialogTrigger asChild>
                <Button>Sign in</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{mode === "signin" ? "Sign in" : "Create an account"}</DialogTitle>
                </DialogHeader>
                {!firebaseIsConfigured && (
                  <p className="text-xs text-muted-foreground">Firebase is not configured. You can still explore the app without auth.</p>
                )}
                <div className="grid gap-3 py-2">
                  <div className="grid gap-1">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                  </div>
                  <div className="grid gap-1">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                  </div>
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <div className="flex items-center justify-between">
                  <Button onClick={submit}>{mode === "signin" ? "Sign in" : "Sign up"}</Button>
                  <button className="text-sm text-primary hover:underline" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
                    {mode === "signin" ? "Create account" : "Have an account? Sign in"}
                  </button>
                </div>
                <button data-close-auth className="hidden" />
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
    </header>
  );
}

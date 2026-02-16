"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { BookOpen, Film, Music, Headphones } from "lucide-react";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
      } else {
        setMessage("Check your email for a confirmation link.");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setError(error.message);
      } else {
        window.location.href = "/dashboard";
      }
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="text-center mb-10">
          <h1 className="font-serif text-5xl font-bold text-warm-gold mb-3">
            Recall
          </h1>
          <p className="text-warm-text-muted text-lg">
            Your personal media diary
          </p>
        </div>

        {/* Floating icons */}
        <div className="flex justify-center gap-6 mb-8 text-warm-text-muted/40">
          <BookOpen className="w-6 h-6" />
          <Film className="w-6 h-6" />
          <Music className="w-6 h-6" />
          <Headphones className="w-6 h-6" />
        </div>

        {/* Auth form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 bg-warm-surface border border-warm-border rounded-lg text-warm-text placeholder:text-warm-text-muted/50 focus-ring transition-colors"
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-3 bg-warm-surface border border-warm-border rounded-lg text-warm-text placeholder:text-warm-text-muted/50 focus-ring transition-colors"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm animate-fade-in">{error}</p>
          )}
          {message && (
            <p className="text-green-400 text-sm animate-fade-in">{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-warm-gold hover:bg-warm-gold-light text-warm-bg font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "..." : isSignUp ? "Create Account" : "Sign In"}
          </button>
        </form>

        <button
          onClick={() => {
            setIsSignUp(!isSignUp);
            setError(null);
            setMessage(null);
          }}
          className="w-full mt-4 text-sm text-warm-text-muted hover:text-warm-gold transition-colors"
        >
          {isSignUp
            ? "Already have an account? Sign in"
            : "Need an account? Sign up"}
        </button>
      </div>
    </div>
  );
}

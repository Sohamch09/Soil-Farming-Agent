import { useEffect, useState } from "react";
import { onAuth, signIn, signOut, signUp, firebaseIsConfigured } from "@/services/firebase";

export function useAuth() {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsub: any;
    (async () => {
      unsub = await onAuth((u) => {
        setUser(u);
        setLoading(false);
      });
    })();
    return () => { if (unsub) unsub(); };
  }, []);

  return {
    user,
    loading,
    firebaseIsConfigured,
    signIn,
    signUp,
    signOut,
  };
}

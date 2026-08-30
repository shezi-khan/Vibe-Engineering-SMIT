"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type User = {
  email: string | undefined;
  display_name?: string;
};

export default function UserProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function loadUser() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        const { data: profile } = await supabase
          .from("user_profiles")
          .select("display_name")
          .eq("id", authUser.id)
          .single();

        setUser({
          email: authUser.email,
          display_name: profile?.display_name,
        });
      }
    }

    loadUser();
  }, [supabase]);

  const displayName = user?.display_name || user?.email?.split("@")[0] || "User";

  const handleProfile = () => {
    router.push("/profile");
    setIsOpen(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-white border border-navy/20 rounded-lg text-navy font-medium hover:bg-gray-50 transition-colors flex items-center gap-2"
      >
        <span className="w-8 h-8 bg-blue rounded-full flex items-center justify-center text-white text-sm font-bold">
          {displayName.charAt(0).toUpperCase()}
        </span>
        <span className="max-w-[100px] truncate text-sm">{displayName}</span>
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-navy/20 rounded-lg shadow-lg z-50">
          <div className="p-3 border-b border-navy/10">
            <p className="text-sm text-muted">{user?.email}</p>
          </div>

          <button
            onClick={handleProfile}
            className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors text-navy"
          >
            Profile Settings
          </button>

          <button
            onClick={handleSignOut}
            className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors text-red-600 border-t border-navy/10"
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getUserProfile, updateUserProfile, createUserProfile } from "@/lib/board-actions";
import UserProfile from "@/components/UserProfile";

type Profile = {
  id: string;
  display_name: string;
  avatar_url?: string;
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function loadProfile() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push("/login");
          return;
        }

        const { data: existingProfile } = await supabase
          .from("user_profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (existingProfile) {
          setProfile(existingProfile);
          setDisplayName(existingProfile.display_name);
        } else {
          // Create default profile
          const defaultName = user.email?.split("@")[0] || "User";
          await createUserProfile(defaultName);
          setProfile({ id: user.id, display_name: defaultName });
          setDisplayName(defaultName);
        }
      } catch (err) {
        setError((err as Error).message || "Failed to load profile");
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, [supabase, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setError("Display name is required");
      return;
    }

    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      await updateUserProfile({ display_name: displayName });
      setSuccess("Profile updated successfully");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError((err as Error).message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between border-b border-navy/10 bg-white px-6 py-4">
        <h1 className="text-xl font-semibold text-navy">Profile Settings</h1>
        <UserProfile />
      </header>

      <main className="max-w-2xl mx-auto py-12 px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-navy mb-1">
                Email
              </label>
              <input
                type="email"
                value={profile?.id || ""}
                disabled
                className="w-full px-3 py-2 border border-navy/20 rounded-lg bg-gray-50 text-muted"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-navy mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your display name"
                className="w-full px-3 py-2 border border-navy/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue"
                disabled={isSaving}
              />
              <p className="text-xs text-muted mt-1">
                This name will be displayed across the app
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 bg-purple text-white py-2 rounded-lg font-medium hover:bg-purple/90 transition-colors disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 bg-gray-200 text-navy py-2 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Back
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

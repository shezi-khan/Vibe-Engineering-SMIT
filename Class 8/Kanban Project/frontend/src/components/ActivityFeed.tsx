"use client";

import { useEffect, useState } from "react";

type Activity = {
  id: string;
  action: string;
  entity_type: string;
  created_at: string;
  user: { display_name: string; id: string };
};

type Props = {
  boardId: string;
};

export default function ActivityFeed({ boardId }: Props) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadActivity() {
      try {
        const response = await fetch(`/api/activity?board_id=${boardId}&limit=20`);
        if (!response.ok) throw new Error("Failed to load activity");
        const data = await response.json();
        setActivities(data);
      } catch (error) {
        console.error("Error loading activity:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadActivity();
  }, [boardId]);

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      create_card: "Created card",
      update_card: "Updated card",
      delete_card: "Deleted card",
      move_card: "Moved card",
      comment: "Commented",
      add_member: "Added member",
      update_member: "Updated member",
      remove_member: "Removed member",
    };
    return labels[action] || action;
  };

  if (isLoading) {
    return <div className="text-center text-muted py-8">Loading activity...</div>;
  }

  if (activities.length === 0) {
    return <div className="text-center text-muted py-8">No activity yet</div>;
  }

  return (
    <div className="space-y-2">
      {activities.map((activity) => (
        <div key={activity.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
          <div className="flex-1">
            <p className="text-sm">
              <span className="font-medium text-navy">{activity.user.display_name}</span>
              {" "}
              <span className="text-muted">{getActionLabel(activity.action)}</span>
            </p>
            <p className="text-xs text-muted mt-1">
              {new Date(activity.created_at).toLocaleString()}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

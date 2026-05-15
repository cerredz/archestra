"use client";

import { useEffect, useMemo, useState } from "react";
import {
  SettingsBlock,
  SettingsSaveBar,
  SettingsSectionStack,
} from "@/components/settings/settings-block";
import { Input } from "@/components/ui/input";
import { PermissionButton } from "@/components/ui/permission-button";
import { Textarea } from "@/components/ui/textarea";
import {
  useAnnouncementSettings,
  useCreateAnnouncementSettings,
  useDeleteAnnouncementSettings,
  useUpdateAnnouncementSettings,
} from "@/lib/organization.query";

export default function AnnouncementsSettingsPage() {
  const { data: announcement, isPending } = useAnnouncementSettings();
  const createAnnouncement = useCreateAnnouncementSettings();
  const updateAnnouncement = useUpdateAnnouncementSettings();
  const deleteAnnouncement = useDeleteAnnouncementSettings();
  const [content, setContent] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  useEffect(() => {
    if (!announcement) return;
    setContent(announcement.content ?? "");
    setExpiresAt(toDateTimeLocalValue(announcement.expiresAt));
  }, [announcement]);

  const serverContent = announcement?.content ?? "";
  const serverExpiresAt = useMemo(
    () => toDateTimeLocalValue(announcement?.expiresAt ?? null),
    [announcement?.expiresAt],
  );
  const hasExistingAnnouncement = serverContent.trim().length > 0;
  const hasChanges = content !== serverContent || expiresAt !== serverExpiresAt;
  const isSaving =
    createAnnouncement.isPending ||
    updateAnnouncement.isPending ||
    deleteAnnouncement.isPending;
  const trimmedContent = content.trim();

  const handleSave = async () => {
    if (!trimmedContent) return;

    const body = {
      content: trimmedContent,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
    };

    if (hasExistingAnnouncement) {
      await updateAnnouncement.mutateAsync(body);
    } else {
      await createAnnouncement.mutateAsync(body);
    }
  };

  const handleCancel = () => {
    setContent(serverContent);
    setExpiresAt(serverExpiresAt);
  };

  const handleDelete = async () => {
    await deleteAnnouncement.mutateAsync();
    setContent("");
    setExpiresAt("");
  };

  return (
    <SettingsSectionStack>
      <SettingsBlock
        title="Site Announcement"
        description="Display a site-wide notification across the main app."
        control={
          <PermissionButton
            permissions={{ announcement: ["delete"] }}
            variant="outline"
            onClick={handleDelete}
            disabled={isSaving || !hasExistingAnnouncement}
          >
            Delete
          </PermissionButton>
        }
      >
        <div className="space-y-4">
          <Textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Maintenance starts at 10 PM UTC. [Status page](https://status.example.com)"
            className="min-h-36 resize-y"
            disabled={isPending || isSaving}
          />
          <div className="grid gap-2 sm:max-w-sm">
            <label
              className="text-sm font-medium"
              htmlFor="announcement-expiry"
            >
              Expiration
            </label>
            <Input
              id="announcement-expiry"
              type="datetime-local"
              value={expiresAt}
              onChange={(event) => setExpiresAt(event.target.value)}
              disabled={isPending || isSaving}
            />
          </div>
        </div>
      </SettingsBlock>
      <SettingsSaveBar
        hasChanges={hasChanges}
        isSaving={isSaving}
        permissions={{
          announcement: [hasExistingAnnouncement ? "update" : "create"],
        }}
        onSave={handleSave}
        onCancel={handleCancel}
        disabledSave={!trimmedContent}
      />
    </SettingsSectionStack>
  );
}

function toDateTimeLocalValue(value: string | null) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const timezoneOffsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - timezoneOffsetMs).toISOString().slice(0, 16);
}

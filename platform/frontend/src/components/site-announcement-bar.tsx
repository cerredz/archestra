"use client";

import { Megaphone } from "lucide-react";
import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useHasPermissions } from "@/lib/auth/auth.query";
import { useAnnouncementSettings } from "@/lib/organization.query";
import { cn } from "@/lib/utils";

const markdownComponents: Components = {
  p({ children }) {
    return <span>{children}</span>;
  },
  a({ children, href }) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="font-medium underline underline-offset-2"
      >
        {children}
      </a>
    );
  },
};

export function SiteAnnouncementBar() {
  const { data: canReadAnnouncement } = useHasPermissions({
    announcement: ["read"],
  });
  const { data: announcement } = useAnnouncementSettings(
    canReadAnnouncement === true,
  );

  if (!canReadAnnouncement || !isActiveAnnouncement(announcement)) {
    return null;
  }

  const content = announcement.content.trim();

  return (
    <div className="border-b border-amber-500/25 bg-amber-500/10 px-4 py-2 text-sm text-amber-950 dark:text-amber-100">
      <div className="mx-auto flex max-w-full items-start gap-2">
        <Megaphone className="mt-0.5 h-4 w-4 shrink-0" />
        <div
          className={cn(
            "min-w-0 flex-1 leading-5",
            "[&_ul]:ml-4 [&_ul]:inline [&_ul]:list-disc",
            "[&_ol]:ml-4 [&_ol]:inline [&_ol]:list-decimal",
            "[&_strong]:font-semibold [&_em]:italic [&_code]:rounded [&_code]:bg-background/40 [&_code]:px-1",
          )}
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={markdownComponents}
          >
            {content}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

function isActiveAnnouncement(
  announcement?: { content: string | null; expiresAt: string | null } | null,
): announcement is { content: string; expiresAt: string | null } {
  if (!announcement?.content?.trim()) {
    return false;
  }
  if (!announcement.expiresAt) {
    return true;
  }
  return new Date(announcement.expiresAt).getTime() > Date.now();
}

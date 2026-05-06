"use client";

import { create } from "zustand";
import type { LinkBlockRow, ProfileWithLinks, Socials } from "@/lib/profile";
import { parseCategories } from "@/lib/profile";

type DraftLink = {
  id: string;
  label: string;
  url: string;
  isHidden: boolean;
};

type ProfileDraft = {
  handle: string;
  displayName: string;
  title: string;
  bio: string;
  avatarUrl: string | null;
  isPublic: boolean;
  allowSearch: boolean;
  marqueeText: string;
  marqueeUrl: string;
  socials: Socials;
  themeKey: string;
  bgColor: string;
  buttonStyle: string;
  fontKey: string;
  isDark: boolean;
  proposalEnabled: boolean;
  proposalPosition: string;
  proposalMessage: string;
  proposalCategories: string[];
  subscriptionEnabled: boolean;
  links: DraftLink[];
};

type ProfileStore = {
  draft: ProfileDraft | null;
  hydrate: (server: ProfileWithLinks, parsedSocials: Socials) => void;
  setBasic: (
    patch: Partial<
      Pick<
        ProfileDraft,
        | "displayName"
        | "title"
        | "bio"
        | "avatarUrl"
        | "isPublic"
        | "allowSearch"
        | "marqueeText"
        | "marqueeUrl"
      >
    >
  ) => void;
  setSocial: (key: keyof Socials, value: string) => void;
  setThemePreset: (preset: {
    themeKey: string;
    bgColor: string;
    buttonStyle: string;
    isDark: boolean;
  }) => void;
  setBusiness: (
    patch: Partial<
      Pick<
        ProfileDraft,
        | "proposalEnabled"
        | "proposalPosition"
        | "proposalMessage"
        | "proposalCategories"
        | "subscriptionEnabled"
      >
    >
  ) => void;
  upsertLinkLocal: (link: DraftLink) => void;
  removeLinkLocal: (id: string) => void;
  reorderLinkLocal: (id: string, dir: "up" | "down") => void;
  syncLinksFromServer: (server: LinkBlockRow[]) => void;
};

function fromServerLinks(rows: LinkBlockRow[]): DraftLink[] {
  return rows.map((r) => ({
    id: r.id,
    label: r.label,
    url: r.url ?? "",
    isHidden: r.isHidden
  }));
}

export const useProfileStore = create<ProfileStore>((set) => ({
  draft: null,
  hydrate: (server, socials) =>
    set({
      draft: {
        handle: server.handle,
        displayName: server.displayName,
        title: server.title ?? "",
        bio: server.bio,
        avatarUrl: server.avatarUrl,
        isPublic: server.isPublic,
        allowSearch: server.allowSearch,
        marqueeText: server.marqueeText,
        marqueeUrl: server.marqueeUrl,
        socials,
        themeKey: server.themeKey,
        bgColor: server.bgColor,
        buttonStyle: server.buttonStyle,
        fontKey: server.fontKey,
        isDark: server.isDark,
        proposalEnabled: server.proposalEnabled,
        proposalPosition: server.proposalPosition,
        proposalMessage: server.proposalMessage,
        proposalCategories: parseCategories(server.proposalCategories),
        subscriptionEnabled: server.subscriptionEnabled,
        links: fromServerLinks(server.links)
      }
    }),
  setBasic: (patch) =>
    set((s) => (s.draft ? { draft: { ...s.draft, ...patch } } : s)),
  setSocial: (key, value) =>
    set((s) =>
      s.draft
        ? { draft: { ...s.draft, socials: { ...s.draft.socials, [key]: value } } }
        : s
    ),
  setThemePreset: (preset) =>
    set((s) => (s.draft ? { draft: { ...s.draft, ...preset } } : s)),
  setBusiness: (patch) =>
    set((s) => (s.draft ? { draft: { ...s.draft, ...patch } } : s)),
  upsertLinkLocal: (link) =>
    set((s) => {
      if (!s.draft) return s;
      const exists = s.draft.links.find((l) => l.id === link.id);
      const links = exists
        ? s.draft.links.map((l) => (l.id === link.id ? link : l))
        : [...s.draft.links, link];
      return { draft: { ...s.draft, links } };
    }),
  removeLinkLocal: (id) =>
    set((s) =>
      s.draft
        ? { draft: { ...s.draft, links: s.draft.links.filter((l) => l.id !== id) } }
        : s
    ),
  reorderLinkLocal: (id, dir) =>
    set((s) => {
      if (!s.draft) return s;
      const idx = s.draft.links.findIndex((l) => l.id === id);
      if (idx < 0) return s;
      const swap = dir === "up" ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= s.draft.links.length) return s;
      const next = [...s.draft.links];
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return { draft: { ...s.draft, links: next } };
    }),
  syncLinksFromServer: (rows) =>
    set((s) =>
      s.draft ? { draft: { ...s.draft, links: fromServerLinks(rows) } } : s
    )
}));

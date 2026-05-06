"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getOrCreateProfileForUser } from "@/lib/profile";
import { getThemeByKey } from "@/lib/profile-themes";
import { requireUserId } from "@/lib/session";

async function bump(handle: string) {
  revalidatePath("/app/profile-link");
  revalidatePath(`/u/${handle}`);
}

async function getMyProfileId(userId: string) {
  const profile = await getOrCreateProfileForUser(userId);
  return { id: profile.id, handle: profile.handle };
}

export async function updateProfileBasic(input: {
  displayName?: string;
  title?: string;
  bio?: string;
  avatarUrl?: string | null;
  isPublic?: boolean;
  allowSearch?: boolean;
  marqueeText?: string;
  marqueeUrl?: string;
  socials?: Record<string, string>;
}) {
  const userId = await requireUserId();
  const { id, handle } = await getMyProfileId(userId);
  const profile = await prisma.profile.findUniqueOrThrow({ where: { id } });
  await prisma.profile.update({
    where: { id },
    data: {
      displayName:
        input.displayName !== undefined
          ? input.displayName.trim() || profile.displayName
          : undefined,
      title: input.title,
      bio: input.bio,
      avatarUrl: input.avatarUrl,
      isPublic: input.isPublic,
      allowSearch: input.allowSearch,
      marqueeText: input.marqueeText,
      marqueeUrl: input.marqueeUrl,
      socials:
        input.socials !== undefined ? JSON.stringify(input.socials) : undefined
    }
  });
  await bump(handle);
}

export async function applyThemePreset(themeKey: string) {
  const preset = getThemeByKey(themeKey);
  if (preset.locked) return;
  const userId = await requireUserId();
  const { id, handle } = await getMyProfileId(userId);
  await prisma.profile.update({
    where: { id },
    data: {
      themeKey: preset.key,
      bgColor: preset.bgColor,
      buttonStyle: preset.buttonStyle,
      isDark: preset.isDark
    }
  });
  await bump(handle);
}

export async function updateBusiness(input: {
  proposalEnabled?: boolean;
  proposalPosition?: string;
  proposalMessage?: string;
  proposalCategories?: string[];
  subscriptionEnabled?: boolean;
}) {
  const userId = await requireUserId();
  const { id, handle } = await getMyProfileId(userId);
  await prisma.profile.update({
    where: { id },
    data: {
      proposalEnabled: input.proposalEnabled,
      proposalPosition: input.proposalPosition,
      proposalMessage: input.proposalMessage,
      proposalCategories:
        input.proposalCategories !== undefined
          ? JSON.stringify(input.proposalCategories)
          : undefined,
      subscriptionEnabled: input.subscriptionEnabled
    }
  });
  await bump(handle);
}

export async function createLink(input: { label: string; url: string }) {
  const userId = await requireUserId();
  const { id, handle } = await getMyProfileId(userId);
  const last = await prisma.linkBlock.findFirst({
    where: { profileId: id },
    orderBy: { order: "desc" }
  });
  await prisma.linkBlock.create({
    data: {
      profileId: id,
      label: input.label.trim() || "새 링크",
      url: input.url.trim() || null,
      order: (last?.order ?? -1) + 1
    }
  });
  await bump(handle);
}

export async function updateLink(
  linkId: string,
  input: { label?: string; url?: string; isHidden?: boolean }
) {
  const userId = await requireUserId();
  const link = await prisma.linkBlock.findUnique({
    where: { id: linkId },
    include: { profile: true }
  });
  if (!link || link.profile.userId !== userId) return;
  await prisma.linkBlock.update({ where: { id: linkId }, data: input });
  await bump(link.profile.handle);
}

export async function deleteLink(linkId: string) {
  const userId = await requireUserId();
  const link = await prisma.linkBlock.findUnique({
    where: { id: linkId },
    include: { profile: true }
  });
  if (!link || link.profile.userId !== userId) return;
  await prisma.linkBlock.delete({ where: { id: linkId } });
  await bump(link.profile.handle);
}

export async function moveLink(linkId: string, direction: "up" | "down") {
  const userId = await requireUserId();
  const target = await prisma.linkBlock.findUnique({
    where: { id: linkId },
    include: { profile: true }
  });
  if (!target || target.profile.userId !== userId) return;
  const neighbor = await prisma.linkBlock.findFirst({
    where: {
      profileId: target.profileId,
      order: direction === "up" ? { lt: target.order } : { gt: target.order }
    },
    orderBy: { order: direction === "up" ? "desc" : "asc" }
  });
  if (!neighbor) return;
  await prisma.$transaction([
    prisma.linkBlock.update({
      where: { id: target.id },
      data: { order: neighbor.order }
    }),
    prisma.linkBlock.update({
      where: { id: neighbor.id },
      data: { order: target.order }
    })
  ]);
  await bump(target.profile.handle);
}

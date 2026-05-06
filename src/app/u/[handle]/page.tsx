import { notFound } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";
import { Bell, Briefcase, ChevronRight, Instagram, Link2, Music2, Twitter, Youtube } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parseSocials } from "@/lib/profile";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";

function buttonClass(style: string, isDark: boolean) {
  const base = "block w-full px-5 py-3.5 text-[15px] font-semibold transition";
  if (style === "pill")
    return cn(base, "rounded-pill", isDark ? "bg-white text-ink" : "bg-ink text-white");
  if (style === "outline")
    return cn(
      base,
      "rounded-btn border-2",
      isDark ? "border-white/30 text-white" : "border-ink/20 text-ink"
    );
  if (style === "shadow")
    return cn(
      base,
      "rounded-btn shadow-card",
      isDark ? "bg-white/10 text-white" : "bg-white text-ink"
    );
  return cn(base, "rounded-btn", isDark ? "bg-white text-ink" : "bg-ink text-white");
}

export default async function PublicProfilePage({
  params
}: {
  params: { handle: string };
}) {
  const profile = await prisma.profile.findUnique({
    where: { handle: params.handle },
    include: {
      links: { where: { isHidden: false }, orderBy: { order: "asc" } }
    }
  });
  if (!profile || !profile.isPublic) notFound();

  // fire-and-forget visit logging
  const h = headers();
  prisma.profileVisit
    .create({
      data: {
        profileId: profile.id,
        ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
        ua: h.get("user-agent"),
        refer: h.get("referer")
      }
    })
    .catch(() => null);

  const socials = parseSocials(profile.socials);
  const initials = (profile.title || profile.displayName || profile.handle)
    .slice(0, 1)
    .toLowerCase();
  const isDark = profile.isDark;

  const ProposalButton = profile.proposalEnabled ? (
    <button
      type="button"
      className={cn(
        "flex w-full items-center justify-center gap-2 rounded-btn px-5 py-3.5 text-[14px] font-bold",
        isDark ? "bg-white text-ink" : "bg-ink text-white"
      )}
    >
      <Briefcase className="h-4 w-4" />
      비즈니스 제안하기
    </button>
  ) : null;

  return (
    <div className="min-h-screen" style={{ background: profile.bgColor }}>
      {profile.marqueeText && (
        <a
          href={profile.marqueeUrl || "#"}
          target={profile.marqueeUrl ? "_blank" : undefined}
          rel="noreferrer"
          className={cn(
            "block overflow-hidden whitespace-nowrap py-2 text-center text-[13px] font-medium",
            isDark ? "bg-white/10 text-white" : "bg-ink text-white"
          )}
        >
          {profile.marqueeText}
        </a>
      )}

      <div className="px-5 py-10">
        <div className="relative mx-auto flex w-full max-w-[480px] flex-col items-center">
          {profile.subscriptionEnabled && (
            <span
              className={cn(
                "absolute right-0 top-0 grid h-9 w-9 place-items-center rounded-full",
                isDark ? "bg-white/10 text-white" : "bg-white text-ink shadow-card"
              )}
            >
              <Bell className="h-4 w-4" />
            </span>
          )}

          <div
            className={cn(
              "grid h-24 w-24 place-items-center overflow-hidden rounded-full text-[34px] font-bold",
              isDark ? "bg-white/10 text-white" : "bg-bg-subtle text-ink"
            )}
          >
            {profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          {profile.title && (
            <h1
              className={cn(
                "mt-4 text-[22px] font-bold",
                isDark ? "text-white" : "text-ink"
              )}
            >
              {profile.title}
            </h1>
          )}
          <div
            className={cn(
              "text-[16px] font-bold",
              profile.title ? "mt-0" : "mt-5",
              isDark ? "text-white/80" : "text-ink-soft"
            )}
          >
            @{profile.handle}
          </div>

          {profile.bio && (
            <p
              className={cn(
                "mt-2 text-center text-[14px]",
                isDark ? "text-white/70" : "text-ink-soft"
              )}
            >
              {profile.bio}
            </p>
          )}

          <SocialRow socials={socials} isDark={isDark} />

          {profile.proposalEnabled && profile.proposalPosition === "top" && (
            <div className="mt-6 w-full">{ProposalButton}</div>
          )}

          <div className="mt-6 flex w-full flex-col gap-3">
            {profile.links.map((l) => (
              <a
                key={l.id}
                href={`/api/lnk/${l.id}`}
                target="_blank"
                rel="noreferrer"
                className={buttonClass(profile.buttonStyle, isDark)}
              >
                <span className="block truncate text-center">{l.label}</span>
              </a>
            ))}
            {profile.links.length === 0 && (
              <div
                className={cn(
                  "rounded-btn border border-dashed py-10 text-center text-[13px]",
                  isDark ? "border-white/20 text-white/50" : "border-line text-ink-mute"
                )}
              >
                아직 등록된 링크가 없어요
              </div>
            )}
          </div>

          {profile.proposalEnabled && profile.proposalPosition === "bottom" && (
            <div className="mt-4 w-full">{ProposalButton}</div>
          )}

          <Link
            href="/app/profile-link"
            className={cn(
              "mt-10 flex items-center gap-2 rounded-pill px-4 py-2 text-[12.5px] transition",
              isDark
                ? "bg-white/10 text-white/80 hover:bg-white/20"
                : "bg-bg-subtle text-ink-soft hover:bg-line"
            )}
          >
            <Link2 className="h-3.5 w-3.5 -rotate-45 text-brand" />
            <span className="font-semibold">passink</span>
            <span>· 내 프로필 만들기</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function SocialRow({
  socials,
  isDark
}: {
  socials: ReturnType<typeof parseSocials>;
  isDark: boolean;
}) {
  const items: { key: string; href?: string; icon: React.ReactNode }[] = [
    { key: "ig", href: socials.instagram, icon: <Instagram className="h-4 w-4" /> },
    { key: "yt", href: socials.youtube, icon: <Youtube className="h-4 w-4" /> },
    { key: "tt", href: socials.tiktok, icon: <Music2 className="h-4 w-4" /> },
    { key: "x", href: socials.x, icon: <Twitter className="h-4 w-4" /> }
  ].filter((i) => !!i.href);

  if (items.length === 0) return null;

  return (
    <div className="mt-4 flex items-center gap-2">
      {items.map((i) => (
        <a
          key={i.key}
          href={i.href!}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "grid h-9 w-9 place-items-center rounded-full transition",
            isDark
              ? "bg-white/10 text-white hover:bg-white/20"
              : "bg-white text-ink shadow-card hover:shadow-cardHover"
          )}
        >
          {i.icon}
        </a>
      ))}
    </div>
  );
}

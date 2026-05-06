import { RemixTabs } from "@/components/remix/RemixTabs";

export default function RemixLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1280px] px-8 py-6">
      <RemixTabs />
      <div className="pt-8">{children}</div>
    </div>
  );
}

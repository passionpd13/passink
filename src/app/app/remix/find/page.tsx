import { UrlImportForm } from "@/components/remix/UrlImportForm";
import { ImageSearchPanel } from "@/components/remix/ImageSearchPanel";
import { SourceList } from "@/components/remix/SourceList";

export const dynamic = "force-dynamic";

export default function FindPage() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_220px]">
      <div className="flex min-w-0 flex-col gap-6">
        <UrlImportForm />
        <ImageSearchPanel />
      </div>
      <SourceList />
    </div>
  );
}

import { DocsSidebar } from "@/components/DocsSidebar";
import { getDocsGroupedByCategory } from "@/data/docs";

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const groups = getDocsGroupedByCategory();

  return (
    <div>
      <div className="mx-auto max-w-[1240px]">
        <div className="lg:flex lg:gap-8 lg:px-6 lg:py-10">
          <DocsSidebar groups={groups} />
          <div className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-0 lg:py-0">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

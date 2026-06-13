"use client";

import { useApp } from "@/context/AppContext";
import { Sidebar } from "@/components/Sidebar";
import { Editor } from "@/components/Editor";
import { MobileHeader } from "@/components/MobileHeader";

export function AppShell() {
  const { state, setSidebar } = useApp();

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-notion-bg">
      {/* Mobile overlay */}
      {state.sidebarOpen && (
        <button
          type="button"
          aria-label="サイドバーを閉じる"
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setSidebar(false)}
        />
      )}

      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />
        <Editor />
      </main>
    </div>
  );
}

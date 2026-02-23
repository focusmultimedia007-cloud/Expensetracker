import { ReactNode } from "react";
import { Navigation } from "./Navigation";
import { VoiceCommand } from "./VoiceCommand";

interface LayoutProps {
  children: ReactNode;
  header?: ReactNode;
  fullWidth?: boolean;
}

export function Layout({ children, header, fullWidth = false }: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:block w-64 fixed h-screen bg-white border-r border-slate-200">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <h1 className="font-display font-bold text-xl text-primary">RestoTrack</h1>
          </div>
          <Navigation />
        </div>
        <div className="absolute bottom-8 left-6 right-6">
          <VoiceCommand />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 pb-24 md:pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {header && <div className="mb-8">{header}</div>}
          <div className={fullWidth ? "" : "max-w-4xl"}>
            {children}
          </div>
        </div>
      </main>
      
      {/* Mobile Nav */}
      <div className="md:hidden">
        <div className="fixed bottom-24 right-4 z-50">
          <VoiceCommand />
        </div>
        <Navigation />
      </div>
    </div>
  );
}

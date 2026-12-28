import HeroAktor from "@/components/HeroAktor";
import BagianLab from "@/components/BagianLab";

export default function HomePage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-white">
      <HeroAktor aktor="/images/aktor.png" mulai="/student/identity" />

      <BagianLab />

      <footer className="border-t border-pink-100 px-6 py-10 text-sm text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-white px-4 py-2">
              <img src="/images/virexa-logo.png" alt="VIREXA" className="h-8 w-auto object-contain" />
            </span>
            <span>Virtual Interactive Reaction Experiment Laboratory</span>
          </div>
          <span>RPL Universitas Syiah Kuala, SMP Negeri 8 Banda Aceh</span>
        </div>
      </footer>
    </main>
  );
}

import Link from "next/link";
import { Telescope } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-[#0f172a] text-white p-4 shadow-md">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Left Section: Logo and Title */}
        <Link href="/" className="flex items-center space-x-2 text-xl font-bold text-white hover:text-sky-400 transition-colors">
          <Telescope className="h-6 w-6" />
          <span>Observatório Científico</span>
        </Link>

        {/* Right Section: Navigation Links */}
        <div className="flex space-x-6">
          <Link href="/" className="text-white hover:text-sky-400 transition-colors text-lg font-medium">
            Início
          </Link>
          <Link href="/pesquisadores" className="text-white hover:text-sky-400 transition-colors text-lg font-medium">
            Pesquisadores
          </Link>
        </div>
      </div>
    </nav>
  );
}

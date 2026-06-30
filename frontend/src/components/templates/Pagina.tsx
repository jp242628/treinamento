import React from "react";
import Navbar from "../Navbar";

export default interface PaginaProps {
    children: React.ReactNode;
}

export default function Pagina({ children }: PaginaProps) {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-800">
            <Navbar />
            <main className="max-w-7xl mx-auto p-6">
                {children}
            </main>
        </div>
    );
}
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Link from 'next/link'
import { LayoutDashboard, Users, FileText } from 'lucide-react'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'Gestion Prestations',
    description: 'Génération de factures et PV',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="fr" className="dark">
            <body className={`${inter.className} min-h-screen bg-background flex`}>
                {/* Sidebar */}
                <aside className="w-64 border-r bg-card p-4 hidden md:flex flex-col">
                    <div className="mb-8 pl-2">
                        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
                            Agence Gouali
                        </h1>
                    </div>

                    <nav className="space-y-2 flex-1">
                        <Link href="/" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent text-sm font-medium transition-colors">
                            <LayoutDashboard size={18} />
                            Tableau de bord
                        </Link>
                        <Link href="/clients" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent text-sm font-medium transition-colors">
                            <Users size={18} />
                            Clients
                        </Link>
                        <Link href="/generate" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent text-sm font-medium transition-colors">
                            <FileText size={18} />
                            Nouveau PV/Facture
                        </Link>
                    </nav>

                    <div className="text-xs text-muted-foreground pl-2">
                        v1.0.0
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 overflow-auto">
                    {children}
                </main>
            </body>
        </html>
    )
}

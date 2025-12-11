import Link from 'next/link'
import { Plus } from 'lucide-react'

// This would typically fetch stats from API
async function getStats() {
    // Mock data
    return {
        clients: 0,
        reports: 0,
        revenue: 0
    }
}

export default async function Home() {
    const stats = await getStats()

    return (
        <div className="p-8 space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold tracking-tight">Tableau de bord</h2>
                <Link href="/generate">
                    <button className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md text-sm font-medium inline-flex items-center gap-2">
                        <Plus size={16} />
                        Nouveau Rapport
                    </button>
                </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
                    <div className="text-sm font-medium text-muted-foreground">Revenu Total (Annuel)</div>
                    <div className="text-2xl font-bold mt-2">{stats.revenue} DH</div>
                </div>
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
                    <div className="text-sm font-medium text-muted-foreground">Prestations Générées</div>
                    <div className="text-2xl font-bold mt-2">{stats.reports}</div>
                </div>
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
                    <div className="text-sm font-medium text-muted-foreground">Clients Actifs</div>
                    <div className="text-2xl font-bold mt-2">{stats.clients}</div>
                </div>
            </div>

            <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
                <h3 className="font-semibold mb-4">Activité Récente</h3>
                <p className="text-sm text-muted-foreground">Aucune activité récente.</p>
            </div>
        </div>
    )
}

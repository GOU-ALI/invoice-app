"use client"
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Check, Calendar, Download, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// Helper to get days in month
function getDaysInMonth(month: number, year: number) {
    return new Date(year, month, 0).getDate();
}

export default function GeneratePage() {
    const [clients, setClients] = useState<any[]>([]);
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Form Data
    const [clientId, setClientId] = useState('');
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [daysWorked, setDaysWorked] = useState<number[]>([]);
    const [dayRate, setDayRate] = useState(3000);
    const [remarks, setRemarks] = useState('');

    // Results
    const [result, setResult] = useState<any>(null);

    useEffect(() => {
        api.get('/clients/').then(res => setClients(res.data));
    }, []);

    const toggleDay = (day: number) => {
        if (daysWorked.includes(day)) {
            setDaysWorked(daysWorked.filter(d => d !== day));
        } else {
            setDaysWorked([...daysWorked, day]);
        }
    };

    const selectAllWeekdays = () => {
        const days = [];
        const daysInMonth = getDaysInMonth(month, year);
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(year, month - 1, i);
            const day = date.getDay();
            // 0 = Sunday, 6 = Saturday
            if (day !== 0 && day !== 6) {
                days.push(i);
            }
        }
        setDaysWorked(days);
    };

    const handleGenerate = async () => {
        if (!clientId) return alert("Sélectionnez un client");
        setLoading(true);
        try {
            const payload = {
                client_id: parseInt(clientId),
                month,
                year,
                days_worked: daysWorked,
                day_rate: dayRate,
                remarks
            };

            const res = await api.post('/reports/', payload);
            setResult(res.data);
            setStep(3);
        } catch (e) {
            console.error(e);
            alert("Erreur lors de la génération");
        } finally {
            setLoading(false);
        }
    };

    // Step 1: Config
    if (step === 1) {
        return (
            <div className="p-8 max-w-2xl mx-auto space-y-8">
                <h2 className="text-3xl font-bold">Nouveau Rapport</h2>

                <div className="space-y-4 bg-card p-6 border rounded-xl shadow-sm">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Client</label>
                        <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            value={clientId} onChange={e => setClientId(e.target.value)}>
                            <option value="">Sélectionner un client...</option>
                            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Mois</label>
                            <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={month} onChange={e => setMonth(parseInt(e.target.value))}>
                                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                                    <option key={m} value={m}>{new Date(2000, m - 1, 1).toLocaleString('fr-FR', { month: 'long' })}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Année</label>
                            <input type="number" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={year} onChange={e => setYear(parseInt(e.target.value))} />
                        </div>
                    </div>

                    <button onClick={() => setStep(2)} disabled={!clientId}
                        className="w-full bg-primary text-primary-foreground py-2 rounded-md font-medium hover:bg-primary/90 disabled:opacity-50">
                        Suivant : Jours travaillés
                    </button>
                </div>
            </div>
        );
    }

    // Step 2: Calendar & Details
    if (step === 2) {
        const totalDays = getDaysInMonth(month, year);

        return (
            <div className="p-8 max-w-4xl mx-auto space-y-8">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold">Sélection des jours</h2>
                    <button onClick={() => setStep(1)} className="text-sm text-muted-foreground hover:underline">Retour</button>
                </div>

                <div className="bg-card p-6 border rounded-xl shadow-sm space-y-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold">{new Date(year, month - 1).toLocaleString('fr-FR', { month: 'long', year: 'numeric' })}</h3>
                        <button
                            onClick={selectAllWeekdays}
                            className="text-xs bg-secondary px-2 py-1 rounded hover:bg-secondary/80"
                        >
                            Tous les jours ouvrés
                        </button>
                    </div>

                    <div className="grid grid-cols-7 gap-2">
                        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => (
                            <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
                        ))}

                        {/* Offset for start of month - Simplified for Mon start */}
                        {Array.from({ length: (new Date(year, month - 1, 1).getDay() + 6) % 7 }).map((_, i) => (
                            <div key={`empty-${i}`} />
                        ))}

                        {Array.from({ length: totalDays }).map((_, i) => {
                            const day = i + 1;
                            const isSelected = daysWorked.includes(day);
                            return (
                                <button
                                    key={day}
                                    onClick={() => toggleDay(day)}
                                    className={cn(
                                        "h-12 rounded-md flex items-center justify-center text-sm font-medium transition-colors border",
                                        isSelected ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"
                                    )}
                                >
                                    {day}
                                    {isSelected && <Check size={12} className="ml-1" />}
                                </button>
                            )
                        })}
                    </div>

                    <div className="pt-4 border-t space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Taux Journalier (DH)</label>
                                <input type="number" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={dayRate} onChange={e => setDayRate(parseFloat(e.target.value))} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Remarques (Optionnel)</label>
                            <textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={remarks} onChange={e => setRemarks(e.target.value)} />
                        </div>
                    </div>

                    <button onClick={handleGenerate} disabled={loading}
                        className="w-full bg-primary text-primary-foreground py-3 rounded-md font-medium hover:bg-primary/90 flex justify-center items-center gap-2">
                        {loading && <Loader2 className="animate-spin" size={18} />}
                        Générer les documents
                    </button>
                </div>
            </div>
        );
    }

    // Step 3: Success
    return (
        <div className="p-8 max-w-2xl mx-auto text-center space-y-8 animate-in zoom-in-95">
            <div className="bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                <Check size={32} />
            </div>
            <h2 className="text-3xl font-bold">Documents Générés !</h2>
            <p className="text-muted-foreground">Les fichiers sont prêts à être téléchargés.</p>

            <div className="grid gap-4 max-w-md mx-auto">
                <a href={`${api.defaults.baseURL}/reports/${result.id}/download/pv`} target="_blank"
                    className="flex items-center justify-between p-4 bg-card border rounded-lg hover:bg-accent transition-colors">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 text-blue-600 rounded">DOCX</div>
                        <span className="font-medium">PV de Prestation</span>
                    </div>
                    <Download size={18} />
                </a>

                <a href={`${api.defaults.baseURL}/reports/${result.id}/download/invoice`} target="_blank"
                    className="flex items-center justify-between p-4 bg-card border rounded-lg hover:bg-accent transition-colors">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-100 text-red-600 rounded">PDF</div>
                        <span className="font-medium">Facture</span>
                    </div>
                    <Download size={18} />
                </a>
            </div>

            <button onClick={() => { setStep(1); setResult(null); }} className="text-sm text-primary hover:underline mt-8 block">
                Créer un autre rapport
            </button>
        </div>
    );
}

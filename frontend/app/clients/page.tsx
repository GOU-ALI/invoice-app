"use client"
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Trash2, UserPlus } from 'lucide-react';

interface Client {
    id: number;
    name: string;
    address: string;
    ice: string;
    if_tax: string;
    rc: string;
    email: string;
    phone: string;
}

export default function ClientsPage() {
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '', address: '', ice: '', if_tax: '', rc: '', email: '', phone: ''
    });

    const fetchClients = async () => {
        try {
            const res = await api.get('/clients/');
            setClients(res.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClients();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await api.post('/clients/', formData);
        setIsFormOpen(false);
        setFormData({ name: '', address: '', ice: '', if_tax: '', rc: '', email: '', phone: '' });
        fetchClients();
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Supprimer ce client ?')) return;
        await api.delete(`/clients/${id}`);
        fetchClients();
    };

    return (
        <div className="p-8 space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold tracking-tight">Clients</h2>
                <button
                    onClick={() => setIsFormOpen(!isFormOpen)}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md text-sm font-medium inline-flex items-center gap-2"
                >
                    <UserPlus size={16} />
                    Ajouter Client
                </button>
            </div>

            {isFormOpen && (
                <div className="bg-card border p-6 rounded-xl shadow-sm animate-in slide-in-from-top-4">
                    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Nom Entreprise</label>
                            <input required className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                                value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Adresse</label>
                            <input required className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                                value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">ICE</label>
                            <input required className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                                value={formData.ice} onChange={e => setFormData({ ...formData, ice: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">I.F.</label>
                            <input required className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                                value={formData.if_tax} onChange={e => setFormData({ ...formData, if_tax: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">RC</label>
                            <input required className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                                value={formData.rc} onChange={e => setFormData({ ...formData, rc: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Email</label>
                            <input type="email" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                                value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                        </div>
                        <div className="col-span-2 flex justify-end gap-2 mt-4">
                            <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-sm font-medium border rounded-md hover:bg-accent">Annuler</button>
                            <button type="submit" className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90">Enregistrer</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="rounded-md border">
                <table className="w-full text-sm text-left">
                    <thead className="bg-muted/50 text-muted-foreground font-medium">
                        <tr>
                            <th className="p-4">Nom</th>
                            <th className="p-4">ICE</th>
                            <th className="p-4 hidden md:table-cell">Ville/Adresse</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={4} className="p-4 text-center">Chargement...</td></tr>
                        ) : clients.length === 0 ? (
                            <tr><td colSpan={4} className="p-4 text-center">Aucun client trouvé.</td></tr>
                        ) : (
                            clients.map(client => (
                                <tr key={client.id} className="border-t hover:bg-muted/50 transition-colors">
                                    <td className="p-4 font-medium">{client.name}</td>
                                    <td className="p-4">{client.ice}</td>
                                    <td className="p-4 hidden md:table-cell truncate max-w-xs">{client.address}</td>
                                    <td className="p-4 text-right">
                                        <button onClick={() => handleDelete(client.id)} className="text-destructive hover:bg-destructive/10 p-2 rounded-md transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

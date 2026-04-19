import { useState, useMemo, useCallback } from 'react'
import './App.css'

const STATUSES = ['tous', 'prospect', 'encours', 'clos', 'perdu']

const STATUS_LABELS = {
  prospect: 'Prospect',
  encours: 'En cours',
  clos: 'Closé',
  perdu: 'Perdu',
}

const AVATAR_COLORS = [
  ['#1e3a5f', '#60a5fa'],
  ['#1a2e4a', '#818cf8'],
  ['#0f2e24', '#34d399'],
  ['#2d1b1b', '#f87171'],
  ['#2d2010', '#fbbf24'],
  ['#1e1b3a', '#a78bfa'],
  ['#0e2a2a', '#2dd4bf'],
  ['#2a1a2e', '#e879f9'],
]

const INITIAL_CLIENTS = [
  { id: 1, name: 'Sophie Martin', company: 'Nexus Digital', status: 'clos', contactDate: '2026-04-10', amount: 18500, notes: 'Contrat signé pour 12 mois, renouvellement en avril 2027.' },
  { id: 2, name: 'Thomas Durand', company: 'Agence 360', status: 'encours', contactDate: '2026-04-14', amount: 7200, notes: 'En attente du devis définitif. RDV le 22 avril.' },
  { id: 3, name: 'Marie Lefèvre', company: 'FinTech Pro', status: 'prospect', contactDate: '2026-04-17', amount: 12000, notes: 'Intéressée par le module reporting. Premier call à planifier.' },
  { id: 4, name: 'Julien Bernard', company: 'Studio K', status: 'perdu', contactDate: '2026-03-28', amount: 4500, notes: 'Budget insuffisant. Relancer Q3.' },
  { id: 5, name: 'Clara Petit', company: 'Retail Plus', status: 'encours', contactDate: '2026-04-12', amount: 31000, notes: 'Démo produit réalisée. Validation direction en cours.' },
  { id: 6, name: 'Antoine Moreau', company: 'BuildTech SAS', status: 'prospect', contactDate: '2026-04-18', amount: 9800, notes: 'Référencé par Clara Petit. Profil très qualifié.' },
  { id: 7, name: 'Isabelle Garnier', company: 'Medi Group', status: 'clos', contactDate: '2026-03-15', amount: 42000, notes: 'Projet phare 2026. Équipe onboardée avec succès.' },
  { id: 8, name: 'Romain Leclerc', company: 'EduSpark', status: 'prospect', contactDate: '2026-04-19', amount: 5600, notes: 'Découvert via LinkedIn. Demo planifiée vendredi.' },
]

function getInitials(name) {
  return name.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2)
}

function getAvatarStyle(id) {
  const [bg, color] = AVATAR_COLORS[(id - 1) % AVATAR_COLORS.length]
  return { background: bg, color }
}

function formatAmount(n) {
  if (!n) return '—'
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
}

function formatDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function StatusBadge({ status }) {
  const cls = `badge badge-${status}`
  return <span className={cls}>{STATUS_LABELS[status]}</span>
}

const EMPTY_FORM = { name: '', company: '', status: 'prospect', contactDate: '', amount: '', notes: '' }

function ClientModal({ client, onSave, onClose }) {
  const [form, setForm] = useState(client
    ? { ...client, amount: client.amount || '', contactDate: client.contactDate || '' }
    : { ...EMPTY_FORM, contactDate: new Date().toISOString().split('T')[0] }
  )

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const isEdit = !!client

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    onSave({ ...form, amount: Number(form.amount) || 0 })
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Modifier le client' : 'Nouveau client'}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Nom complet *</label>
                <input className="form-input" placeholder="Jean Dupont" value={form.name}
                  onChange={e => set('name', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Entreprise</label>
                <input className="form-input" placeholder="Acme Corp" value={form.company}
                  onChange={e => set('company', e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Statut</label>
                <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                  <option value="prospect">Prospect</option>
                  <option value="encours">En cours</option>
                  <option value="clos">Closé</option>
                  <option value="perdu">Perdu</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Date de contact</label>
                <input className="form-input" type="date" value={form.contactDate}
                  onChange={e => set('contactDate', e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Montant (€)</label>
              <input className="form-input" type="number" placeholder="0" min="0" value={form.amount}
                onChange={e => set('amount', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-textarea" placeholder="Informations complémentaires…" value={form.notes}
                onChange={e => set('notes', e.target.value)} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn-save">{isEdit ? 'Enregistrer' : 'Créer le client'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ConfirmModal({ client, onConfirm, onClose }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal confirm-modal">
        <div className="modal-header">
          <span className="modal-title">Supprimer le client</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="confirm-body">
          <div className="confirm-icon">🗑</div>
          <div className="confirm-title">{client.name}</div>
          <div className="confirm-sub">Cette action est irréversible. Toutes les données de ce client seront supprimées.</div>
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Annuler</button>
          <button className="btn-delete" onClick={onConfirm}>Supprimer</button>
        </div>
      </div>
    </div>
  )
}

const SORT_FIELDS = { name: 'name', contactDate: 'contactDate', amount: 'amount', status: 'status' }

export default function App() {
  const [clients, setClients] = useState(INITIAL_CLIENTS)
  const [filter, setFilter] = useState('tous')
  const [search, setSearch] = useState('')
  const [sortField, setSortField] = useState('contactDate')
  const [sortDir, setSortDir] = useState('desc')
  const [modal, setModal] = useState(null) // null | { type: 'add' } | { type: 'edit', client } | { type: 'delete', client }
  const nextId = useMemo(() => Math.max(0, ...clients.map(c => c.id)) + 1, [clients])

  const counts = useMemo(() => {
    const out = { tous: clients.length }
    STATUSES.slice(1).forEach(s => { out[s] = clients.filter(c => c.status === s).length })
    return out
  }, [clients])

  const stats = useMemo(() => {
    const pipeline = clients.filter(c => c.status === 'encours').reduce((s, c) => s + c.amount, 0)
    const closed = clients.filter(c => c.status === 'clos').reduce((s, c) => s + c.amount, 0)
    const total = clients.length
    const closedCount = counts.clos
    const rate = total ? Math.round((closedCount / total) * 100) : 0
    return { pipeline, closed, total, rate }
  }, [clients, counts])

  const visible = useMemo(() => {
    let list = clients
    if (filter !== 'tous') list = list.filter(c => c.status === filter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        (c.notes || '').toLowerCase().includes(q)
      )
    }
    list = [...list].sort((a, b) => {
      let va = a[sortField] ?? '', vb = b[sortField] ?? ''
      if (sortField === 'amount') { va = Number(va); vb = Number(vb) }
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return list
  }, [clients, filter, search, sortField, sortDir])

  function toggleSort(field) {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
  }

  const handleSave = useCallback((form) => {
    if (modal?.type === 'edit') {
      setClients(cs => cs.map(c => c.id === modal.client.id ? { ...c, ...form } : c))
    } else {
      setClients(cs => [...cs, { ...form, id: nextId }])
    }
    setModal(null)
  }, [modal, nextId])

  const handleDelete = useCallback(() => {
    setClients(cs => cs.filter(c => c.id !== modal.client.id))
    setModal(null)
  }, [modal])

  const SortTh = ({ field, children }) => (
    <th className={`sortable${sortField === field ? ' sorted' : ''}`} onClick={() => toggleSort(field)}>
      {children}<span className="sort-icon">{sortField === field ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}</span>
    </th>
  )

  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="app">
      <header className="header">
        <div className="header-brand">
          <div className="header-logo">🎯</div>
          <div>
            <div className="header-title">AG.Dash</div>
            <div className="header-sub">Gestion de la relation client</div>
          </div>
        </div>
        <div className="header-date" style={{ textTransform: 'capitalize' }}>{today}</div>
      </header>

      <main className="main">
        {/* STATS */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total clients</div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-sub">{counts.encours} en cours de traitement</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pipeline actif</div>
            <div className="stat-value" style={{ color: 'var(--encours-color)' }}>{formatAmount(stats.pipeline)}</div>
            <div className="stat-sub">{counts.encours} opportunité{counts.encours > 1 ? 's' : ''}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Revenus closés</div>
            <div className="stat-value" style={{ color: 'var(--clos-color)' }}>{formatAmount(stats.closed)}</div>
            <div className="stat-sub">{counts.clos} contrat{counts.clos > 1 ? 's' : ''} signé{counts.clos > 1 ? 's' : ''}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Taux de conversion</div>
            <div className="stat-value">{stats.rate}%</div>
            <div className="stat-sub">{counts.perdu} perdu{counts.perdu > 1 ? 's' : ''} · {counts.prospect} prospect{counts.prospect > 1 ? 's' : ''}</div>
          </div>
        </div>

        {/* TOOLBAR */}
        <div className="toolbar">
          <div className="toolbar-left">
            {STATUSES.map(s => (
              <button key={s} className={`filter-btn${filter === s ? ' active' : ''}`} onClick={() => setFilter(s)}>
                {s === 'tous' ? 'Tous' : STATUS_LABELS[s]}
                <span className="filter-badge">{counts[s]}</span>
              </button>
            ))}
          </div>
          <div className="toolbar-right">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input
                className="search-input"
                placeholder="Rechercher…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button className="btn-add" onClick={() => setModal({ type: 'add' })}>
              + Nouveau client
            </button>
          </div>
        </div>

        {/* TABLE */}
        <div className="table-wrapper">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <SortTh field="name">Client</SortTh>
                  <SortTh field="status">Statut</SortTh>
                  <SortTh field="contactDate">Contact</SortTh>
                  <SortTh field="amount">Montant</SortTh>
                  <th>Notes</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="empty-state">
                        <div className="empty-icon">📭</div>
                        <div className="empty-title">Aucun client trouvé</div>
                        <div className="empty-sub">Modifiez vos filtres ou ajoutez un nouveau client.</div>
                      </div>
                    </td>
                  </tr>
                ) : visible.map(c => (
                  <tr key={c.id} onClick={() => setModal({ type: 'edit', client: c })}>
                    <td>
                      <div className="td-name">
                        <div className="avatar" style={getAvatarStyle(c.id)}>
                          {getInitials(c.name)}
                        </div>
                        <div>
                          <div className="client-name">{c.name}</div>
                          {c.company && <div className="client-company">{c.company}</div>}
                        </div>
                      </div>
                    </td>
                    <td><StatusBadge status={c.status} /></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{formatDate(c.contactDate)}</td>
                    <td>
                      {c.amount
                        ? <span className="amount">{formatAmount(c.amount)}</span>
                        : <span className="amount-zero">—</span>
                      }
                    </td>
                    <td><div className="notes-cell">{c.notes || <span style={{ color: 'var(--text-muted)' }}>—</span>}</div></td>
                    <td>
                      <div className="row-actions" onClick={e => e.stopPropagation()}>
                        <button className="btn-icon" title="Modifier" onClick={() => setModal({ type: 'edit', client: c })}>✏️</button>
                        <button className="btn-icon danger" title="Supprimer" onClick={() => setModal({ type: 'delete', client: c })}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {visible.length > 0 && (
            <div className="table-footer">
              <span>{visible.length} client{visible.length > 1 ? 's' : ''} affiché{visible.length > 1 ? 's' : ''}</span>
              <span>Valeur totale : {formatAmount(visible.reduce((s, c) => s + c.amount, 0))}</span>
            </div>
          )}
        </div>
      </main>

      {modal?.type === 'add' && (
        <ClientModal onSave={handleSave} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'edit' && (
        <ClientModal client={modal.client} onSave={handleSave} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'delete' && (
        <ConfirmModal client={modal.client} onConfirm={handleDelete} onClose={() => setModal(null)} />
      )}
    </div>
  )
}

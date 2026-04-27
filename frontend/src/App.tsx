import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Activity, Edit3, Plus, RefreshCw, Save, Search, Trash2, X } from 'lucide-react';
import { createOrder, deleteOrder, searchOrders, updateOrder } from './services/orders';
import { OrderPayload, SterilizationOrder, SterilizationStatus } from './types/order';

const statuses: SterilizationStatus[] = ['RECEIVED', 'IN_STERILIZATION', 'QUALITY_CHECK', 'RELEASED', 'REJECTED'];

const statusLabels: Record<SterilizationStatus, string> = {
  RECEIVED: 'Recibida',
  IN_STERILIZATION: 'En esterilizacion',
  QUALITY_CHECK: 'Control calidad',
  RELEASED: 'Liberada',
  REJECTED: 'Rechazada',
};

function localDateTimeInput(date = new Date()) {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 16);
}

const emptyForm: OrderPayload = {
  instrumentSet: '',
  hospitalArea: '',
  responsibleTechnician: '',
  method: 'Autoclave vapor',
  status: 'RECEIVED',
  priority: 3,
  receivedAt: localDateTimeInput(),
  dueAt: '',
  observations: '',
};

function toInputDate(value: string | null) {
  return value ? value.slice(0, 16) : '';
}

function normalizePayload(payload: OrderPayload): OrderPayload {
  return {
    ...payload,
    receivedAt: payload.receivedAt.length === 16 ? `${payload.receivedAt}:00` : payload.receivedAt,
    dueAt: payload.dueAt ? (payload.dueAt.length === 16 ? `${payload.dueAt}:00` : payload.dueAt) : null,
    observations: payload.observations?.trim() || null,
  };
}

export default function App() {
  const [orders, setOrders] = useState<SterilizationOrder[]>([]);
  const [term, setTerm] = useState('');
  const [status, setStatus] = useState<SterilizationStatus | ''>('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [form, setForm] = useState<OrderPayload>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const metrics = useMemo(() => {
    const urgent = orders.filter((order) => order.priority >= 4 && order.status !== 'RELEASED').length;
    const released = orders.filter((order) => order.status === 'RELEASED').length;
    const pending = orders.filter((order) => !['RELEASED', 'REJECTED'].includes(order.status)).length;
    return { urgent, released, pending };
  }, [orders]);

  async function loadOrders(nextPage = page) {
    setLoading(true);
    setError('');
    try {
      const data = await searchOrders({ term, status, page: nextPage });
      setOrders(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
      setPage(data.number);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders(0);
  }, [status]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = normalizePayload(form);
      if (editingId) {
        await updateOrder(editingId, payload);
      } else {
        await createOrder(payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadOrders(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  }

  function edit(order: SterilizationOrder) {
    setEditingId(order.id);
    setForm({
      instrumentSet: order.instrumentSet,
      hospitalArea: order.hospitalArea,
      responsibleTechnician: order.responsibleTechnician,
      method: order.method,
      status: order.status,
      priority: order.priority,
      receivedAt: toInputDate(order.receivedAt),
      dueAt: toInputDate(order.dueAt),
      observations: order.observations ?? '',
    });
  }

  async function remove(id: number) {
    if (!confirm('Eliminar esta orden de esterilizacion?')) return;
    await deleteOrder(id);
    await loadOrders(page);
  }

  return (
    <main className="app-shell">
      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Central de esterilizacion</p>
            <h1>SterilTrack</h1>
          </div>
          <button className="icon-button" onClick={() => loadOrders(page)} title="Actualizar">
            <RefreshCw size={18} />
          </button>
        </header>

        <section className="metrics">
          <div>
            <span>Ordenes</span>
            <strong>{totalElements}</strong>
          </div>
          <div>
            <span>Pendientes</span>
            <strong>{metrics.pending}</strong>
          </div>
          <div>
            <span>Urgentes</span>
            <strong>{metrics.urgent}</strong>
          </div>
          <div>
            <span>Liberadas</span>
            <strong>{metrics.released}</strong>
          </div>
        </section>

        <section className="panel">
          <div className="filters">
            <label className="search-box">
              <Search size={18} />
              <input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && loadOrders(0)}
                placeholder="Buscar por set, area o tecnico"
              />
            </label>
            <select value={status} onChange={(event) => setStatus(event.target.value as SterilizationStatus | '')}>
              <option value="">Todos los estados</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {statusLabels[item]}
                </option>
              ))}
            </select>
            <button onClick={() => loadOrders(0)}>
              <Search size={17} />
              Buscar
            </button>
          </div>

          {error && <div className="alert">{error}</div>}

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Set instrumental</th>
                  <th>Area</th>
                  <th>Metodo</th>
                  <th>Estado</th>
                  <th>Prioridad</th>
                  <th>Vence</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.instrumentSet}</strong>
                      <small>{order.responsibleTechnician}</small>
                    </td>
                    <td>{order.hospitalArea}</td>
                    <td>{order.method}</td>
                    <td>
                      <span className={`status status-${order.status.toLowerCase()}`}>{statusLabels[order.status]}</span>
                    </td>
                    <td>
                      <span className="priority">{order.priority}</span>
                    </td>
                    <td>{order.dueAt ? new Date(order.dueAt).toLocaleString() : 'Sin fecha'}</td>
                    <td className="actions">
                      <button className="icon-button" onClick={() => edit(order)} title="Editar">
                        <Edit3 size={16} />
                      </button>
                      <button className="icon-button danger" onClick={() => remove(order.id)} title="Eliminar">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {!loading && orders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty">No hay ordenes para los filtros seleccionados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <footer className="pager">
            <button disabled={page === 0 || loading} onClick={() => loadOrders(page - 1)}>Anterior</button>
            <span>Pagina {totalPages === 0 ? 0 : page + 1} de {totalPages}</span>
            <button disabled={page + 1 >= totalPages || loading} onClick={() => loadOrders(page + 1)}>Siguiente</button>
          </footer>
        </section>
      </section>

      <aside className="form-panel">
        <div className="form-title">
          <Activity size={20} />
          <h2>{editingId ? 'Editar orden' : 'Nueva orden'}</h2>
        </div>
        <form onSubmit={handleSubmit}>
          <label>
            Set instrumental
            <input required maxLength={120} value={form.instrumentSet} onChange={(event) => setForm({ ...form, instrumentSet: event.target.value })} />
          </label>
          <label>
            Area hospitalaria
            <input required maxLength={80} value={form.hospitalArea} onChange={(event) => setForm({ ...form, hospitalArea: event.target.value })} />
          </label>
          <label>
            Tecnico responsable
            <input required maxLength={80} value={form.responsibleTechnician} onChange={(event) => setForm({ ...form, responsibleTechnician: event.target.value })} />
          </label>
          <div className="grid-2">
            <label>
              Metodo
              <select value={form.method} onChange={(event) => setForm({ ...form, method: event.target.value })}>
                <option>Autoclave vapor</option>
                <option>Plasma peroxido</option>
                <option>Calor seco</option>
                <option>Oxido etileno</option>
              </select>
            </label>
            <label>
              Estado
              <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as SterilizationStatus })}>
                {statuses.map((item) => <option key={item} value={item}>{statusLabels[item]}</option>)}
              </select>
            </label>
          </div>
          <div className="grid-2">
            <label>
              Prioridad
              <input min={1} max={5} type="number" value={form.priority} onChange={(event) => setForm({ ...form, priority: Number(event.target.value) })} />
            </label>
            <label>
              Recibido
              <input required type="datetime-local" value={form.receivedAt} onChange={(event) => setForm({ ...form, receivedAt: event.target.value })} />
            </label>
          </div>
          <label>
            Fecha compromiso
            <input type="datetime-local" value={form.dueAt ?? ''} onChange={(event) => setForm({ ...form, dueAt: event.target.value })} />
          </label>
          <label>
            Observaciones
            <textarea maxLength={500} rows={4} value={form.observations ?? ''} onChange={(event) => setForm({ ...form, observations: event.target.value })} />
          </label>
          <div className="form-actions">
            {editingId && (
              <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
                <X size={17} />
                Cancelar
              </button>
            )}
            <button disabled={saving} type="submit">
              {editingId ? <Save size={17} /> : <Plus size={17} />}
              {saving ? 'Guardando' : editingId ? 'Guardar' : 'Crear orden'}
            </button>
          </div>
        </form>
      </aside>
    </main>
  );
}

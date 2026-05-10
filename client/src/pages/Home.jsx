import { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import PolizaForm from '@/components/PolizaForm';
import PolizaList from '@/components/PolizaList';
import { Plus, FileText } from 'lucide-react';

/**
 * Página principal de gestión de pólizas de seguros
 * Permite ver, crear, editar y eliminar pólizas
 */
export default function Home() {
  const [polizas, setPolizas] = useState([]);
  const [stats, setStats] = useState(null);
  const [statsFilters, setStatsFilters] = useState({
    transmision: '',
    comb_electrico: '',
    siniestro: '',
  });
  const [showForm, setShowForm] = useState(false);
  const [editingPoliza, setEditingPoliza] = useState(null);

  const fetchPolizas = async () => {
    const response = await axios.get('/polizas');
    setPolizas(response.data);
  };

  const fetchStats = async (filters = statsFilters) => {
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value !== '')
    );
    const response = await axios.get('/polizas/stats', { params: cleanFilters });
    setStats(response.data);
  };

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        await Promise.all([fetchPolizas(), fetchStats()]);
      } catch (_error) {
        alert('No se pudieron cargar las pólizas desde el servidor.');
      }
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    fetchStats(statsFilters).catch(() => {
      alert('No se pudieron actualizar las estadísticas.');
    });
  }, [statsFilters]);

  // Manejar guardar póliza (crear o actualizar)
  const handleSavePoliza = async (formData) => {
    const normalizedFormData = {
      ...formData,
      id_poliza: formData.id_poliza.trim().toUpperCase(),
      matricula: formData.matricula.trim().toUpperCase(),
    };

    try {
      if (editingPoliza) {
        // Actualizar póliza existente
        await axios.put('/polizas', normalizedFormData);
        alert('Póliza actualizada correctamente');
      } else {
        await axios.post('/polizas', normalizedFormData);
        alert('Póliza creada correctamente');
      }
      await fetchPolizas();
      await fetchStats();
    } catch (error) {
      const message = error?.response?.data?.error || 'No se pudo guardar la póliza.';
      alert(message);
      return;
    }
    setShowForm(false);
    setEditingPoliza(null);
  };

  // Manejar editar póliza
  const handleEditPoliza = (poliza) => {
    setEditingPoliza(poliza);
    setShowForm(true);
  };

  // Manejar eliminar póliza
  const handleDeletePoliza = async (id) => {
    try {
      await axios.delete(`/polizas/${id}`);
      await fetchPolizas();
      await fetchStats();
      alert('Póliza eliminada correctamente');
    } catch (_error) {
      alert('No se pudo eliminar la póliza.');
    }
  };

  // Manejar cancelar formulario
  const handleCancelForm = () => {
    setShowForm(false);
    setEditingPoliza(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <FileText size={28} className="text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">
                  Gestor de Pólizas
                </h1>
                <p className="text-sm text-gray-600">
                  Administra tus pólizas de seguros
                </p>
              </div>
            </div>
            <Button
              onClick={() => {
                setEditingPoliza(null);
                setShowForm(!showForm);
              }}
              className={`gap-2 px-6 py-2 rounded-lg font-medium transition-all ${
                showForm
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              <Plus size={20} />
              {showForm ? 'Cancelar' : 'Nueva Póliza'}
            </Button>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showForm ? (
          <div className="mb-8">
            <PolizaForm
              poliza={editingPoliza}
              onSave={handleSavePoliza}
              onCancel={handleCancelForm}
            />
          </div>
        ) : null}

        {/* Lista de pólizas */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Pólizas Registradas ({polizas.length})
            </h2>
          </div>
          <PolizaList
            polizas={polizas}
            onEdit={handleEditPoliza}
            onDelete={handleDeletePoliza}
            onSearch={() => null}
          />
        </div>

        <section className="bg-white rounded-lg shadow-lg p-6 mt-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Estadísticas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              value={statsFilters.transmision}
              onChange={(e) =>
                setStatsFilters((prev) => ({ ...prev, transmision: e.target.value }))
              }
            >
              <option value="">Todas las transmisiones</option>
              <option value="Manual">Manual</option>
              <option value="Automática">Automática</option>
            </select>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              value={statsFilters.comb_electrico}
              onChange={(e) =>
                setStatsFilters((prev) => ({ ...prev, comb_electrico: e.target.value }))
              }
            >
              <option value="">Todos los tipos de energía</option>
              <option value="Combustión">Combustión</option>
              <option value="Eléctrico">Eléctrico</option>
            </select>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              value={statsFilters.siniestro}
              onChange={(e) =>
                setStatsFilters((prev) => ({ ...prev, siniestro: e.target.value }))
              }
            >
              <option value="">Siniestro (todos)</option>
              <option value="0">No</option>
              <option value="1">Sí</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <CardStat label="Total en filtro" value={stats?.total ?? 0} />
            <CardStat label="% con siniestro" value={`${stats?.porcentajeConSiniestro ?? 0}%`} />
            <CardStat label="% sin siniestro" value={`${stats?.porcentajeSinSiniestro ?? 0}%`} />
            <CardStat label="Media edad coche" value={stats?.mediaEdadCoche ?? 0} />
            <CardStat label="Media edad tomador" value={stats?.mediaEdadTomador ?? 0} />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>© 2024 Gestor de Pólizas de Seguros. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}

function CardStat({ label, value }) {
  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  );
}

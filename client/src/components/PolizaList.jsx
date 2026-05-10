import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Edit2, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

export default function PolizaList({ polizas, onEdit, onDelete, onSearch }) {
  const [expandedId, setExpandedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('id_poliza');
  const [sortOrder, setSortOrder] = useState('asc');

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    onSearch(value);
  };

  const filteredPolizas = polizas.filter(p =>
    p.id_poliza.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.matricula.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedPolizas = [...filteredPolizas].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    
    if (typeof aVal === 'string') {
      return sortOrder === 'asc' 
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    
    return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
  });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-4">
      {/* Barra de búsqueda */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Buscar por ID o matrícula..."
          value={searchTerm}
          onChange={handleSearch}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Información de resultados */}
      <div className="text-sm text-gray-600 mb-4">
        Mostrando {sortedPolizas.length} de {polizas.length} pólizas
      </div>

      {sortedPolizas.length === 0 ? (
        <Card className="p-8 text-center bg-gray-50">
          <p className="text-gray-500 text-lg">No se encontraron pólizas</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {sortedPolizas.map(poliza => (
            <Card
              key={poliza.id_poliza}
              className="p-4 bg-white hover:shadow-md transition-shadow"
            >
              {/* Fila principal */}
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => toggleExpand(poliza.id_poliza)}
                      className="p-1 hover:bg-gray-100 rounded transition"
                    >
                      {expandedId === poliza.id_poliza ? (
                        <ChevronUp size={20} className="text-gray-600" />
                      ) : (
                        <ChevronDown size={20} className="text-gray-600" />
                      )}
                    </button>
                    <div>
                      <h3 className="font-bold text-gray-800">{poliza.id_poliza}</h3>
                      <p className="text-sm text-gray-600">Matrícula: {poliza.matricula}</p>
                    </div>
                  </div>
                </div>

                {/* Información resumida */}
                <div className="hidden md:flex gap-6 text-sm text-gray-700 mr-4">
                  <div>
                    <span className="text-gray-500">Vigencia:</span> {poliza.vigencia} meses
                  </div>
                  <div>
                    <span className="text-gray-500">Edad Coche:</span> {poliza.edad_coche} años
                  </div>
                  <div>
                    <span className="text-gray-500">Tomador:</span> {poliza.edad_tomador} años
                  </div>
                </div>

                {/* Botones de acción */}
                <div className="flex gap-2">
                  <Button
                    onClick={() => onEdit(poliza)}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Edit2 size={16} />
                    <span className="hidden sm:inline">Editar</span>
                  </Button>
                  <Button
                    onClick={() => {
                      if (confirm('¿Estás seguro de que deseas eliminar esta póliza?')) {
                        onDelete(poliza.id_poliza);
                      }
                    }}
                    variant="destructive"
                    size="sm"
                    className="gap-2"
                  >
                    <Trash2 size={16} />
                    <span className="hidden sm:inline">Eliminar</span>
                  </Button>
                </div>
              </div>

              {/* Detalles expandidos */}
              {expandedId === poliza.id_poliza && (
                <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Cilindrada</p>
                    <p className="font-semibold text-gray-800">{poliza.cilindrada} cc</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Cilindros</p>
                    <p className="font-semibold text-gray-800">{poliza.cilindros}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Transmisión</p>
                    <p className="font-semibold text-gray-800">{poliza.transmision}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Energía</p>
                    <p className="font-semibold text-gray-800">{poliza.comb_electrico}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Peso</p>
                    <p className="font-semibold text-gray-800">{poliza.peso} kg</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Siniestro</p>
                    <p className="font-semibold text-gray-800">
                      {poliza.siniestro === 1 ? (
                        <span className="text-red-600">Sí</span>
                      ) : (
                        <span className="text-green-600">No</span>
                      )}
                    </p>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

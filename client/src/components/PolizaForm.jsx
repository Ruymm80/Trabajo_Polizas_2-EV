import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useValidation } from '@/contexts/ValidationContext';
import { X } from 'lucide-react';

const NUMBER_FIELDS = ['vigencia', 'edad_coche', 'edad_tomador', 'cilindrada', 'cilindros', 'peso'];

const VALIDATION_RULES = {
  vigencia: { min: 1, max: 21, label: 'Vigencia' },
  edad_coche: { min: 0, max: 10, label: 'Edad del coche' },
  edad_tomador: { min: 18, max: 90, label: 'Edad del tomador' },
  cilindrada: { min: 50, max: 10000, label: 'Cilindrada' },
  cilindros: { min: 1, max: 16, label: 'Cilindros' },
  peso: { min: 300, max: 5000, label: 'Peso' },
};

export default function PolizaForm({ poliza, onSave, onCancel }) {
  const { idPolizaRegex, matriculaRegex } = useValidation();
  const [formData, setFormData] = useState({
    id_poliza: '',
    vigencia: '',
    matricula: '',
    edad_coche: '',
    edad_tomador: '',
    cilindrada: '',
    cilindros: '',
    transmision: 'Manual',
    comb_electrico: 'Combustión',
    peso: '',
    siniestro: 0,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (poliza) {
      setFormData(poliza);
      setErrors({});
    }
  }, [poliza]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const normalizedValue =
      name === 'id_poliza' || name === 'matricula' ? value.toUpperCase().trim() : value;

    let parsedValue = normalizedValue;
    if (name === 'siniestro') {
      parsedValue = Number(normalizedValue);
    } else if (NUMBER_FIELDS.includes(name)) {
      parsedValue = normalizedValue === '' ? '' : Number(normalizedValue);
    }

    setFormData(prev => ({
      ...prev,
      [name]: parsedValue
    }));

    setErrors(prev => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const validateFormData = () => {
    const newErrors = {};

    if (!idPolizaRegex.test(formData.id_poliza)) {
      newErrors.id_poliza = 'El ID debe tener formato ID00001.';
    }

    if (!matriculaRegex.test(formData.matricula)) {
      newErrors.matricula = 'La matrícula debe tener formato 1234ABC.';
    }

    NUMBER_FIELDS.forEach((field) => {
      const value = formData[field];
      const { min, max, label } = VALIDATION_RULES[field];
      if (value === '' || Number.isNaN(value)) {
        newErrors[field] = `${label} es obligatorio.`;
        return;
      }
      if (value < min || value > max) {
        newErrors[field] = `${label} debe estar entre ${min} y ${max}.`;
      }
    });

    if (![0, 1].includes(formData.siniestro)) {
      newErrors.siniestro = 'Siniestro solo puede ser No o Sí.';
    }
    if (!['Manual', 'Automática'].includes(formData.transmision)) {
      newErrors.transmision = 'Transmisión solo puede ser Manual o Automática.';
    }
    if (!['Combustión', 'Eléctrico'].includes(formData.comb_electrico)) {
      newErrors.comb_electrico = 'Tipo de energía no válido.';
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = validateFormData();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      alert('Revisa los campos marcados antes de guardar.');
      return;
    }

    onSave(formData);
  };

  return (
    <Card className="p-6 bg-white shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {poliza ? 'Editar Póliza' : 'Nueva Póliza'}
        </h2>
        <button
          onClick={onCancel}
          className="p-1 hover:bg-gray-100 rounded-full transition"
        >
          <X size={24} className="text-gray-600" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* ID Póliza */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ID Póliza *
            </label>
            <input
              type="text"
              name="id_poliza"
              value={formData.id_poliza}
              onChange={handleChange}
              disabled={!!poliza}
              required
              pattern="^ID\d{5}$"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              placeholder="ID00001"
            />
            {errors.id_poliza ? (
              <p className="text-sm text-red-600 mt-1">{errors.id_poliza}</p>
            ) : null}
          </div>

          {/* Matrícula */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Matrícula *
            </label>
            <input
              type="text"
              name="matricula"
              value={formData.matricula}
              onChange={handleChange}
              disabled={!!poliza}
              required
              pattern="^\d{4}[BCDFGHJKLMNPRSTVWXYZ]{3}$"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="4827BCD"
            />
            {errors.matricula ? (
              <p className="text-sm text-red-600 mt-1">{errors.matricula}</p>
            ) : null}
          </div>

          {/* Vigencia */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vigencia (meses)
            </label>
            <input
              type="number"
              name="vigencia"
              value={formData.vigencia}
              onChange={handleChange}
              min={1}
              max={21}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="12"
            />
            {errors.vigencia ? (
              <p className="text-sm text-red-600 mt-1">{errors.vigencia}</p>
            ) : null}
          </div>

          {/* Edad Coche */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Edad del Coche (años)
            </label>
            <input
              type="number"
              name="edad_coche"
              value={formData.edad_coche}
              onChange={handleChange}
              min={0}
              max={10}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="2"
            />
            {errors.edad_coche ? (
              <p className="text-sm text-red-600 mt-1">{errors.edad_coche}</p>
            ) : null}
          </div>

          {/* Edad Tomador */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Edad del Tomador (años)
            </label>
            <input
              type="number"
              name="edad_tomador"
              value={formData.edad_tomador}
              onChange={handleChange}
              min={18}
              max={90}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="24"
            />
            {errors.edad_tomador ? (
              <p className="text-sm text-red-600 mt-1">{errors.edad_tomador}</p>
            ) : null}
          </div>

          {/* Cilindrada */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cilindrada (cc)
            </label>
            <input
              type="number"
              name="cilindrada"
              value={formData.cilindrada}
              onChange={handleChange}
              min={50}
              max={10000}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="796"
            />
            {errors.cilindrada ? (
              <p className="text-sm text-red-600 mt-1">{errors.cilindrada}</p>
            ) : null}
          </div>

          {/* Cilindros */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cilindros
            </label>
            <input
              type="number"
              name="cilindros"
              value={formData.cilindros}
              onChange={handleChange}
              min={1}
              max={16}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="3"
            />
            {errors.cilindros ? (
              <p className="text-sm text-red-600 mt-1">{errors.cilindros}</p>
            ) : null}
          </div>

          {/* Transmisión */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Transmisión
            </label>
            <select
              name="transmision"
              value={formData.transmision}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option>Manual</option>
              <option>Automática</option>
            </select>
            {errors.transmision ? (
              <p className="text-sm text-red-600 mt-1">{errors.transmision}</p>
            ) : null}
          </div>

          {/* Combustible/Eléctrico */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Energía
            </label>
            <select
              name="comb_electrico"
              value={formData.comb_electrico}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option>Combustión</option>
              <option>Eléctrico</option>
            </select>
            {errors.comb_electrico ? (
              <p className="text-sm text-red-600 mt-1">{errors.comb_electrico}</p>
            ) : null}
          </div>

          {/* Peso */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Peso (kg)
            </label>
            <input
              type="number"
              name="peso"
              value={formData.peso}
              onChange={handleChange}
              min={300}
              max={5000}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="1185"
            />
            {errors.peso ? (
              <p className="text-sm text-red-600 mt-1">{errors.peso}</p>
            ) : null}
          </div>

          {/* Siniestro */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Siniestro
            </label>
            <select
              name="siniestro"
              value={formData.siniestro}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="0">No</option>
              <option value="1">Sí</option>
            </select>
          </div>
        </div>

        {/* Botones */}
        <div className="flex gap-3 justify-end pt-4">
          <Button
            type="button"
            onClick={onCancel}
            variant="outline"
            className="px-6"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            className="px-6 bg-blue-600 hover:bg-blue-700 text-white"
          >
            {poliza ? 'Actualizar' : 'Crear'} Póliza
          </Button>
        </div>
      </form>
    </Card>
  );
}

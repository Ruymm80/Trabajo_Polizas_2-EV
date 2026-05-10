import { createContext, useContext } from 'react';

const ValidationContext = createContext(null);

const ID_POLIZA_REGEX = /^ID\d{5}$/;
// Formato español sin vocales ni letras no permitidas.
const MATRICULA_REGEX = /^\d{4}[BCDFGHJKLMNPRSTVWXYZ]{3}$/;

export function ValidationProvider({ children }) {
  const value = {
    idPolizaRegex: ID_POLIZA_REGEX,
    matriculaRegex: MATRICULA_REGEX,
  };

  return <ValidationContext.Provider value={value}>{children}</ValidationContext.Provider>;
}

export function useValidation() {
  const context = useContext(ValidationContext);
  if (!context) {
    throw new Error('useValidation debe usarse dentro de ValidationProvider');
  }
  return context;
}

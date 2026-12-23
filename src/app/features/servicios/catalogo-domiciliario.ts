import { servicios } from '../../content';
export interface PrestacionDomiciliaria { nombre: string; descripcion: string; }
export interface CategoriaDomiciliaria { titulo: string; descripcion: string; prestaciones: PrestacionDomiciliaria[]; }
const descripciones: Record<string,string> = {
  "Atención médica": "Evaluaciones y seguimiento según la situación de cada paciente.",
  "Enfermería profesional": "Prácticas de enfermería de acuerdo con la indicación médica y la evaluación profesional.",
  "Rehabilitación": "Acompañamiento terapéutico orientado a la movilidad y autonomía.",
  "Salud integral": "Apoyo interdisciplinario para el paciente y su entorno.",
  "Asistencia y acompañamiento": "Cuidados cotidianos adaptados a las necesidades personales.",
  "Cuidados especializados": "Prestaciones que requieren evaluación y disponibilidad específicas."
};
export const CATEGORIAS_DOMICILIARIAS: CategoriaDomiciliaria[] = [...new Set(servicios.filter(x => x.modalidad === 'Domicilio').map(x => x.categoria))].map(titulo => ({
  titulo, descripcion: descripciones[titulo] ?? '',
  prestaciones: servicios.filter(x => x.modalidad === 'Domicilio' && x.categoria === titulo)
}));

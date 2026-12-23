import data from './content.json';
export interface NewsItem { id: string; category: string; date: string; title: string; description: string; body: string; activo: boolean; destacado: boolean; }
export interface Curso { slug: string; titulo: string; imagen: string; duracion: string; modalidad: string; certificado: string; cargaHoraria: string; descripcion: string; salidaLaboral: string[]; plan: string; precio: string; horarios: string; lugar: string; modulos: string[]; activo: boolean; destacado: boolean; }
export interface Servicio { id: string; modalidad: string; categoria: string; nombre: string; descripcion: string; activo: boolean; destacado: boolean; }
export const novedades: NewsItem[] = data.novedades.filter(x => x.activo);
export const cursos: Curso[] = data.cursos.filter(x => x.activo);
export const servicios: Servicio[] = data.servicios.filter(x => x.activo);
export function imagenCurso(path: string): string {
  if (/^https:\/\//i.test(path)) return path;
  return path.replace(/^\/+/, '');
}

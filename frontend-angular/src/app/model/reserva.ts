import { Cliente } from './cliente';

export interface Reserva {
  id?: number;

  // --- LÍNEA CORREGIDA ---
  // El | significa "o". Le decimos a TypeScript que 'cliente' puede ser
  // un objeto Cliente completo O un objeto que solo tenga un 'id' de tipo número.
  cliente: Cliente | { id: number };

  cancha: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado?: string;
  precio: number;
  codigo?: string;
}

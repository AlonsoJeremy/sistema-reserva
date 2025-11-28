export interface Cliente {
  id?: number;
  nombre: string;
  correo: string;
  telefono: string;
  documento: string;
  username: string;
  password?: string; // Opcional para no enviarlo siempre
  estado?: string; 
}

import { Cliente } from '../model/cliente';

describe('Cliente', () => {
  it('should create a Cliente object', () => {
    const cliente: Cliente = {
      id: 1,
      nombre: 'Juan',
      correo: 'juan@mail.com',
      telefono: '987654321',
      documento: '12345678',
      username: 'juan123'
    };

    expect(cliente).toBeTruthy();
    expect(cliente.nombre).toBe('Juan');
  });
});

package com.soccerplex.rest.application.services;

import com.soccerplex.rest.domain.dtos.CrearReservaRequest;
import com.soccerplex.rest.domain.model.Cancha;
import com.soccerplex.rest.domain.model.Reserva;
import com.soccerplex.rest.domain.repository.CanchaRepository;
import com.soccerplex.rest.domain.repository.ClienteRepository;
import com.soccerplex.rest.domain.repository.ReservaRepository;
import com.soccerplex.rest.infraestructure.persistence.entities.ReservaEntity;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class ReservaService {

    private final ReservaRepository reservaRepository;
    private final CanchaRepository canchaRepository;
    private final ClienteRepository clienteRepository;
    // ---------- NUEVO: lógica de expiración (5 minutos) ----------
    public boolean estaExpirada(Reserva reserva) {
        if (reserva == null) return true;

        if (!"PENDIENTE_PAGO".equals(reserva.getEstado())) {
            return false;
        }

        if (reserva.getFechaCreacion() == null) {
            return true; // por seguridad
        }

        LocalDateTime limite = reserva.getFechaCreacion().plusMinutes(5);
        return limite.isBefore(LocalDateTime.now());
    }
       public int eliminarPendientes() {
            List<String> estadosInvalidos = List.of("PENDIENTE", "PENDIENTE_PAGO", "EXPIRADA", "PAGO_FALLIDO");

            List<ReservaEntity> lista = reservaRepository.findByEstadoIn(estadosInvalidos);

            reservaRepository.deleteAllByEstadoIn(estadosInvalidos);

            return lista.size();
        }
                // =============================
        // 🔥 LIBERAR RESERVAS EXPIRADAS DEL CLIENTE
        // =============================
        public void liberarReservasExpiradasDeCliente(Long clienteId) {

            List<Reserva> reservas = reservaRepository.findByClienteId(clienteId);

            for (Reserva r : reservas) {

                // Solo reservas temporales
                if ("PENDIENTE_PAGO".equals(r.getEstado())) {

                    // Si ya expiró → liberarla
                    if (estaExpirada(r)) {
                        r.setEstado("EXPIRADA");
                        reservaRepository.save(r);

                        System.out.println("🔥 Reserva " + r.getId() + " marcada como EXPIRADA automáticamente.");
                    }
                }
            }
        }


    // ---------- REGISTRAR RESERVA CON BLOQUEO DE 5 MIN -----------

      public Reserva registrar(CrearReservaRequest request) {

            // 1. Validar cliente
            if (!clienteRepository.existsById(request.getClienteId())) {
                throw new RuntimeException("Cliente no existe");
            }

            // 2. Validar cancha
            Cancha cancha = canchaRepository.findById(request.getCanchaId())
                    .orElseThrow(() -> new RuntimeException("Cancha no encontrada"));

            // ============================
            // VALIDACIONES DE NEGOCIO
            // ============================

            if (request.getFecha().isBefore(LocalDate.now())) {
                throw new RuntimeException("No se puede reservar fechas pasadas");
            }

            if (request.getHoraFin().isBefore(request.getHoraInicio())) {
                throw new RuntimeException("La hora de fin no puede ser menor a la hora de inicio");
            }

            if (request.getHoraInicio().equals(request.getHoraFin())) {
                throw new RuntimeException("La hora de inicio y fin no pueden ser iguales");
            }

            LocalTime apertura = LocalTime.of(6, 0);
            LocalTime cierre = LocalTime.of(23, 59);

            if (request.getHoraInicio().isBefore(apertura) || request.getHoraFin().isAfter(cierre)) {
                throw new RuntimeException("Horario fuera de servicio (6:00 a 24:00)");
            }

            // ============================
            // BUSCAR CRUCE DE HORARIOS
            // ============================

            List<Reserva> ocupadas = reservaRepository.findOverlapping(
                    request.getCanchaId(),
                    request.getFecha(),
                    request.getHoraInicio(),
                    request.getHoraFin()
            );

            // Expirar vencidas
            for (Reserva r : ocupadas) {
                if (estaExpirada(r)) {
                    r.setEstado("EXPIRADA");
                    reservaRepository.save(r);
                }
            }

            ocupadas = reservaRepository.findOverlapping(
                    request.getCanchaId(),
                    request.getFecha(),
                    request.getHoraInicio(),
                    request.getHoraFin()
            );

            if (!ocupadas.isEmpty()) {
                throw new RuntimeException("La cancha ya está ocupada o en proceso de pago");
            }

            // ============================
            // CREAR RESERVA
            // ============================

            Reserva r = new Reserva();
            r.setCodigo(UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            r.setEstado("PENDIENTE_PAGO");
            r.setFecha(request.getFecha());
            r.setHoraInicio(request.getHoraInicio());
            r.setHoraFin(request.getHoraFin());
            r.setPrecio(calcularPrecio(cancha, request.getHoraInicio(), request.getHoraFin()));
            r.setCanchaId(request.getCanchaId());
            r.setClienteId(request.getClienteId());
            r.setFechaCreacion(LocalDateTime.now());

            return reservaRepository.save(r);
        }



    private double calcularPrecio(Cancha cancha, LocalTime inicio, LocalTime fin) {
        LocalTime limite = LocalTime.of(18, 0);
        double precioDia = cancha.getPrecioDia();
        double precioNoche = cancha.getPrecioNoche();

        if (!inicio.isAfter(limite) && !fin.isAfter(limite)) {
            return precioDia;
        }

        if (inicio.isAfter(limite)) {
            return precioNoche;
        }

        double horasDia = (limite.toSecondOfDay() - inicio.toSecondOfDay()) / 3600.0;
        double horasNoche = (fin.toSecondOfDay() - limite.toSecondOfDay()) / 3600.0;

        return (horasDia * precioDia) + (horasNoche * precioNoche);
    }

    public List<Reserva> registrarMultiples(List<CrearReservaRequest> requests) {
        return requests.stream()
                .map(this::registrar)
                .toList();
    }

    @Transactional(readOnly = true)
    public Optional<Reserva> buscarPorId(Long id) {
        return reservaRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public List<Reserva> listarTodas() {
        return reservaRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Reserva> listarPorCliente(Long clienteId) {
        return reservaRepository.findByClienteId(clienteId);
    }

    public void eliminar(Long id) {
        reservaRepository.deleteById(id);
    }

    public Reserva actualizarEstado(Long id, String nuevoEstado) {
        Reserva reserva = reservaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reserva no encontrada"));

        reserva.setEstado(nuevoEstado);
        return reservaRepository.save(reserva);
    }

    public void eliminarTodas() {
        reservaRepository.deleteAll();
    }
}

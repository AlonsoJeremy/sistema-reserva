package com.soccerplex.rest.application.services;

import com.soccerplex.rest.domain.model.Pago;
import com.soccerplex.rest.domain.model.Reserva;
import com.soccerplex.rest.domain.repository.PagoRepository;
import com.soccerplex.rest.domain.repository.ReservaRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class PagoService {

    private final PagoRepository pagoRepository;
    private final ReservaRepository reservaRepository;

    /**
     * Registra un pago aprobado y marca la reserva como PAGADO.
     */
       public Pago registrarPago(Pago pago) {

        // 1. Validar duplicados
        if (pagoRepository.existsByCodigoAprobacion(pago.getCodigoAprobacion())) {
            throw new RuntimeException("Este pago ya fue procesado (chargeId duplicado)");
        }

        // 2. Validar reserva
        Reserva reserva = reservaRepository.findById(pago.getReservaId())
                .orElseThrow(() -> new RuntimeException("Reserva no encontrada"));

        if ("PAGADO".equals(reserva.getEstado())) {
            throw new RuntimeException("La reserva ya está pagada");
        }

        // 3. Registrar pago
        pago.setFechaRegistro(LocalDateTime.now());
        pago.setEstado("PAGADO");

        Pago guardado = pagoRepository.save(pago);

        // 4. Actualizar reserva
        reserva.setEstado("PAGADO");
        reservaRepository.save(reserva);

        return guardado;
    }


}

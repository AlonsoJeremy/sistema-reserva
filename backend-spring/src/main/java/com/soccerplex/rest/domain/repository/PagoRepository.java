package com.soccerplex.rest.domain.repository;

import com.soccerplex.rest.domain.model.Pago;
import java.util.List;
import java.util.Optional;

public interface PagoRepository {

    Pago save(Pago pago);

    Optional<Pago> findById(Long id);

    List<Pago> findAll();

    void deleteById(Long id);

    boolean existsById(Long id);

    boolean existsByCodigoAprobacion(String codigoAprobacion);
    Optional<Pago> findByCodigoAprobacion(String codigoAprobacion);
}

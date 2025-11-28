package com.soccerplex.rest.infraestructure.persistence.repositories;

import com.soccerplex.rest.domain.model.Pago;
import com.soccerplex.rest.domain.repository.PagoRepository;
import com.soccerplex.rest.infraestructure.persistence.entities.PagoEntity;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

@Repository
public class SpringDataPagoRepository implements PagoRepository {

    private final JpaPagoRepository jpa;

    public SpringDataPagoRepository(JpaPagoRepository jpa) {
        this.jpa = jpa;
    }
    @Override
    public boolean existsByCodigoAprobacion(String codigo) {
        return jpa.existsByCodigoAprobacion(codigo);
    }

    @Override
    public Optional<Pago> findByCodigoAprobacion(String codigo) {
        return jpa.findByCodigoAprobacion(codigo).map(PagoEntity::toDomain);
    }
    @Override
    public Pago save(Pago pago) {
        PagoEntity entity = PagoEntity.fromDomain(pago);
        return jpa.save(entity).toDomain();
    }

    @Override
    public Optional<Pago> findById(Long id) {
        return jpa.findById(id).map(PagoEntity::toDomain);
    }

    @Override
    public List<Pago> findAll() {
        throw new UnsupportedOperationException("Unimplemented method 'findAll'");
    }

    @Override
    public void deleteById(Long id) {
        throw new UnsupportedOperationException("Unimplemented method 'deleteById'");
    }

    @Override
    public boolean existsById(Long id) {
        throw new UnsupportedOperationException("Unimplemented method 'existsById'");
    }
}

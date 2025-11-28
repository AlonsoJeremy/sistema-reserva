package com.soccerplex.rest.infraestructure.persistence.repositories;

import com.soccerplex.rest.domain.model.Cliente;
import com.soccerplex.rest.domain.repository.ClienteRepository;
import com.soccerplex.rest.infraestructure.persistence.entities.ClienteEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
/**
 * Patrón aplicado: Repository
 * Rol: Abstracción de la capa de acceso a datos.
 * Justificación: Permite interactuar con la base de datos sin exponer detalles
 * de persistencia al dominio o a los servicios.
 */

@Repository
@RequiredArgsConstructor
public class JpaClienteRepository implements ClienteRepository {

    private final SpringDataClienteRepository springDataRepo;

    @Override
    public Cliente save(Cliente cliente) {
        ClienteEntity entity = ClienteEntity.fromDomain(cliente);
        ClienteEntity entityGuardada = springDataRepo.save(entity);
        return entityGuardada.toDomain();
    }

    @Override
    public Optional<Cliente> findById(Long id) {
        return springDataRepo.findById(id)
                             .map(ClienteEntity::toDomain);
    }

    @Override
    public Optional<Cliente> findByCorreo(String correo) {
        return springDataRepo.findByCorreo(correo)
                             .map(ClienteEntity::toDomain);
    }

    @Override
    public List<Cliente> findAll() {                      // 👈 NUEVO
        return springDataRepo.findAll().stream()
                .map(ClienteEntity::toDomain)
                .toList();
    }

    @Override
    public void deleteById(Long id) {
        springDataRepo.deleteById(id);
    }

    @Override
    public boolean existsById(Long id) {
        return springDataRepo.existsById(id);
    }
}

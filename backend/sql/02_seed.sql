USE techcontrol;

INSERT INTO empresas (nombre, rnc_o_nit, estado)
VALUES ('Fiber Up Solution', '131000001', 'ACTIVA');

SET @empresa_id = LAST_INSERT_ID();

INSERT INTO usuarios (empresa_id, nombre, email, password_hash, rol)
VALUES
  (@empresa_id, 'Admin Empresa', 'admin@fiberup.do', '$2b$10$ejemplo_hash_empresa', 'EMPRESA'),
  (@empresa_id, 'Supervisor Demo', 'supervisor@fiberup.do', '$2b$10$ejemplo_hash_supervisor', 'SUPERVISOR'),
  (@empresa_id, 'Técnico Demo', 'tecnico@fiberup.do', '$2b$10$ejemplo_hash_tecnico', 'TECNICO');

INSERT INTO catalogo_trabajos (empresa_id, nombre, tarifa_base)
VALUES
  (@empresa_id, 'Instalación Fibra Óptica', 1500.00),
  (@empresa_id, 'Mantenimiento Preventivo', 800.00),
  (@empresa_id, 'Reparación de Empalme', 1200.00);

SET @tecnico_id = (
  SELECT id FROM usuarios WHERE empresa_id = @empresa_id AND email = 'tecnico@fiberup.do' LIMIT 1
);
SET @supervisor_id = (
  SELECT id FROM usuarios WHERE empresa_id = @empresa_id AND email = 'supervisor@fiberup.do' LIMIT 1
);
SET @cat_instalacion = (
  SELECT id FROM catalogo_trabajos WHERE empresa_id = @empresa_id AND nombre = 'Instalación Fibra Óptica' LIMIT 1
);

INSERT INTO trabajos (empresa_id, tecnico_id, catalogo_trabajo_id, fecha_trabajo, precio_aplicado, observaciones)
VALUES
  (@empresa_id, @tecnico_id, @cat_instalacion, '2026-12-14', 1500.00, 'Empalme y prueba de potencia OK'),
  (@empresa_id, @tecnico_id, @cat_instalacion, '2026-12-15', 1500.00, 'Instalación residencial completada');

INSERT INTO reportes_semanales (empresa_id, tecnico_id, semana_inicio, semana_fin, estado, total_pagar)
VALUES (@empresa_id, @tecnico_id, '2026-12-14', '2026-12-20', 'ENVIADO', 3000.00);

SET @reporte_id = LAST_INSERT_ID();

INSERT INTO detalle_reporte_trabajos (reporte_id, trabajo_id)
SELECT @reporte_id, id
FROM trabajos
WHERE empresa_id = @empresa_id AND tecnico_id = @tecnico_id;
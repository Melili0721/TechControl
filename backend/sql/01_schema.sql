CREATE DATABASE IF NOT EXISTS techcontrol
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE techcontrol;

CREATE TABLE empresas (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  rnc_o_nit VARCHAR(30) NULL,
  estado ENUM('ACTIVA', 'SUSPENDIDA') NOT NULL DEFAULT 'ACTIVA',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE usuarios (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  empresa_id BIGINT UNSIGNED NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol ENUM('EMPRESA', 'SUPERVISOR', 'TECNICO') NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_empresa FOREIGN KEY (empresa_id) REFERENCES empresas(id),
  CONSTRAINT uq_usuarios_empresa_email UNIQUE (empresa_id, email)
) ENGINE=InnoDB;

CREATE TABLE catalogo_trabajos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  empresa_id BIGINT UNSIGNED NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  tarifa_base DECIMAL(10,2) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT fk_catalogo_empresa FOREIGN KEY (empresa_id) REFERENCES empresas(id),
  CONSTRAINT chk_tarifa_positiva CHECK (tarifa_base >= 0)
) ENGINE=InnoDB;

CREATE TABLE trabajos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  empresa_id BIGINT UNSIGNED NOT NULL,
  tecnico_id BIGINT UNSIGNED NOT NULL,
  catalogo_trabajo_id BIGINT UNSIGNED NOT NULL,
  fecha_trabajo DATE NOT NULL,
  precio_aplicado DECIMAL(10,2) NOT NULL,
  observaciones TEXT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_trabajos_empresa FOREIGN KEY (empresa_id) REFERENCES empresas(id),
  CONSTRAINT fk_trabajos_tecnico FOREIGN KEY (tecnico_id) REFERENCES usuarios(id),
  CONSTRAINT fk_trabajos_catalogo FOREIGN KEY (catalogo_trabajo_id) REFERENCES catalogo_trabajos(id),
  CONSTRAINT chk_precio_positivo CHECK (precio_aplicado >= 0)
) ENGINE=InnoDB;

CREATE TABLE reportes_semanales (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  empresa_id BIGINT UNSIGNED NOT NULL,
  tecnico_id BIGINT UNSIGNED NOT NULL,
  semana_inicio DATE NOT NULL,
  semana_fin DATE NOT NULL,
  estado ENUM('BORRADOR', 'ENVIADO', 'APROBADO', 'DEVUELTO') NOT NULL DEFAULT 'BORRADOR',
  total_pagar DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  motivo_devolucion TEXT NULL,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_reportes_empresa FOREIGN KEY (empresa_id) REFERENCES empresas(id),
  CONSTRAINT fk_reportes_tecnico FOREIGN KEY (tecnico_id) REFERENCES usuarios(id),
  CONSTRAINT uq_reporte_semana_tecnico UNIQUE (empresa_id, tecnico_id, semana_inicio)
) ENGINE=InnoDB;

CREATE TABLE detalle_reporte_trabajos (
  reporte_id BIGINT UNSIGNED NOT NULL,
  trabajo_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (reporte_id, trabajo_id),
  CONSTRAINT fk_det_reporte FOREIGN KEY (reporte_id) REFERENCES reportes_semanales(id) ON DELETE CASCADE,
  CONSTRAINT fk_det_trabajo FOREIGN KEY (trabajo_id) REFERENCES trabajos(id)
) ENGINE=InnoDB;

CREATE TABLE revisiones_reporte (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  empresa_id BIGINT UNSIGNED NOT NULL,
  reporte_id BIGINT UNSIGNED NOT NULL,
  supervisor_id BIGINT UNSIGNED NOT NULL,
  accion ENUM('APROBADO', 'DEVUELTO') NOT NULL,
  comentario TEXT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rev_empresa FOREIGN KEY (empresa_id) REFERENCES empresas(id),
  CONSTRAINT fk_rev_reporte FOREIGN KEY (reporte_id) REFERENCES reportes_semanales(id),
  CONSTRAINT fk_rev_supervisor FOREIGN KEY (supervisor_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;

CREATE INDEX idx_trabajos_empresa_tecnico_fecha ON trabajos (empresa_id, tecnico_id, fecha_trabajo);
CREATE INDEX idx_reportes_empresa_estado ON reportes_semanales (empresa_id, estado);
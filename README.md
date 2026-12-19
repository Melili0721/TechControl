# TechControl

Plataforma web multiempresa para el registro de trabajos técnicos, elaboración y revisión de reportes semanales, control de aislamiento por empresa (`empresa_id`) y cálculo automático de totales y pagos semanales (enfocada inicialmente en empresas de servicios técnicos como Fiber Up Solution).

## Equipo (InnovaTeam)
- **Joan Manuel Dilone Camacho** — Backend (Node.js y Express), autenticación/roles, aislamiento multiempresa y cálculo de pagos
- **Melody L. Morillo** — Frontend (React), pantallas principales y consumo de API
- **Luis Miguel Rosario Suarez** — Base de datos (MySQL / MySQL Workbench), consultas de repositorio, QA y coordinación en Trello

## Facilitador / Clínica técnica
- **Joan Gregorio Pérez** (validación de clínica técnica — Semana 3)

## Stack tecnológico
- **Frontend:** React (despliegue en Vercel)
- **Backend:** Node.js y Express (despliegue en Render)
- **Base de datos:** MySQL (gestionada con MySQL Workbench; tipos `DECIMAL` para montos)
- **Gestión y organización:** Git, GitHub, Visual Studio Code y Trello

## Arquitectura
Arquitectura en capas modular (en línea con el enfoque de 3 capas discutido en clínica):

- **Backend (`backend/src`):**
  - `config/`: conexión a MySQL y variables de entorno
  - `middlewares/`: autenticación JWT, roles y aislamiento multiempresa (`empresa_id`)
  - `modulos/[modulo]/`: `rutas.js`, `controlador.js`, `servicio.js` y `repositorio.js`
- **Frontend (`frontend/src`):**
  - `api/`: peticiones HTTP hacia el backend
  - `componentes/`: componentes reutilizables de interfaz
  - `vistas/`: inicio de sesión, panel de empresa, pantalla del técnico y panel del supervisor
  - `docs/`: documentación del cliente

## Alcance del MVP (8 semanas)
- Inicio de sesión, gestión de usuarios y roles/permisos
- Catálogo de tipos de trabajo y tarifas por empresa
- Registro diario de trabajos técnicos, envío y revisión/aprobación/devolución de reportes semanales
- Cálculo automático de pagos semanales y panel básico de estadísticas
- *(Queda para V2 / futuro: módulo de préstamos a técnicos, pagos integrados en plataforma, notificaciones automáticas y analítica avanzada)*

## Enlaces del proyecto
- **Tablero Trello:** `[https://trello.com/invite/b/6b2588d1f5654be5a6a68ff5/ATTI9943508ad6001d1f378307c6caacc842554CBCD1/techcontrol-innovateam]`

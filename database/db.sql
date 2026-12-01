CREATE DATABASE solperu;
USE solperu;

CREATE TABLE trabajadores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dni CHAR(8) NOT NULL UNIQUE,
    apellidos VARCHAR(100) NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    genero ENUM('M', 'F') NOT NULL,
    fechanacimiento DATE NOT NULL,
    tipocontrato ENUM('directo', 'tercero') NOT NULL
);

CREATE TABLE procesos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    objetivo VARCHAR(200) NOT NULL,
    periodo VARCHAR(50) NOT NULL,
    fecha DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE candidatos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_proceso INT NOT NULL,
    id_trabajador INT NOT NULL,
    slogan VARCHAR(200) NOT NULL,
    UNIQUE KEY uk_proceso_trabajador (id_proceso, id_trabajador), 
    FOREIGN KEY (id_proceso) REFERENCES procesos(id) ON DELETE CASCADE,
    FOREIGN KEY (id_trabajador) REFERENCES trabajadores(id) ON DELETE CASCADE 
);

CREATE TABLE propuestas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_candidato INT NOT NULL,
    descripcion VARCHAR(255) NOT NULL,
    FOREIGN KEY (id_candidato) REFERENCES candidatos(id) ON DELETE CASCADE
);

CREATE TABLE sufragios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_proceso INT NOT NULL,
    id_trabajador INT NOT NULL,
    id_candidato INT NOT NULL,
    fecha_voto DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_voto_unico (id_proceso, id_trabajador),
    FOREIGN KEY (id_proceso) REFERENCES procesos(id) ON DELETE CASCADE,
    FOREIGN KEY (id_trabajador) REFERENCES trabajadores(id) ON DELETE CASCADE,
    FOREIGN KEY (id_candidato) REFERENCES candidatos(id) ON DELETE CASCADE
);

INSERT INTO trabajadores (dni, apellidos, nombres, genero, fechanacimiento, tipocontrato) VALUES
('10000001', 'Quispe Mamani', 'Carlos Alberto', 'M', '1988-03-15', 'directo'),
('10000002', 'Flores Huamán', 'María Elena', 'F', '1990-07-22', 'directo'),
('10000003', 'Rojas Mendoza', 'Jorge Luis', 'M', '1985-11-10', 'tercero'),
('10000004', 'Sánchez Paredes', 'Ana Lucía', 'F', '1992-01-30', 'directo'),
('10000005', 'Chávez Torres', 'Miguel Ángel', 'M', '1987-06-18', 'directo'),
('10000006', 'Vargas Castillo', 'Rosa Isabel', 'F', '1991-09-05', 'tercero'),
('10000007', 'Díaz Salazar', 'Pedro Pablo', 'M', '1984-12-12', 'directo'),
('10000008', 'Gómez Ruiz', 'Carmen Julia', 'F', '1993-04-25', 'directo'),
('10000009', 'Mendoza Silva', 'Ricardo José', 'M', '1989-08-14', 'tercero'),
('20000001', 'Alvarado Cruz', 'Luis Fernando', 'M', '1994-02-11', 'directo'),
('20000002', 'Benites León', 'Sofía Valery', 'F', '1995-05-19', 'tercero'),
('20000003', 'Cárdenas Soto', 'Diego Armando', 'M', '1990-10-03', 'directo'),
('20000004', 'Delgado Peña', 'Valeria Nicol', 'F', '1996-08-27', 'directo'),
('20000005', 'Espinoza Ríos', 'Héctor Manuel', 'M', '1986-01-14', 'tercero'),
('20000006', 'Fernández Ortiz', 'Patricia Liz', 'F', '1991-03-09', 'directo'),
('20000007', 'García Morales', 'Andrés Felipe', 'M', '1993-07-21', 'directo'),
('20000008', 'Herrera Campos', 'Claudia Paola', 'F', '1992-11-16', 'tercero'),
('20000009', 'Ibarra Núñez', 'Oscar Eduardo', 'M', '1989-04-02', 'directo'),
('20000010', 'Jiménez Vega', 'Gabriela Sol', 'F', '1997-09-28', 'directo'),
('20000011', 'Lozano Reyes', 'Cristian Joel', 'M', '1994-12-05', 'tercero'),
('20000012', 'Medina Castro', 'Natalia Belén', 'F', '1995-06-13', 'directo'),
('20000013', 'Navarro Ramos', 'Renzo Martín', 'M', '1988-08-30', 'directo'),
('20000014', 'Ortega Méndez', 'Diana Carolina', 'F', '1990-02-17', 'tercero'),
('20000015', 'Paredes Guzmán', 'Victor Hugo', 'M', '1987-05-24', 'directo'),
('20000016', 'Quevedo Luna', 'Fiorella Ruth', 'F', '1996-10-11', 'directo'),
('20000017', 'Ramírez Acosta', 'Kevin Alexander', 'M', '1998-01-08', 'tercero'),
('20000018', 'Salas Figueroa', 'Mónica Esther', 'F', '1991-07-15', 'directo'),
('20000019', 'Tapia Cordero', 'Raúl Enrique', 'M', '1985-09-20', 'directo'),
('20000020', 'Ulloa Peralta', 'Lorena Beatriz', 'F', '1993-12-01', 'tercero');

INSERT INTO procesos (objetivo, periodo, fecha, hora_inicio, hora_fin) VALUES
('Comité de Seguridad y Salud en el Trabajo (CSST)', '2026-II', CURDATE(), '00:00:00', '23:59:59'),
('Comité de Bienestar Social y Cultura', '2026-II', CURDATE(), '00:00:00', '23:59:59'), --curdate() es la fecha actual del sistema
('Comité de Ética y Transparencia (INHABILITADO)', '2026-I', DATE_SUB(CURDATE(), INTERVAL 10 DAY), '08:00:00', '17:00:00'); -- date_sub() es la fecha actual menos 10 dias, para simular un proceso pasado

INSERT INTO candidatos (id_proceso, id_trabajador, slogan) VALUES
(1, 1, 'Seguridad primero, compromiso de todos'),
(1, 2, 'Prevención activa en cada puesto de trabajo'),
(1, 3, 'Cero accidentes, bienestar garantizado'),
(2, 4, 'Unidos por un mejor clima laboral'),
(2, 5, 'Deporte, salud e integración para SOLPERU'),
(2, 6, 'Más beneficios y espacios para tu familia'),
(3, 7, 'Transparencia y justicia laboral'),
(3, 8, 'Tu voz cuenta en cada decisión'),
(3, 9, 'Integridad y respeto en toda la empresa');

INSERT INTO propuestas (id_candidato, descripcion) VALUES
(1, 'Renovación trimestral de equipos de protección personal (EPP)'),
(1, 'Capacitaciones prácticas en primeros auxilios por área'),
(1, 'Buzón digital anónimo para reporte inmediato de riesgos'),
(2, 'Inspecciones mensuales preventivas en planta y oficinas'),
(2, 'Pausas activas ergonómicas dirigidas dos veces al día'),
(2, 'Mejora de señalización y rutas de evacuación'),
(3, 'Chequeos médicos preventivos semestrales'),
(3, 'Actualización del plan de respuesta ante emergencias'),
(3, 'Comités zonales de vigilancia en seguridad'),
(4, 'Torneos deportivos interáreas cada trimestre'),
(4, 'Convenios educativos con institutos y universidades'),
(4, 'Reconocimiento mensual al colaborador destacado'),
(5, 'Programa de salud mental y talleres antiestrés'),
(5, 'Celebración integrada de cumpleaños del mes'),
(5, 'Descuentos corporativos en gimnasios y centros recreativos'),
(6, 'Vacaciones útiles para hijos de trabajadores'),
(6, 'Feria interna de emprendimientos de colaboradores'),
(6, 'Campañas de voluntariado y responsabilidad social'),
(7, 'Auditoría abierta de procesos internos'),
(7, 'Canal directo de atención de consultas laborales'),
(7, 'Publicación trimestral de informes de gestión'),
(8, 'Talleres de ética e igualdad de oportunidades'),
(8, 'Protocolo ágil de resolución de conflictos'),
(8, 'Encuestas semestrales de satisfacción interna'),
(9, 'Código de conducta accesible para personal directo y tercero'),
(9, 'Charlas de liderazgo ético para supervisores'),
(9, 'Seguimiento transparente a acuerdos de comité');

INSERT INTO sufragios (id_proceso, id_trabajador, id_candidato) VALUES
(1, 10, 1),
(1, 11, 2),
(1, 12, 1),
(2, 10, 4);

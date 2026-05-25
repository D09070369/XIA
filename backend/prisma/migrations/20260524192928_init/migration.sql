-- CreateTable
CREATE TABLE `Especialista` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Especialista_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Paciente` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(191) NOT NULL,
    `fechaNacimiento` DATETIME(3) NOT NULL,
    `edad` INTEGER NOT NULL,
    `escolaridad` VARCHAR(191) NOT NULL,
    `areaDificultad` VARCHAR(191) NOT NULL,
    `nivelDificultad` VARCHAR(191) NOT NULL,
    `intereses` VARCHAR(191) NULL,
    `especialistaId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CategoriaFigura` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `CategoriaFigura_nombre_key`(`nombre`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Figura` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(191) NOT NULL,
    `imagenUrl` VARCHAR(191) NULL,
    `categoriaId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Terapia` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(191) NOT NULL,
    `objetivoTerapeutico` VARCHAR(191) NOT NULL,
    `pacienteId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TerapiaFigura` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `terapiaId` INTEGER NOT NULL,
    `figuraId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Sesion` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fecha` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `observaciones` TEXT NULL,
    `terapiaId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RespuestaAudio` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `audioUrl` VARCHAR(191) NOT NULL,
    `duracion` DOUBLE NULL,
    `sesionId` INTEGER NOT NULL,
    `figuraId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Evaluacion` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `estrellas` INTEGER NOT NULL,
    `observaciones` TEXT NULL,
    `respuestaAudioId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Evaluacion_respuestaAudioId_key`(`respuestaAudioId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RecomendacionLLM` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `consigna` TEXT NOT NULL,
    `objetivoTerapeutico` VARCHAR(191) NOT NULL,
    `nivelDificultad` VARCHAR(191) NOT NULL,
    `justificacion` TEXT NOT NULL,
    `aprobadaEspecialista` BOOLEAN NOT NULL DEFAULT false,
    `terapiaId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ExplicacionXAI` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `reglasActivadas` TEXT NOT NULL,
    `actividadRecomendada` VARCHAR(191) NOT NULL,
    `justificacion` TEXT NOT NULL,
    `terapiaId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Paciente` ADD CONSTRAINT `Paciente_especialistaId_fkey` FOREIGN KEY (`especialistaId`) REFERENCES `Especialista`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Figura` ADD CONSTRAINT `Figura_categoriaId_fkey` FOREIGN KEY (`categoriaId`) REFERENCES `CategoriaFigura`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Terapia` ADD CONSTRAINT `Terapia_pacienteId_fkey` FOREIGN KEY (`pacienteId`) REFERENCES `Paciente`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TerapiaFigura` ADD CONSTRAINT `TerapiaFigura_terapiaId_fkey` FOREIGN KEY (`terapiaId`) REFERENCES `Terapia`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TerapiaFigura` ADD CONSTRAINT `TerapiaFigura_figuraId_fkey` FOREIGN KEY (`figuraId`) REFERENCES `Figura`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Sesion` ADD CONSTRAINT `Sesion_terapiaId_fkey` FOREIGN KEY (`terapiaId`) REFERENCES `Terapia`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RespuestaAudio` ADD CONSTRAINT `RespuestaAudio_sesionId_fkey` FOREIGN KEY (`sesionId`) REFERENCES `Sesion`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RespuestaAudio` ADD CONSTRAINT `RespuestaAudio_figuraId_fkey` FOREIGN KEY (`figuraId`) REFERENCES `Figura`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Evaluacion` ADD CONSTRAINT `Evaluacion_respuestaAudioId_fkey` FOREIGN KEY (`respuestaAudioId`) REFERENCES `RespuestaAudio`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RecomendacionLLM` ADD CONSTRAINT `RecomendacionLLM_terapiaId_fkey` FOREIGN KEY (`terapiaId`) REFERENCES `Terapia`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ExplicacionXAI` ADD CONSTRAINT `ExplicacionXAI_terapiaId_fkey` FOREIGN KEY (`terapiaId`) REFERENCES `Terapia`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

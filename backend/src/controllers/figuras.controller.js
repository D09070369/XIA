import { unlink } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import prisma from '../config/prisma.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function deleteImageFile(imagenUrl) {
  if (!imagenUrl) return;
  try {
    const rel = imagenUrl.startsWith('/') ? imagenUrl.slice(1) : imagenUrl;
    await unlink(join(__dirname, '../..', rel));
  } catch { /* archivo ya inexistente */ }
}

export async function getAll(req, res, next) {
  try {
    const where = req.query.categoriaId
      ? { categoriaId: Number(req.query.categoriaId) }
      : undefined;
    const data = await prisma.figura.findMany({
      where,
      orderBy: { nombre: 'asc' },
      include: { categoria: { select: { id: true, nombre: true } } },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function getOne(req, res, next) {
  try {
    const data = await prisma.figura.findUniqueOrThrow({
      where: { id: Number(req.params.id) },
      include: { categoria: true },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const { nombre, categoriaId } = req.body;
    if (!nombre?.trim() || !categoriaId) return res.status(400).json({ error: 'nombre y categoriaId son requeridos' });
    const imagenUrl = req.file ? `/uploads/figuras/${req.file.filename}` : null;
    const data = await prisma.figura.create({
      data: { nombre: nombre.trim(), imagenUrl, categoriaId: Number(categoriaId) },
      include: { categoria: { select: { id: true, nombre: true } } },
    });
    res.status(201).json(data);
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { nombre, categoriaId } = req.body;
    const existing = await prisma.figura.findUniqueOrThrow({ where: { id } });

    let imagenUrl = existing.imagenUrl;
    if (req.file) {
      await deleteImageFile(existing.imagenUrl);
      imagenUrl = `/uploads/figuras/${req.file.filename}`;
    }

    const data = await prisma.figura.update({
      where: { id },
      data: {
        ...(nombre && { nombre: nombre.trim() }),
        ...(categoriaId && { categoriaId: Number(categoriaId) }),
        imagenUrl,
      },
      include: { categoria: { select: { id: true, nombre: true } } },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    const figura = await prisma.figura.findUniqueOrThrow({ where: { id } });
    await prisma.figura.delete({ where: { id } });
    await deleteImageFile(figura.imagenUrl);
    res.status(204).send();
  } catch (err) { next(err); }
}

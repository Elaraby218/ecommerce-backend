const { PrismaClient } = require('@prisma/client');
const fs = require('fs').promises;
const path = require('path');

const prisma = new PrismaClient();

function guessMime(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'application/octet-stream';
}

async function importCategories() {
  console.log('Importing category images...');
  const cats = await prisma.category.findMany({ where: { image_data: null }, select: { id: true, image_url: true } });
  for (const c of cats) {
    if (!c.image_url) continue;
    const relative = c.image_url.replace(/^\/+/, '');
    const filepath = path.join(process.cwd(), relative);
    try {
      const buf = await fs.readFile(filepath);
      const mime = guessMime(filepath);
      await prisma.category.update({ where: { id: c.id }, data: { image_data: buf, image_mime: mime, image_filename: path.basename(filepath), image_size: buf.length } });
      console.log('Imported category', c.id);
    } catch (err) {
      console.warn('Skipped category', c.id, err.message);
    }
  }
}

async function importProductImages() {
  console.log('Importing product images...');
  const imgs = await prisma.productImage.findMany({ where: { image_data: null }, select: { id: true, url: true } });
  for (const im of imgs) {
    if (!im.url) continue;
    const relative = im.url.replace(/^\/+/, '');
    const filepath = path.join(process.cwd(), relative);
    try {
      const buf = await fs.readFile(filepath);
      const mime = guessMime(filepath);
      await prisma.productImage.update({ where: { id: im.id }, data: { image_data: buf, image_mime: mime, image_filename: path.basename(filepath), image_size: buf.length } });
      console.log('Imported product image', im.id);
    } catch (err) {
      console.warn('Skipped product image', im.id, err.message);
    }
  }
}

async function importSubcategories() {
  console.log('Importing subcategory images...');
  const subs = await prisma.subcategory.findMany({ where: { image_data: null }, select: { id: true, image_url: true } });
  for (const s of subs) {
    if (!s.image_url) continue;
    const relative = s.image_url.replace(/^\/+/, '');
    const filepath = path.join(process.cwd(), relative);
    try {
      const buf = await fs.readFile(filepath);
      const mime = guessMime(filepath);
      await prisma.subcategory.update({ where: { id: s.id }, data: { image_data: buf, image_mime: mime, image_filename: path.basename(filepath), image_size: buf.length } });
      console.log('Imported subcategory', s.id);
    } catch (err) {
      console.warn('Skipped subcategory', s.id, err.message);
    }
  }
}

async function main() {
  try {
    await importCategories();
    await importProductImages();
    await importSubcategories();
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

main();

const { PrismaClient } = require('@prisma/client');
const fs = require('fs').promises;
const path = require('path');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

const prisma = new PrismaClient();
const s3 = new S3Client({
  region: process.env.S3_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT || undefined,
  forcePathStyle: !!process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY,
  },
});
const BUCKET = process.env.S3_BUCKET;

function guessMime(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'application/octet-stream';
}

async function uploadFileToS3(key, filepath) {
  const buf = await fs.readFile(filepath);
  const cmd = new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: buf, ContentType: guessMime(filepath) });
  await s3.send(cmd);
}

async function importCategories() {
  const cats = await prisma.category.findMany({ select: { id: true, image_url: true } });
  for (const c of cats) {
    if (!c.image_url) continue;
    if (!c.image_url.startsWith('/uploads/')) continue;
    const relative = c.image_url.replace(/^\/+/, '');
    const filepath = path.join(process.cwd(), relative);
    try {
      const key = `categories/${path.basename(relative)}`;
      await uploadFileToS3(key, filepath);
      await prisma.category.update({ where: { id: c.id }, data: { image_url: key } });
      console.log('Uploaded category', c.id, '->', key);
    } catch (err) {
      console.warn('Failed category', c.id, err.message);
    }
  }
}

async function importProductImages() {
  const imgs = await prisma.productImage.findMany({ select: { id: true, url: true } });
  for (const im of imgs) {
    if (!im.url) continue;
    if (!im.url.startsWith('/uploads/')) continue;
    const relative = im.url.replace(/^\/+/, '');
    const filepath = path.join(process.cwd(), relative);
    try {
      const key = `products/${path.basename(relative)}`;
      await uploadFileToS3(key, filepath);
      await prisma.productImage.update({ where: { id: im.id }, data: { url: key } });
      console.log('Uploaded productImage', im.id, '->', key);
    } catch (err) {
      console.warn('Failed product image', im.id, err.message);
    }
  }
}

async function importSubcategories() {
  const subs = await prisma.subcategory.findMany({ select: { id: true, image_url: true } });
  for (const s of subs) {
    if (!s.image_url) continue;
    if (!s.image_url.startsWith('/uploads/')) continue;
    const relative = s.image_url.replace(/^\/+/, '');
    const filepath = path.join(process.cwd(), relative);
    try {
      const key = `subcategories/${path.basename(relative)}`;
      await uploadFileToS3(key, filepath);
      await prisma.subcategory.update({ where: { id: s.id }, data: { image_url: key } });
      console.log('Uploaded subcategory', s.id, '->', key);
    } catch (err) {
      console.warn('Failed subcategory', s.id, err.message);
    }
  }
}

async function main() {
  if (!BUCKET) {
    console.error('S3_BUCKET environment variable required');
    process.exit(1);
  }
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

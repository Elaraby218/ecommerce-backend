const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * This script fixes product kit image URLs that contain full presigned URLs
 * instead of just S3 keys. It extracts the S3 key from the URL and updates
 * the database.
 */

async function fixImageUrls() {
  console.log('Starting product kit image URL fix...\n');

  // Get all product kits
  const kits = await prisma.productKit.findMany();

  console.log(`Found ${kits.length} product kits with images\n`);

  let fixedCount = 0;
  let skippedCount = 0;

  for (const kit of kits) {
    const imageUrl = kit.image_url;

    // Check if this is already a proper S3 key (doesn't start with http/https)
    if (!imageUrl.startsWith('http://') && !imageUrl.startsWith('https://')) {
      console.log(`✓ Kit ID ${kit.id}: Already has proper S3 key`);
      skippedCount++;
      continue;
    }

    // Extract S3 key from URL
    // URL format: https://bucket.supabase.co/storage/v1/s3/bucket-name/key
    // We want to extract the key part after the bucket name
    let s3Key = null;

    try {
      // Try to extract from supabase URL format
      const match = imageUrl.match(/\/s3\/[^\/]+\/(.+?)(\?|$)/);
      if (match) {
        // Decode the key (it might be URL encoded)
        s3Key = decodeURIComponent(match[1]);
        
        // Remove any query parameters
        s3Key = s3Key.split('?')[0];
        
        // If the extracted key still contains a URL, extract recursively
        while (s3Key.includes('http://') || s3Key.includes('https://')) {
          console.log(`  Nested URL detected, extracting again...`);
          const nestedMatch = s3Key.match(/\/s3\/[^\/]+\/(.+?)(\?|$)/);
          if (nestedMatch) {
            s3Key = decodeURIComponent(nestedMatch[1]);
            s3Key = s3Key.split('?')[0];
          } else {
            // Try to extract just the filename part
            const fileMatch = s3Key.match(/product-kits\/\d+\/[^?]+/);
            if (fileMatch) {
              s3Key = fileMatch[0];
            }
            break;
          }
        }
        
        console.log(`Kit ID ${kit.id}:`);
        console.log(`  Old: ${imageUrl.substring(0, 100)}...`);
        console.log(`  New: ${s3Key}`);
        
        // Update the database
        await prisma.productKit.update({
          where: { id: kit.id },
          data: { image_url: s3Key },
        });
        
        fixedCount++;
      } else {
        console.log(`✗ Kit ID ${kit.id}: Could not extract S3 key from URL`);
        console.log(`  URL: ${imageUrl.substring(0, 100)}...`);
      }
    } catch (error) {
      console.error(`✗ Kit ID ${kit.id}: Error processing - ${error.message}`);
    }
  }

  console.log('\n=== Summary ===');
  console.log(`Total kits: ${kits.length}`);
  console.log(`Fixed: ${fixedCount}`);
  console.log(`Skipped (already correct): ${skippedCount}`);
  console.log(`Failed: ${kits.length - fixedCount - skippedCount}`);
}

fixImageUrls()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

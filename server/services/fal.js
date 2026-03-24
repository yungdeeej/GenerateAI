import { fal } from '@fal-ai/client';

fal.config({ credentials: process.env.FAL_KEY });

function getImageSizes(adFormat) {
  switch (adFormat) {
    case 'single_image':
      return [
        { key: 'square', width: 1024, height: 1024 },
        { key: 'landscape', width: 1200, height: 628 },
      ];
    case 'story_reel':
      return [{ key: 'vertical', width: 1080, height: 1920 }];
    case 'carousel':
      return [{ key: 'square', width: 1024, height: 1024 }];
    default:
      return [];
  }
}

async function generateSingleImage(prompt, width, height) {
  const result = await fal.subscribe('fal-ai/flux-pro', {
    input: {
      prompt,
      image_size: { width, height },
      num_images: 1,
    },
    timeout: 45000,
  });

  if (result.data?.images?.[0]?.url) {
    return result.data.images[0].url;
  }
  throw new Error('No image URL in FAL response');
}

export async function generateImages(variants, adFormat, onProgress) {
  if (adFormat === 'video_script') {
    return variants.map(v => ({ ...v, images: null }));
  }

  const sizes = getImageSizes(adFormat);
  let completed = 0;
  const totalImages = adFormat === 'carousel'
    ? variants.length * 3  // 3 cards per variant
    : variants.length * sizes.length;

  const results = await Promise.allSettled(
    variants.map(async (variant, vi) => {
      const images = {};

      if (adFormat === 'carousel' && variant.cards) {
        const cardImages = [];
        for (let ci = 0; ci < variant.cards.length; ci++) {
          try {
            const url = await generateSingleImage(
              variant.cards[ci].imagePrompt || variant.imagePrompt,
              1024, 1024
            );
            cardImages.push({ url, error: null });
          } catch (err) {
            cardImages.push({ url: null, error: err.message });
          }
          completed++;
          onProgress?.(completed, totalImages);
        }
        images.cards = cardImages;
      } else {
        for (const size of sizes) {
          try {
            const url = await generateSingleImage(variant.imagePrompt, size.width, size.height);
            images[size.key] = url;
          } catch (err) {
            images[size.key] = null;
            images.error = err.message;
          }
          completed++;
          onProgress?.(completed, totalImages);
        }
      }

      return { ...variant, images };
    })
  );

  return results.map((r, i) =>
    r.status === 'fulfilled'
      ? r.value
      : { ...variants[i], images: { error: r.reason?.message || 'Image generation failed' } }
  );
}

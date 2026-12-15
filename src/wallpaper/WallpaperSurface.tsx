import { useEffect, useState } from "react";
import { pick } from "../utils";
import { useWallpaper } from "./WallpaperContext";
import { getLocalImage } from "./local-image-store";

export const WallpaperSurface = () => {
  const wallpaper = useWallpaper();
  const [resolvedBackground, setResolvedBackground] = useState<string>(wallpaper.background || '');

  // Effect to resolve local image references
  useEffect(() => {
    const resolveLocalImage = async () => {
      if (wallpaper.background?.startsWith('local_image:')) {
        try {
          const imageId = wallpaper.background.replace('local_image:', '');
          const base64Image = await getLocalImage(imageId);
          setResolvedBackground(`url('${base64Image}')`);
        } catch (error) {
          console.error('Error loading local image:', error);
          setResolvedBackground(wallpaper.background || '');
        }
      } else {
        const background = wallpaper.background || '';
        // Plain data URLs / paths need to be wrapped into url(...)
        const isCssValue =
          background.startsWith('url(') ||
          background.includes('gradient(');
        setResolvedBackground(
          background && !isCssValue ? `url("${background}")` : background
        );
      }
    };

    resolveLocalImage();
  }, [wallpaper.background]);

  const wallpaperStyle = pick(wallpaper, [
    "backgroundImage",
    "blendMode", 
    "color",
  ]);

  // Use resolved background instead of original background
  wallpaperStyle.background = resolvedBackground;

  const textureDensity = wallpaper.textureDensity || 20;
  const textureSize = 0.5 + (textureDensity - 2)/40;

  return (
    <div>
      <div
        className="shade"
        style={{
          opacity: (wallpaper.shade || 0) / 100,
        }}
      ></div>
      <div
        style={{
          opacity: (wallpaper.tint || 0) / 100,
        }}
        className="tint"
      ></div>
      <div
        className="dots"
        style={{
          opacity: wallpaper.texture ? 1 : 0,
          backgroundSize: `${textureDensity}px ${textureDensity}px`,
          backgroundImage: `radial-gradient(hsla(0, 0%, 100%, 0.3), ${textureSize}px, transparent 0)`,
        }}
      ></div>
      <div
        className="wallpaper-container"
        style={{
          filter: wallpaper.grayScale ? `grayscale(1)` : ``,
        }}
      >
        <div className={`wallpaper ${wallpaper.wallpaperType === 'local_file' && wallpaper.fit ? `image-fit-${wallpaper.fit}` : 'image-fit-cover'}`} style={wallpaperStyle}></div>
      </div>
    </div>
  );
};
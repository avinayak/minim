import { createContext, useContext, useReducer } from "react";
import { omit } from "../utils";
import { WallpaperActionType, WallpaperContextType } from "./types";

const WallpaperContext = createContext<WallpaperContextType>({
  wallpaperType: "local_file",
});

const WallpaperDispatchContext = createContext<
  React.Dispatch<WallpaperActionType>
>(() => {});

export function WallpaperProvider({ children }: { children: React.ReactNode }) {
  let defaultWallpaper = {
    background: `linear-gradient(135deg, #e3f2fd 0%, #90caf9 25%, #42a5f5 50%, #1e88e5 75%, #0d47a1 100%)`,
    grayScale: false,
    texture: false,
    wallpaperType: "local_file",
    fit: "cover",
    color: "white",
    font: "Product",
    tint: 3,
    shade: 3,
    textureDensity: 20,
  } as WallpaperContextType;

  const stroredWallpaperString = localStorage.getItem("wallpaper");

  if (!stroredWallpaperString) {
    localStorage.setItem("wallpaper", JSON.stringify(defaultWallpaper));
  }

  const storedWallpaper = stroredWallpaperString
    ? (JSON.parse(stroredWallpaperString) as WallpaperContextType)
    : defaultWallpaper;

  const [wallpaper, dispatch] = useReducer<
    React.Reducer<WallpaperContextType, WallpaperActionType>
  >(wallpaperReducer, storedWallpaper);
  return (
    <WallpaperContext.Provider value={wallpaper}>
      <WallpaperDispatchContext.Provider value={dispatch}>
        {children}
      </WallpaperDispatchContext.Provider>
    </WallpaperContext.Provider>
  );
}

export const useWallpaper = () => {
  return useContext(WallpaperContext);
};

export const useWallpaperDispatch = () => {
  return useContext(WallpaperDispatchContext);
};

function wallpaperReducer(
  wallpaper: WallpaperContextType,
  action: WallpaperActionType
): WallpaperContextType {
  let updatedWallpaperState = wallpaper;
  switch (action.type) {
    case "UPDATE_WALLPAPER":
      updatedWallpaperState = action.payload;
      break;
    case "UPDATE_FONT":
      updatedWallpaperState = {
        ...wallpaper,
        font: action.payload,
      };
      break;
    default:
      updatedWallpaperState = wallpaper;
      break;
  }

  try {
    localStorage.setItem("wallpaper", JSON.stringify(updatedWallpaperState));
  } catch (e) {
    console.log(e);
  }

  return updatedWallpaperState;
}
import { useRef, useState, useCallback, forwardRef, type ImgHTMLAttributes, type CSSProperties } from "react";

interface PinchZoomImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  maxScale?: number;
  containerClassName?: string;
  containerStyle?: CSSProperties;
  /** Desktop hover magnification. Set to 1 to disable. */
  hoverScale?: number;
}

/**
 * Product image wrapper that pinch-zooms on touch devices.
 * - Single-finger drag scrolls the page normally.
 * - Two-finger pinch scales the image up to `maxScale`.
 * - Releasing the pinch resets the image when scale is near 1x.
 */
export const PinchZoomImage = forwardRef<HTMLImageElement, PinchZoomImageProps>(
  function PinchZoomImage(
    {
      maxScale = 3,
      hoverScale = 1.8,
      className = "",
      style,
      containerClassName = "",
      containerStyle,
      ...imgProps
    },
    ref
  ) {
    const [scale, setScale] = useState(1);
    const [isPinching, setIsPinching] = useState(false);
    const [hover, setHover] = useState(false);
    const [origin, setOrigin] = useState("center center");
    const gestureRef = useRef<{
      initialDistance: number;
      initialScale: number;
    } | null>(null);


    const getDistance = (
      t1: { clientX: number; clientY: number },
      t2: { clientX: number; clientY: number }
    ) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);



    const handleTouchStart = useCallback(
      (e: React.TouchEvent<HTMLDivElement>) => {
        if (e.touches.length === 2) {
          // Take over the gesture so the browser doesn't zoom the whole page.
          e.preventDefault();
          setIsPinching(true);
          gestureRef.current = {
            initialDistance: getDistance(e.touches[0], e.touches[1]),
            initialScale: scale,
          };
        }
      },
      [scale]
    );


    const handleTouchMove = useCallback(
      (e: React.TouchEvent<HTMLDivElement>) => {
        if (e.touches.length === 2 && gestureRef.current) {
          e.preventDefault();
          const distance = getDistance(e.touches[0], e.touches[1]);
          const ratio = distance / gestureRef.current.initialDistance;
          const nextScale = Math.min(
            Math.max(gestureRef.current.initialScale * ratio, 1),
            maxScale
          );
          setScale(nextScale);
        }
      },
      [maxScale]
    );

    const handleTouchEnd = useCallback(
      (e: React.TouchEvent<HTMLDivElement>) => {
        if (e.touches.length < 2) {
          setIsPinching(false);
          gestureRef.current = null;
          if (scale < 1.1) {
            setScale(1);
          }
        }
      },
      [scale]
    );


    const handleMouseMove = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (hoverScale <= 1) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setOrigin(`${x}% ${y}%`);
      },
      [hoverScale]
    );

    const handleMouseEnter = useCallback(() => {
      if (hoverScale > 1) setHover(true);
    }, [hoverScale]);

    const handleMouseLeave = useCallback(() => {
      setHover(false);
      setOrigin("center center");
    }, []);

    const effectiveScale = scale > 1 ? scale : hover ? hoverScale : 1;
    const dynamicStyle: CSSProperties = { ...style };
    if (effectiveScale !== 1 || style?.transform) {
      dynamicStyle.transform = `${style?.transform ?? "var(--afl-image-depth, )"} scale(${effectiveScale})`;
    }
    if (scale <= 1 && origin !== "center center") {
      dynamicStyle.transformOrigin = origin;
    }

    return (
      <div
        className={`overflow-hidden w-full h-full afl-pinch-pan ${hoverScale > 1 ? "cursor-zoom-in" : ""} ${containerClassName}`}
        style={containerStyle}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <img
          {...imgProps}
          ref={ref}
          className={`w-full h-full object-contain brightness-110 contrast-125 saturate-110 transition-transform duration-300 ease-out afl-zoom-image ${isPinching ? "afl-zoom-pinching" : ""} ${className}`}
          style={Object.keys(dynamicStyle).length ? dynamicStyle : undefined}
          draggable={false}
        />

      </div>
    );
  }
);

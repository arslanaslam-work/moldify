// Renders its children at a fixed "real" width (e.g. a 1200px desktop store)
// and scales them down to fit the available space — a live thumbnail.
// fill=true      : the frame's height comes from CSS and the content is cropped.
// maxHeight=500  : the frame is at most 500px tall and scrolls inside.
import { useLayoutEffect, useRef, useState } from 'react';

export default function ScaledFrame({ baseWidth = 1200, fill = false, maxHeight, className = '', children }) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const [size, setSize] = useState({ scale: 0, height: 0 });

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return undefined;

    const update = () => {
      const scale = outer.clientWidth / baseWidth;
      setSize({ scale, height: inner.offsetHeight * scale });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(outer);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [baseWidth]);

  const scrolls = maxHeight && size.height > maxHeight;
  const style = fill
    ? undefined
    : { height: maxHeight ? Math.min(size.height, maxHeight) : size.height, overflowY: scrolls ? 'auto' : 'hidden' };

  return (
    <div ref={outerRef} className={`scaled-frame ${scrolls ? 'scaled-frame--scroll' : ''} ${className}`} style={style}>
      {scrolls && <div style={{ height: size.height }} aria-hidden="true" />}
      <div
        ref={innerRef}
        className="scaled-frame__inner"
        style={{ width: baseWidth, transform: `scale(${size.scale})`, opacity: size.scale ? 1 : 0 }}
      >
        {children}
      </div>
    </div>
  );
}

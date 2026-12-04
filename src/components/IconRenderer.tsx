import React, { useEffect, useMemo, useState } from 'react';
import { IconRenderMode, IconSvgData, StrokeLinecap, StrokeLinejoin } from '../types/icon';
import { ensureIconSvg, getLoadedIconSvg } from '../services/iconEngine';
import {
  buildTransformAttr,
  parseSafeSvgBody,
  SafeSvgNode,
  sanitizeColor,
} from '../utils/svgSanitizer';

interface IconRendererProps {
  collectionId?: string;
  name?: string;
  svgData?: IconSvgData | null;
  renderMode?: IconRenderMode;
  size?: number;
  color?: string;
  strokeWidth?: number;
  strokeLinecap?: StrokeLinecap;
  strokeLinejoin?: StrokeLinejoin;
  opacity?: number;
  rotation?: number;
  flipH?: boolean;
  flipV?: boolean;
  padding?: number;
  className?: string;
  title?: string;
}

function renderSafeNode(
  node: SafeSvgNode,
  key: string | number,
  renderMode: IconRenderMode,
  strokeWidth?: number,
  strokeLinecap?: StrokeLinecap,
  strokeLinejoin?: StrokeLinejoin,
  color?: string
): React.ReactElement {
  const attrs: Record<string, string | number> = { ...node.attrs, key };

  if (renderMode === 'stroke') {
    if (attrs.strokeWidth !== undefined && strokeWidth !== undefined) {
      attrs.strokeWidth = strokeWidth;
    }
    if (attrs.strokeLinecap !== undefined && strokeLinecap !== undefined) {
      attrs.strokeLinecap = strokeLinecap;
    }
    if (attrs.strokeLinejoin !== undefined && strokeLinejoin !== undefined) {
      attrs.strokeLinejoin = strokeLinejoin;
    }
    if (attrs.stroke && attrs.stroke !== 'none' && color) {
      attrs.stroke = color;
    }
  }

  return React.createElement(
    node.tag,
    attrs,
    node.children.length > 0
      ? node.children.map((child, idx) =>
          renderSafeNode(child, idx, renderMode, strokeWidth, strokeLinecap, strokeLinejoin, color)
        )
      : undefined
  );
}

export const IconRenderer = React.memo(function IconRenderer({
  collectionId,
  name,
  svgData: providedSvg,
  renderMode = 'stroke',
  size = 24,
  color = 'currentColor',
  strokeWidth = 2,
  strokeLinecap = 'round',
  strokeLinejoin = 'round',
  opacity = 100,
  rotation = 0,
  flipH = false,
  flipV = false,
  padding = 0,
  className = '',
  title,
}: IconRendererProps) {
  const [lazySvg, setLazySvg] = useState<IconSvgData | null>(() => {
    if (providedSvg) return providedSvg;
    if (collectionId && name) return getLoadedIconSvg(collectionId, name);
    return null;
  });

  useEffect(() => {
    if (providedSvg) {
      setLazySvg(providedSvg);
      return;
    }
    if (!collectionId || !name) return;

    const cached = getLoadedIconSvg(collectionId, name);
    if (cached) {
      setLazySvg(cached);
      return;
    }

    let cancelled = false;
    ensureIconSvg(collectionId, name).then((data) => {
      if (!cancelled && data) setLazySvg(data);
    });
    return () => {
      cancelled = true;
    };
  }, [collectionId, name, providedSvg]);

  const activeSvg = providedSvg || lazySvg;
  const parsedNodes = useMemo(
    () => (activeSvg ? parseSafeSvgBody(activeSvg.body) : []),
    [activeSvg]
  );

  if (!activeSvg) {
    return (
      <span
        aria-hidden="true"
        style={{ width: size, height: size }}
        className={`inline-block rounded bg-slate-200/70 dark:bg-slate-800/70 animate-pulse ${className}`}
      />
    );
  }

  const safeColor = sanitizeColor(color, 'currentColor');
  const transformAttr = buildTransformAttr(activeSvg.width, activeSvg.height, {
    rotation,
    flipH,
    flipV,
    padding,
    size,
  });

  const rootProps: React.SVGProps<SVGSVGElement> = {
    xmlns: 'http://www.w3.org/2000/svg',
    width: size,
    height: size,
    viewBox: `0 0 ${activeSvg.width} ${activeSvg.height}`,
    className,
    style: opacity < 100 ? { opacity: opacity / 100 } : undefined,
    'aria-hidden': title ? undefined : true,
    role: title ? 'img' : undefined,
    'aria-label': title,
  };

  if (renderMode === 'stroke') {
    rootProps.fill = 'none';
    rootProps.stroke = safeColor;
    rootProps.strokeWidth = strokeWidth;
    rootProps.strokeLinecap = strokeLinecap;
    rootProps.strokeLinejoin = strokeLinejoin;
  } else if (renderMode === 'fill' || renderMode === 'duotone') {
    rootProps.fill = safeColor;
    rootProps.color = safeColor;
  }

  const renderedChildren = parsedNodes.map((node, idx) =>
    renderSafeNode(node, idx, renderMode, strokeWidth, strokeLinecap, strokeLinejoin, safeColor)
  );

  return (
    <svg {...rootProps}>
      {transformAttr ? <g transform={transformAttr}>{renderedChildren}</g> : renderedChildren}
    </svg>
  );
});

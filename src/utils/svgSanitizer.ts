import JSZip from 'jszip';
import {
  CollectionInfo,
  IconCustomization,
  IconRecord,
  IconRenderMode,
  IconSvgData,
} from '../types/icon';

export interface SafeSvgNode {
  tag: string;
  attrs: Record<string, string>;
  children: SafeSvgNode[];
}

const ALLOWED_TAGS = new Set([
  'g',
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
  'defs',
  'mask',
  'clippath',
  'lineargradient',
  'radialgradient',
  'stop',
  'use',
  'title',
]);

const TAG_CASE_MAP: Record<string, string> = {
  clippath: 'clipPath',
  lineargradient: 'linearGradient',
  radialgradient: 'radialGradient',
};

const ATTR_REACT_MAP: Record<string, string> = {
  'fill-rule': 'fillRule',
  'fill-opacity': 'fillOpacity',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'stroke-miterlimit': 'strokeMiterlimit',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-dashoffset': 'strokeDashoffset',
  'stroke-opacity': 'strokeOpacity',
  'clip-path': 'clipPath',
  'clip-rule': 'clipRule',
  'stop-color': 'stopColor',
  'stop-opacity': 'stopOpacity',
  'gradienttransform': 'gradientTransform',
  'gradientunits': 'gradientUnits',
  'xlink:href': 'href',
  'class': 'className',
};

const ALLOWED_ATTRS = new Set([
  'd',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'width',
  'height',
  'points',
  'fill',
  'fill-rule',
  'fill-opacity',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-opacity',
  'opacity',
  'transform',
  'id',
  'mask',
  'clip-path',
  'clip-rule',
  'offset',
  'stop-color',
  'stop-opacity',
  'gradienttransform',
  'gradientunits',
  'fx',
  'fy',
  'href',
  'xlink:href',
]);

const astCache = new Map<string, SafeSvgNode[]>();

function isSafeAttrValue(attrName: string, value: string): boolean {
  const lower = value.trim().toLowerCase();
  if (lower.includes('javascript:') || lower.includes('vbscript:') || lower.includes('data:text/html')) {
    return false;
  }
  if ((attrName === 'href' || attrName === 'xlink:href') && !lower.startsWith('#')) {
    return false;
  }
  if (lower.includes('expression(')) return false;
  return true;
}

function domElementToSafeNode(el: Element): SafeSvgNode | null {
  const rawTag = el.tagName.toLowerCase();
  if (!ALLOWED_TAGS.has(rawTag)) return null;

  const tag = TAG_CASE_MAP[rawTag] || rawTag;
  const attrs: Record<string, string> = {};

  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i];
    const lowerName = attr.name.toLowerCase();
    if (lowerName.startsWith('on')) continue;
    if (!ALLOWED_ATTRS.has(lowerName)) continue;
    if (!isSafeAttrValue(lowerName, attr.value)) continue;

    const reactKey = ATTR_REACT_MAP[lowerName] || lowerName;
    attrs[reactKey] = attr.value;
  }

  const children: SafeSvgNode[] = [];
  for (let i = 0; i < el.children.length; i++) {
    const child = domElementToSafeNode(el.children[i]);
    if (child) children.push(child);
  }

  return { tag, attrs, children };
}

export function parseSafeSvgBody(body: string): SafeSvgNode[] {
  if (!body) return [];
  const cached = astCache.get(body);
  if (cached) return cached;

  let nodes: SafeSvgNode[] = [];
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(
      `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${body}</svg>`,
      'image/svg+xml'
    );
    const parserError = doc.querySelector('parsererror');
    const root = doc.documentElement;
    if (!parserError && root) {
      for (let i = 0; i < root.children.length; i++) {
        const node = domElementToSafeNode(root.children[i]);
        if (node) nodes.push(node);
      }
    }
  } catch {
    nodes = [];
  }

  if (astCache.size > 4000) {
    const firstKey = astCache.keys().next().value;
    if (firstKey) astCache.delete(firstKey);
  }
  astCache.set(body, nodes);
  return nodes;
}

export function sanitizeRawSvgString(rawSvg: string): string {
  const nodes = parseSafeSvgBody(
    rawSvg
      .replace(/<svg[^>]*>/i, '')
      .replace(/<\/svg>/i, '')
      .trim()
  );
  return serializeSafeNodes(nodes);
}

function escapeXmlAttr(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const REACT_TO_XML_ATTR: Record<string, string> = {
  fillRule: 'fill-rule',
  fillOpacity: 'fill-opacity',
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
  strokeMiterlimit: 'stroke-miterlimit',
  strokeDasharray: 'stroke-dasharray',
  strokeDashoffset: 'stroke-dashoffset',
  strokeOpacity: 'stroke-opacity',
  clipPath: 'clip-path',
  clipRule: 'clip-rule',
  stopColor: 'stop-color',
  stopOpacity: 'stop-opacity',
  gradientTransform: 'gradientTransform',
  gradientUnits: 'gradientUnits',
  className: 'class',
};

function serializeSafeNodes(nodes: SafeSvgNode[], indent = '  '): string {
  return nodes
    .map((node) => {
      const attrs = Object.entries(node.attrs)
        .map(([k, v]) => `${REACT_TO_XML_ATTR[k] || k}="${escapeXmlAttr(v)}"`)
        .join(' ');
      const open = attrs ? `${indent}<${node.tag} ${attrs}` : `${indent}<${node.tag}`;
      if (node.children.length === 0) {
        return `${open} />`;
      }
      return `${open}>\n${serializeSafeNodes(node.children, indent + '  ')}\n${indent}</${node.tag}>`;
    })
    .join('\n');
}

export function sanitizeColor(color: string, fallback = 'currentColor'): string {
  const trimmed = color.trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) return trimmed;
  if (/^(currentColor|none|transparent)$/i.test(trimmed)) return trimmed;
  if (
    /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i.test(
      trimmed
    )
  ) {
    return trimmed;
  }
  return fallback;
}

export function getFormatCapabilities(renderMode: IconRenderMode) {
  return {
    supportsColor: renderMode !== 'colored',
    supportsStrokeWidth: renderMode === 'stroke',
    supportsStrokeCapJoin: renderMode === 'stroke',
    supportsTransforms: true,
    supportsBackground: true,
    supportsOpacity: true,
  };
}

function applyStrokeOverrides(
  nodes: SafeSvgNode[],
  config: Partial<IconCustomization>,
  renderMode: IconRenderMode
): SafeSvgNode[] {
  if (renderMode !== 'stroke') return nodes;

  return nodes.map((node) => {
    const nextAttrs = { ...node.attrs };
    if (nextAttrs.strokeWidth !== undefined && config.strokeWidth !== undefined) {
      nextAttrs.strokeWidth = String(config.strokeWidth);
    }
    if (nextAttrs.strokeLinecap !== undefined && config.strokeLinecap !== undefined) {
      nextAttrs.strokeLinecap = config.strokeLinecap;
    }
    if (nextAttrs.strokeLinejoin !== undefined && config.strokeLinejoin !== undefined) {
      nextAttrs.strokeLinejoin = config.strokeLinejoin;
    }
    if (nextAttrs.stroke && nextAttrs.stroke !== 'none' && config.color) {
      nextAttrs.stroke = sanitizeColor(config.color, 'currentColor');
    }
    return {
      ...node,
      attrs: nextAttrs,
      children: applyStrokeOverrides(node.children, config, renderMode),
    };
  });
}

export function buildTransformAttr(
  width: number,
  height: number,
  config: Partial<IconCustomization>
): string | null {
  const rot = Number(config.rotation ?? 0);
  const flipH = Boolean(config.flipH);
  const flipV = Boolean(config.flipV);
  const padding = Math.min(32, Math.max(0, Number(config.padding ?? 0)));
  const size = Math.min(512, Math.max(12, Number(config.size ?? 24)));

  if (rot === 0 && !flipH && !flipV && padding === 0) return null;

  const cx = width / 2;
  const cy = height / 2;
  const parts: string[] = [];

  if (padding > 0 && size > padding * 2) {
    const scaleFactor = (size - padding * 2) / size;
    parts.push(`translate(${cx} ${cy}) scale(${scaleFactor.toFixed(4)}) translate(${-cx} ${-cy})`);
  }
  if (rot !== 0) {
    parts.push(`rotate(${rot} ${cx} ${cy})`);
  }
  if (flipH || flipV) {
    parts.push(
      `translate(${flipH ? width : 0} ${flipV ? height : 0}) scale(${flipH ? -1 : 1} ${flipV ? -1 : 1})`
    );
  }
  return parts.join(' ');
}

export function buildCustomizedSvgMarkup(
  svgData: IconSvgData,
  renderMode: IconRenderMode,
  config: Partial<IconCustomization> = {}
): string {
  const size = Math.min(512, Math.max(12, Math.round(config.size ?? 24)));
  const color = sanitizeColor(config.color ?? 'currentColor', 'currentColor');
  const strokeWidth = Math.min(4, Math.max(0.5, Number(config.strokeWidth ?? 2)));
  const strokeLinecap = config.strokeLinecap ?? 'round';
  const strokeLinejoin = config.strokeLinejoin ?? 'round';
  const opacity = Math.min(100, Math.max(5, Number(config.opacity ?? 100))) / 100;
  const includeBg = config.transparentBg === false && Boolean(config.bgColor);
  const bgColor = includeBg ? sanitizeColor(config.bgColor!, '#FFFFFF') : null;

  let nodes = parseSafeSvgBody(svgData.body);
  nodes = applyStrokeOverrides(nodes, config, renderMode);

  let innerXml = serializeSafeNodes(nodes, includeBg || buildTransformAttr(svgData.width, svgData.height, config) ? '    ' : '  ');
  const transformAttr = buildTransformAttr(svgData.width, svgData.height, config);

  if (transformAttr) {
    innerXml = `  <g transform="${escapeXmlAttr(transformAttr)}">\n${innerXml}\n  </g>`;
  }

  const bgRect = bgColor
    ? `  <rect x="0" y="0" width="${svgData.width}" height="${svgData.height}" rx="${Math.round(svgData.width * 0.14)}" fill="${escapeXmlAttr(bgColor)}" />\n`
    : '';

  const rootAttrs: string[] = [
    `xmlns="http://www.w3.org/2000/svg"`,
    `width="${size}"`,
    `height="${size}"`,
    `viewBox="0 0 ${svgData.width} ${svgData.height}"`,
  ];

  if (renderMode === 'stroke') {
    rootAttrs.push(
      `fill="none"`,
      `stroke="${escapeXmlAttr(color)}"`,
      `stroke-width="${strokeWidth}"`,
      `stroke-linecap="${escapeXmlAttr(strokeLinecap)}"`,
      `stroke-linejoin="${escapeXmlAttr(strokeLinejoin)}"`
    );
  } else if (renderMode === 'fill' || renderMode === 'duotone') {
    rootAttrs.push(`fill="${escapeXmlAttr(color)}"`, `color="${escapeXmlAttr(color)}"`);
  }

  if (opacity < 1) {
    rootAttrs.push(`opacity="${opacity.toFixed(2)}"`);
  }

  return `<svg ${rootAttrs.join(' ')}>\n${bgRect}${innerXml}\n</svg>`;
}

export function toPascalCase(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
    .replace(/^(\d)/, 'Icon$1');
}

export function buildReactComponentCode(
  icon: IconRecord,
  svgData: IconSvgData,
  config: Partial<IconCustomization> = {}
): string {
  const componentName = `${toPascalCase(icon.name)}Icon`;
  const svg = buildCustomizedSvgMarkup(svgData, icon.renderMode, config);
  const jsxBody = svg
    .replace(/^<svg([^>]*)>/, '<svg$1 aria-hidden="true" {...props}>')
    .replace(/\bfill-rule=/g, 'fillRule=')
    .replace(/\bfill-opacity=/g, 'fillOpacity=')
    .replace(/\bstroke-width=/g, 'strokeWidth=')
    .replace(/\bstroke-linecap=/g, 'strokeLinecap=')
    .replace(/\bstroke-linejoin=/g, 'strokeLinejoin=')
    .replace(/\bstroke-miterlimit=/g, 'strokeMiterlimit=')
    .replace(/\bclip-path=/g, 'clipPath=')
    .replace(/\bclip-rule=/g, 'clipRule=')
    .replace(/\bstop-color=/g, 'stopColor=')
    .replace(/\bstop-opacity=/g, 'stopOpacity=');

  return `import type { SVGProps } from 'react';

export function ${componentName}(props: SVGProps<SVGSVGElement>) {
  return (
${jsxBody
  .split('\n')
  .map((line) => `    ${line}`)
  .join('\n')}
  );
}`;
}

export function buildHtmlUsageCode(
  icon: IconRecord,
  svgData: IconSvgData,
  config: Partial<IconCustomization> = {}
): string {
  const svg = buildCustomizedSvgMarkup(svgData, icon.renderMode, config);
  return `<!-- ${icon.name} (${icon.collectionId}) -->
<button type="button" class="iconora-btn" aria-label="${escapeXmlAttr(icon.name)}">
${svg
  .split('\n')
  .map((line) => `  ${line}`)
  .join('\n')}
</button>`;
}

export function buildCssMaskCode(
  icon: IconRecord,
  svgData: IconSvgData,
  config: Partial<IconCustomization> = {}
): string {
  const cleanSvg = buildCustomizedSvgMarkup(svgData, icon.renderMode, {
    ...config,
    transparentBg: true,
  }).replace(/\n\s*/g, ' ');
  const encoded = encodeURIComponent(cleanSvg);
  const size = Math.min(512, Math.max(12, Math.round(config.size ?? 24)));
  const slug = icon.name.replace(/[^a-z0-9-]+/gi, '-');

  if (icon.renderMode === 'colored') {
    return `.icon-${slug} {
  display: inline-block;
  width: ${size}px;
  height: ${size}px;
  background-image: url("data:image/svg+xml,${encoded}");
  background-repeat: no-repeat;
  background-size: contain;
  background-position: center;
}`;
  }

  const color = sanitizeColor(config.color ?? 'currentColor', 'currentColor');
  return `.icon-${slug} {
  display: inline-block;
  width: ${size}px;
  height: ${size}px;
  background-color: ${color};
  -webkit-mask-image: url("data:image/svg+xml,${encoded}");
  mask-image: url("data:image/svg+xml,${encoded}");
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-size: contain;
  mask-size: contain;
}`;
}

export function downloadSvgFile(
  icon: IconRecord,
  svgData: IconSvgData,
  config: Partial<IconCustomization> = {}
): void {
  const svg = buildCustomizedSvgMarkup(svgData, icon.renderMode, config);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${icon.collectionId}-${icon.name.replace(/\//g, '-')}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function downloadPngFile(
  icon: IconRecord,
  svgData: IconSvgData,
  config: Partial<IconCustomization> = {},
  scale: 1 | 2 | 3 | 4 = 2
): Promise<void> {
  const baseSize = Math.min(512, Math.max(12, Math.round(config.size ?? 48)));
  const targetPx = baseSize * scale;
  const svgMarkup = buildCustomizedSvgMarkup(svgData, icon.renderMode, {
    ...config,
    size: targetPx,
  });

  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    await new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetPx;
        canvas.height = targetPx;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetPx, targetPx);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) {
            reject(new Error('PNG generation failed'));
            return;
          }
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement('a');
          a.href = pngUrl;
          a.download = `${icon.collectionId}-${icon.name.replace(/\//g, '-')}-${scale}x.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(pngUrl);
          resolve();
        }, 'image/png');
      };
      img.onerror = () => reject(new Error('Failed to rasterize SVG'));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadIconsZip(
  items: Array<{ icon: IconRecord; svgData: IconSvgData }>,
  collectionsById: Record<string, CollectionInfo>,
  config: Partial<IconCustomization> = {},
  filename = 'iconora-export.zip'
): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder('icons');
  if (!folder) return;

  const usedCollections = new Set<string>();
  for (const { icon, svgData } of items) {
    usedCollections.add(icon.collectionId);
    const svg = buildCustomizedSvgMarkup(svgData, icon.renderMode, config);
    const safeName = `${icon.collectionId}-${icon.name.replace(/\//g, '-')}.svg`;
    folder.file(safeName, svg);
  }

  const licenseLines = [
    'ICONORA SVG EXPORT BUNDLE',
    '=========================',
    '',
    'This archive contains open-source SVG icons exported via Iconora.',
    'Please respect the original license and attribution terms of each source collection:',
    '',
  ];

  for (const colId of usedCollections) {
    const col = collectionsById[colId];
    if (col) {
      licenseLines.push(
        `- ${col.name} (${col.id}): ${col.licenseTitle} [${col.licenseSpdx}] — By ${col.author} (${col.licenseUrl || col.sourceUrl})`
      );
    }
  }

  zip.file('LICENSE.txt', licenseLines.join('\n'));

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

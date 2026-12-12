import DOMPurify from 'dompurify';

// Keep model artwork isolated in an image, never insert its markup into the page.
export function lessonVisual(source: string) {
  if(source.length>150000 || !/<\/svg>\s*$/i.test(source)) return null;
  const safe = DOMPurify.sanitize(source, {
    ALLOWED_TAGS: ['svg','g','title','desc','rect','circle','ellipse','polygon','polyline','path','line','text','tspan','defs','linearGradient','radialGradient','stop'],
    FORBID_ATTR: ['href','xlink:href','style'],
    ALLOW_DATA_ATTR: false,
  });
  const root = new DOMParser().parseFromString(safe,'image/svg+xml').documentElement;
  if(root.localName !== 'svg') return null;
  root.setAttribute('xmlns','http://www.w3.org/2000/svg');
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(root.outerHTML);
}

/** Shows an art asset: inline SVG markup, or an image URL. */
export function Art({ src, className = '', alt = '' }: { src: string | undefined; className?: string; alt?: string }) {
  if (!src) return null;
  if (src.trimStart().startsWith('<')) return <span className={`art ${className}`} role="img" aria-label={alt} dangerouslySetInnerHTML={{ __html: src }} />;
  return (
    <span className={`art ${className}`}>
      <img src={src} alt={alt} draggable={false} />
    </span>
  );
}

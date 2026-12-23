/**
 * The closing note of a chapter published before it is finished (detected in
 * lib/chapters.ts). The bold words are all Faraday shows. Immersive tears both
 * lines and adds three giant dots that distort the same way (globals.css,
 * UNFINISHED NOTE); under reduced motion the dots stay, still.
 */
export function UnfinishedNote({ lines }: { lines: readonly string[] }) {
  return (
    <div className="unfinished">
      <p>
        {lines.map((line) => (
          <strong key={line} className="uf-fx" data-uf={line}>
            {line}
          </strong>
        ))}
      </p>
      <div className="uf-dots" aria-hidden="true">
        <i className="uf-fx" />
        <i className="uf-fx" />
        <i className="uf-fx" />
      </div>
    </div>
  );
}

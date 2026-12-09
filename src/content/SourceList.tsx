import { sourceById } from './sources';

/** A list of sources, each linked; duplicates are shown once. */
export function SourceList({ ids }: { ids: string[] }) {
  return (
    <ul>
      {[...new Set(ids)].map((id) => {
        const s = sourceById(id);
        if (!s) return <li key={id}>{id}</li>;
        return (
          <li key={id}>
            {s.url ? (
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.title}
              </a>
            ) : (
              s.title
            )}
          </li>
        );
      })}
    </ul>
  );
}

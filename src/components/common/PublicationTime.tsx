"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { publicationDateTime, publicationTime } from "@/lib/publication-time";

const RenderTime = createContext<number | null>(null);

export function PublicationTimeProvider({
  now,
  children,
}: {
  now: number;
  children: ReactNode;
}) {
  return <RenderTime.Provider value={now}>{children}</RenderTime.Provider>;
}

export default function PublicationTime({
  value,
  className,
}: {
  value: Date | string;
  className?: string;
}) {
  const published = new Date(value).getTime();
  const renderedAt = useContext(RenderTime);
  const subscribe = useCallback(
    (notify: () => void) => {
      let timer: ReturnType<typeof setTimeout>;
      function schedule() {
        const now = Date.now();
        const { nextChange } = publicationTime(published, now);
        if (nextChange !== null) {
          timer = setTimeout(() => {
            notify();
            schedule();
          }, nextChange - now);
        }
      }
      schedule();
      return () => clearTimeout(timer);
    },
    [published],
  );

  const label = useSyncExternalStore(
    subscribe,
    () => publicationTime(published, Date.now()).label,
    () => publicationTime(published, renderedAt ?? published).label,
  );
  return (
    <time
      dateTime={new Date(published).toISOString()}
      title={publicationDateTime.format(published)}
      className={className}
    >
      {label}
    </time>
  );
}

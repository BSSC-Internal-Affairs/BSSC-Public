"use client";

import { useCallback, useEffect, useState } from "react";
import { getLibrary, LibraryScope } from "@/service/library.service";
import { requestError } from "@/service/request.service";

// Guidelines and templates of every scope the member may read.
export function useLibrary() {
  const [scopes, setScopes] = useState<LibraryScope[] | null>(null);
  const [error, setError] = useState("");

  const reload = useCallback(
    () => getLibrary()
      .then((list) => { setScopes(list); setError(""); })
      .catch((e) => setError(requestError(e, "Could not load guidelines and templates."))),
    [],
  );
  useEffect(() => { void reload(); }, [reload]);

  const find = (id: string) => scopes?.find((s) => s.id === id);
  return { scopes, find, loading: !scopes && !error, error, reload };
}

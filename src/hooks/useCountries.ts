import { useEffect, useState } from "react";
import { getAllCountries, getCountryByCode } from "../lib/countryService";
import type { CountryDetails } from "../types/country";

export function useAllCountries() {
  const [data, setData] = useState<CountryDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let alive = true;
    getAllCountries()
      .then((list) => {
        if (!alive) return;
        setData(list);
        setLoading(false);
      })
      .catch((e: Error) => {
        if (!alive) return;
        setError(e);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return { data, loading, error };
}

type FetchState = {
  code: string | null;
  data: CountryDetails | null;
  loading: boolean;
  error: Error | null;
};

const initialFetch: FetchState = {
  code: null,
  data: null,
  loading: false,
  error: null,
};

export function useCountry(code: string | null) {
  const [state, setState] = useState<FetchState>(initialFetch);

  useEffect(() => {
    let alive = true;
    if (!code) {
      // When code clears, schedule a reset via a microtask so we don't call
      // setState synchronously inside the effect body (matches React's
      // "external state synchronization" model).
      queueMicrotask(() => {
        if (alive) setState(initialFetch);
      });
      return () => {
        alive = false;
      };
    }

    queueMicrotask(() => {
      if (alive)
        setState((prev) => ({
          code,
          data: prev.code === code ? prev.data : null,
          loading: true,
          error: null,
        }));
    });

    getCountryByCode(code)
      .then((c) => {
        if (!alive) return;
        setState({ code, data: c, loading: false, error: null });
      })
      .catch((e: Error) => {
        if (!alive) return;
        setState({ code, data: null, loading: false, error: e });
      });

    return () => {
      alive = false;
    };
  }, [code]);

  return { data: state.data, loading: state.loading, error: state.error };
}

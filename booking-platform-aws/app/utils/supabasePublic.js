const noopChain = () => {
  const result = { data: [], error: null, count: 0 };
  const proxy = new Proxy(() => proxy, {
    get: (_, prop) => {
      if (prop === 'then') return (resolve) => resolve(result);
      if (prop === 'single' || prop === 'maybeSingle') {
        return () => Promise.resolve({ data: null, error: null });
      }
      return () => proxy;
    },
  });
  return proxy;
};

export const supabasePublic = {
  from: () => noopChain(),
  rpc: () => Promise.resolve({ data: null, error: null }),
};

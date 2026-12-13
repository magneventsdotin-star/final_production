const dynamoChain = (table: string) => {
  const state: any = {
    table,
    action: 'select',
    filters: [] as Array<{ op: string; col: string; val: any }>,
    order: null as { col: string; ascending: boolean } | null,
    limit: 500,
    payload: null,
    key: null,
    isSingle: false,
  };

  const execute = async () => {
    if (typeof window === 'undefined') {
      return { data: state.isSingle ? null : [], error: null, count: 0 };
    }
    try {
      const res = await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table: state.table,
          action: state.action,
          filters: state.filters,
          order: state.order,
          limit: state.limit,
          payload: state.payload,
          key: state.key,
        }),
      });
      const json = await res.json();
      if (state.isSingle) {
        const first = Array.isArray(json.data) && json.data.length > 0 ? json.data[0] : null;
        return { data: first, error: json.error || null, count: first ? 1 : 0 };
      }
      return { data: json.data || [], error: json.error || null, count: json.count ?? (json.data?.length || 0) };
    } catch (err: any) {
      return { data: state.isSingle ? null : [], error: { message: err?.message || 'Network error' }, count: 0 };
    }
  };

  const proxy: any = new Proxy(() => proxy, {
    get: (_, prop) => {
      if (prop === 'then') {
        return (resolve: any, reject: any) => execute().then(resolve, reject);
      }
      if (prop === 'select') return () => proxy;
      if (prop === 'insert') {
        return (payload: any) => {
          state.action = 'insert';
          state.payload = payload;
          return proxy;
        };
      }
      if (prop === 'update') {
        return (payload: any) => {
          state.action = 'update';
          state.payload = payload;
          return proxy;
        };
      }
      if (prop === 'delete') {
        return () => {
          state.action = 'delete';
          return proxy;
        };
      }
      if (prop === 'eq') {
        return (col: string, val: any) => {
          state.filters.push({ op: 'eq', col, val });
          if (col === 'id') state.key = { id: val };
          return proxy;
        };
      }
      if (prop === 'neq') {
        return (col: string, val: any) => {
          state.filters.push({ op: 'neq', col, val });
          return proxy;
        };
      }
      if (prop === 'order') {
        return (col: string, opts?: { ascending?: boolean }) => {
          state.order = { col, ascending: opts?.ascending ?? true };
          return proxy;
        };
      }
      if (prop === 'limit') {
        return (n: number) => {
          state.limit = n;
          return proxy;
        };
      }
      if (prop === 'range') {
        return (_from: number, to: number) => {
          state.limit = Math.max(1, to + 1);
          return proxy;
        };
      }
      if (prop === 'single' || prop === 'maybeSingle') {
        return () => {
          state.isSingle = true;
          return execute();
        };
      }
      return () => proxy;
    },
  });
  return proxy;
};

export const supabaseAdmin = {
  from: (table: string) => dynamoChain(table),
  rpc: () => Promise.resolve({ data: null, error: null }),
  auth: {
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    signOut: () => Promise.resolve({ error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    admin: {
      listUsers: () => Promise.resolve({ data: { users: [] }, error: null }),
      deleteUser: () => Promise.resolve({ data: null, error: null }),
      createUser: () => Promise.resolve({ data: { user: null }, error: null }),
      updateUserById: () => Promise.resolve({ data: { user: null }, error: null }),
    },
  },
};

export const supabase = supabaseAdmin;

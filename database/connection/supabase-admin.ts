const noopChain = () => {
  const result = { data: [], error: null, count: 0 };
  const proxy: any = new Proxy(() => proxy, {
    get: (_, prop) => {
      if (prop === 'then') return (resolve: any) => resolve(result);
      if (prop === 'single' || prop === 'maybeSingle') {
        return () => Promise.resolve({ data: null, error: null });
      }
      return () => proxy;
    },
  });
  return proxy;
};

export const supabaseAdmin = {
  from: () => noopChain(),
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

/**
 * Headers for Supabase's APIs with the server's key.
 * A legacy service_role key is a JWT, so it goes in both `apikey` and `Authorization`.
 * A new secret key (`sb_secret_…`) is not a JWT: Supabase takes it only in `apikey` and turns it into a token
 * itself, so `Authorization` is left out.
 */
export const supabaseKeyHeaders = (key) => (String(key).startsWith('sb_') ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` });

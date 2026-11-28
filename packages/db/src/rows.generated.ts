// Generated from the migration catalog with pnpm db:types.
export type PublicRows = {
  memberships: {
    id: string;
    workspace_id: string;
    user_id: string;
    role: "owner" | "admin" | "member" | "viewer";
    created_at: string;
    updated_at: string;
  };
  profiles: {
    id: string;
    display_name: string | null;
    locale: string;
    created_at: string;
    updated_at: string;
  };
  sites: {
    id: string;
    workspace_id: string;
    normalized_origin: string;
    name: string;
    authorization_by: string;
    authorization_at: string;
    verification_status: string;
    verified_at: string | null;
    archived_at: string | null;
    created_at: string;
    updated_at: string;
  };
  workspaces: {
    id: string;
    slug: string;
    name: string;
    status: string;
    timezone: string;
    created_at: string;
    updated_at: string;
  };
};

// Public API contract for migration 202611280001. Runtime access is constrained by SQL grants.
import type { PublicRows } from "./rows.generated";
type RowTable<T> = { Row: T; Insert: never; Update: never; Relationships: [] };
export type PlatformRole =
  "super_admin" | "support" | "operations" | "content_editor";
export type DirectoryItem = { id: string; [key: string]: string | null };
export type Database = {
  public: {
    Tables: { [K in keyof PublicRows]: RowTable<PublicRows[K]> };
    Views: Record<never, never>;
    Functions: {
      create_workspace: {
        Args: { workspace_name: string; workspace_slug: string };
        Returns: string;
      };
      register_site: {
        Args: {
          wid: string;
          origin: string;
          site_name: string;
          confirmed: boolean;
        };
        Returns: string;
      };
      platform_access: {
        Args: Record<never, never>;
        Returns: PlatformRole | null;
      };
      platform_overview: {
        Args: Record<never, never>;
        Returns: {
          asOf: string;
          registeredUsers?: number;
          workspaces?: number;
          websites?: number;
        };
      };
      platform_directory: {
        Args: { section: string; after_id?: string };
        Returns: DirectoryItem[];
      };
    };
    Enums: { workspace_role: PublicRows["memberships"]["role"] };
    CompositeTypes: Record<never, never>;
  };
};

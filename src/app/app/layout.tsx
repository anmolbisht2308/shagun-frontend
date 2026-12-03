import { RequireAuth } from "@/components/Auth";

// Signed-in pages check the session in the browser (token in localStorage), so the server renders only
// a skeleton here and there is nothing for instant-navigation validation to check.
export const instant = false;

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return <RequireAuth>{children}</RequireAuth>;
}

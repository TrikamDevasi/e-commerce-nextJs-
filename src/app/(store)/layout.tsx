import { getCurrentUser } from "@/lib/auth";
import { getActiveCategoriesWithCounts } from "@/lib/services/catalog";
import { CartDrawer } from "@/components/store/CartDrawer";
import { Footer } from "@/components/store/Footer";
import { Navbar } from "@/components/store/Navbar";
import { StoreProviders } from "@/components/store/StoreProviders";

export const dynamic = "force-dynamic";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, categories] = await Promise.all([
    getCurrentUser(),
    getActiveCategoriesWithCounts().catch(() => []),
  ]);

  return (
    <StoreProviders
      isAuthenticated={Boolean(user)}
      initialWishlistIds={user?.wishlist ?? []}
    >
      <div className="flex min-h-screen flex-col bg-[#212121] text-[#FDFDFD]">
        <Navbar
          categories={categories}
          user={
            user
              ? {
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  role: user.role,
                }
              : null
          }
        />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
      </div>
    </StoreProviders>
  );
}

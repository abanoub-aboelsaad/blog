"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CircleUserRound, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/components/auth-provider";
import { appAssets } from "@/lib/assets";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Search" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const visibleLinks = isAuthenticated
    ? [
        ...publicLinks,
        { href: "/create", label: "Create" },
        { href: "/bookmarks", label: "Bookmarks" },
        { href: "/dashboard", label: "Dashboard" },
      ]
    : publicLinks;

  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4">
        <Link className="text-lg font-semibold" href="/">
          BlogHub
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {visibleLinks.map((link) => (
            <Button
              key={link.href}
              variant={pathname === link.href ? "default" : "ghost"}
              onClick={() => router.push(link.href)}
            >
              {link.label}
            </Button>
          ))}
        </nav>

        {!isAuthenticated ? (
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => router.push("/login")}>
              Login
            </Button>
            <Button onClick={() => router.push("/register")}>Register</Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              onClick={() => router.push(`/profile/${user?._id}`)}
            >
              <Avatar className="size-7">
                <AvatarImage
                  src={user?.profilePic || appAssets.defaultProfile}
                />
                <AvatarFallback>
                  {user?.username?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                await logout();
                router.push("/login");
              }}
            >
              <LogOut />
              Logout
            </Button>
          </div>
        )}
      </div>
      <div className="mx-auto flex w-full max-w-6xl items-center gap-2 overflow-x-auto border-t px-4 py-2 md:hidden">
        {visibleLinks.map((link) => (
          <Button
            key={link.href}
            size="sm"
            variant={pathname === link.href ? "default" : "outline"}
            onClick={() => router.push(link.href)}
          >
            {link.label}
          </Button>
        ))}
        {!isAuthenticated && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => router.push("/login")}
          >
            <CircleUserRound className="mr-1 size-3" />
            Login
          </Button>
        )}
      </div>
    </header>
  );
}

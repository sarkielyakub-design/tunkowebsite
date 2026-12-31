"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";

import { me } from "@/src/api/auth";
import { useAuthStore } from "@/src/store/customer/authStore";

export default function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    const publicRoutes = [
      "/",
      "/login",
      "/register",
      "/forgot-password",
      "/verify-otp",
    ];

    if (publicRoutes.includes(pathname)) return;

    const token = Cookies.get("token");

    if (!token) return;

    if (user) return;

    const loadUser = async () => {
      try {
        const response = await me();

        if (response.success) {
          setUser(response.user);
          if (response.phone_verification?.required && !response.phone_verification.sms_verified) router.replace("/verify-otp");
        }
      } catch {
        Cookies.remove("token");
      }
    };

    loadUser();
  }, [pathname, user, setUser, router]);

  return <>{children}</>;
}
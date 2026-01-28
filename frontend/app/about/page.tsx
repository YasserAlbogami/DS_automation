"use client";

import { AboutPage } from "@/components/about-page";
import { AuthNavbar } from "@/components/auth-navbar";

export default function AboutRoute() {
  return (
    <>
      <AuthNavbar />
      <div className="pt-16">
        <AboutPage />
      </div>
    </>
  );
}

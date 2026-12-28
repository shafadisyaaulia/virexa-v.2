"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function JurnalRefleksiRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/student/post-test");
  }, [router]);

  return null;
}

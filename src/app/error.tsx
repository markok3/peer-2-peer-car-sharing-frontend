"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCw, TriangleAlert } from "lucide-react";
import { StatusPage } from "@/components/layout/StatusPage";
import { Button } from "@/components/ui/button";

/** A page that crashed while rendering: the brand's error screen with "Try again" instead of a blank page. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      icon={<TriangleAlert />}
      eyebrow="Something went wrong"
      title="This page couldn't be shown"
      description="Something broke on our side while loading it. Try again, or go back to the home page."
    >
      <Button onClick={retry}>
        <RotateCw /> Try again
      </Button>
      <Button asChild variant="outline">
        <Link href="/">Back to home</Link>
      </Button>
    </StatusPage>
  );
}

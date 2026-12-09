import Link from "next/link";
import { MapPinOff } from "lucide-react";
import { StatusPage } from "@/components/layout/StatusPage";
import { Button } from "@/components/ui/button";

/** 404 for every unknown URL and every notFound(): the brand's colours and theme instead of Next.js' plain page. */
export default function NotFound() {
  return (
    <StatusPage
      icon={<MapPinOff />}
      eyebrow="Error 404"
      title="This page took a wrong turn"
      description="The page you are looking for does not exist or has moved. Check the address, or head back and keep exploring."
    >
      <Button asChild>
        <Link href="/">Back to home</Link>
      </Button>
      <Button asChild variant="outline">
        <Link href="/search">Find a car</Link>
      </Button>
    </StatusPage>
  );
}

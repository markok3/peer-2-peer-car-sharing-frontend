"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { browseDirectory, type BrowseLink } from "../data/browseDirectory";

const VISIBLE_LINKS = 8;

/** Tabbed link directory near the bottom of the home page: vehicle types, makes, cities, airports. */
export function BrowseDirectory() {
  return (
    <section aria-labelledby="browse-heading" className="flex flex-col gap-6">
      <h2 id="browse-heading" className="text-h3">
        Browse
      </h2>
      <Tabs defaultValue={browseDirectory[0].id}>
        <TabsList className="max-w-full justify-start overflow-x-auto">
          {browseDirectory.map((group) => (
            <TabsTrigger key={group.id} value={group.id} className="flex-none px-4">
              {group.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {browseDirectory.map((group) => (
          <TabsContent key={group.id} value={group.id} className="pt-4">
            <Collapsible>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
                {group.links.slice(0, VISIBLE_LINKS).map((link) => (
                  <DirectoryLink key={link.label} link={link} />
                ))}
              </ul>
              <CollapsibleContent>
                <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
                  {group.links.slice(VISIBLE_LINKS).map((link) => (
                    <DirectoryLink key={link.label} link={link} />
                  ))}
                </ul>
              </CollapsibleContent>
              {group.links.length > VISIBLE_LINKS && (
                <CollapsibleTrigger asChild>
                  <Button variant="link" className="group mt-2 px-0">
                    <span className="group-data-[state=open]:hidden">Show more</span>
                    <span className="hidden group-data-[state=open]:inline">Show less</span>
                    <ChevronDown className="transition-transform group-data-[state=open]:rotate-180" />
                  </Button>
                </CollapsibleTrigger>
              )}
            </Collapsible>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

function DirectoryLink({ link }: { link: BrowseLink }) {
  return (
    <li>
      <Link href={link.href} className="text-body-sm text-muted-foreground hover:text-foreground hover:underline">
        {link.label}
      </Link>
    </li>
  );
}

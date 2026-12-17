"use client";
import { PageHead } from "@/components/admin/AdminShell";
import CollectionEditor from "@/components/admin/CollectionEditor";

export default function ProjectsAdmin() {
  return (
    <>
      <PageHead title="Work / Projects" subtitle="Projects shown in the “Selected work” section of your home page." />
      <CollectionEditor type="projects" />
    </>
  );
}

import RepositoryBrowser from "@/components/RepositoryBrowser";
import { getRepositoryTree } from "@/lib/github";

export default async function HomePage() {
  return <RepositoryBrowser entries={await getRepositoryTree()} />;
}

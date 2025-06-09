import { createClient } from "@/prismicio";

export async function getContactUrl(): Promise<string | null> {
  const client = createClient();
  const uids = ["contact", "contact-us"];

  for (const uid of uids) {
    try {
      const doc = await client.getByUID("page", uid); // use actual custom type
      if (doc && doc.uid) {
        return `/${doc.uid}`;
      }
    } catch (err: any) {
      // Ignore UID not found (404)
      if (err.status === 404 || err.code === "not_found") {
        continue;
      }
    }
  }

  // No matching contact page found
  return null;
}

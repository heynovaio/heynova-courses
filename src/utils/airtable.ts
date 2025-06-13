"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

function getAirtableBasePath(): string {
  const subpath = process.env.NEXT_PUBLIC_SUBPATH_NAME;

  // In local development, always include the subpath (e.g., "/ufli-course/api/airtable")
  if (process.env.NODE_ENV === "development") {
    return `/${subpath}/api/airtable`;
  }

  // In branch deploys (e.g., "ufli-course--white-label-project.netlify.app"),
  // NEXT_PUBLIC_SUBPATH_NAME should be set via Netlify env vars,
  // but the base URL does NOT need the subpath in the request path
  if (subpath) {
    return `/api/airtable`;
  }

  // In production on the main branch (e.g., "white-label-project.netlify.app"),
  // NEXT_PUBLIC_SUBPATH_NAME will be unset.
  // Attempt to read the active subpath from localStorage (set at runtime)
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("activeSubpath");
    if (stored) return `/${stored}/api/airtable`;
  }

  // Final fallback
  return `/api/airtable`;
}

async function fetchAirtableRecord(tableName: string, recordId: string) {
  if (!tableName || !recordId) {
    throw new Error("Missing tableName or recordId");
  }

  const params = new URLSearchParams({ tableName, recordId });
  const res = await fetch(`${getAirtableBasePath()}?${params.toString()}`, {
    method: "GET",
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to fetch record: ${res.status} - ${error}`);
  }

  const json = await res.json();

  if (!json) {
    throw new Error("Record not found or response is empty");
  }

  return json;
}

async function updateAirtableRecord(
  tableName: string,
  recordId: string,
  fields: Record<string, any>
) {
  const res = await fetch(`${getAirtableBasePath()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tableName, recordId, fields }),
  });
  if (!res.ok) {
    throw new Error(`Failed to update record: ${res.statusText}`);
  }
  return res.json();
}

export function useGetAirtableRecord(tableName: string, recordId: string) {
  return useQuery({
    queryKey: ["airtable", tableName, recordId],
    queryFn: async () => {
      if (!tableName || !recordId) {
        return Promise.reject("Invalid tableName or recordId");
      }
      return fetchAirtableRecord(tableName, recordId);
    },
    enabled: !!tableName && !!recordId,
  });
}

/**
 * React Query: POST to update a record in Airtable.
 * Usage:
 *   const mutation = useUpdateAirtableRecord();
 *   mutation.mutate({ tableName: "teachers", recordId: "recABC123", fields: { flduN6dwwN5s8ClIX: "Module 3" }});
 */
export function useUpdateAirtableRecord() {
  return useMutation({
    mutationFn: async (args: {
      tableName: string;
      recordId: string;
      fields: Record<string, any>;
    }) => {
      const { tableName, recordId, fields } = args;
      return updateAirtableRecord(tableName, recordId, fields);
    },
  });
}

export function useAppendToMultiSelectField() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      tableName,
      recordId,
      fieldId,
      newValue,
    }: {
      tableName: string;
      recordId: string;
      fieldId: string;
      newValue: string;
    }) => {
      const record = await fetchAirtableRecord(tableName, recordId);
      const rawValue = record?.fields?.[fieldId];
      const currentValues: string[] = Array.isArray(rawValue)
        ? rawValue
        : typeof rawValue === "string"
          ? [rawValue]
          : [];

      const updatedArray = currentValues.includes(newValue)
        ? currentValues
        : [...currentValues, newValue];

      return updateAirtableRecord(tableName, recordId, {
        [fieldId]: updatedArray,
      });
    },
    onSuccess: (_, { tableName, recordId }) => {
      queryClient.invalidateQueries({
        queryKey: ["airtable", tableName, recordId],
      });
    },
  });
}

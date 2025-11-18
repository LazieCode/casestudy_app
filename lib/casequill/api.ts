import { CaseStudy, Space, SpaceMember } from "./types";

const handleJsonResponse = async <T = any>(response: Response): Promise<T> => {
  if (!response.ok) {
    let message = "Request failed";
    try {
      const body = await response.json();
      if (body?.error) {
        message = body.error;
      }
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
};

export const generateCaseStudyDraft = async (
  data: Partial<CaseStudy>,
): Promise<any> => {
  const response = await fetch("/api/casequill/generate-draft", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return handleJsonResponse(response);
};

export const fetchSpaces = async (): Promise<{
  owned: Space[];
  shared: Space[];
}> => {
  const res = await fetch("/api/casequill/spaces", {
    method: "GET",
  });
  return handleJsonResponse(res);
};

export const fetchSpaceMembers = async (
  spaceId: string,
): Promise<SpaceMember[]> => {
  const res = await fetch(`/api/casequill/spaces/${spaceId}/members`, {
    method: "GET",
  });
  return handleJsonResponse(res);
};

export const promoteSpaceMember = async (
  spaceId: string,
  userId: string,
): Promise<SpaceMember> => {
  const res = await fetch(`/api/casequill/spaces/${spaceId}/members/promote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });
  return handleJsonResponse(res);
};

export const removeSpaceMember = async (
  spaceId: string,
  userId: string,
): Promise<void> => {
  const res = await fetch(`/api/casequill/spaces/${spaceId}/members/remove`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });
  if (!res.ok) {
    await handleJsonResponse(res);
  }
};

export const createSpace = async (name: string): Promise<Space> => {
  const res = await fetch("/api/casequill/spaces", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  return handleJsonResponse(res);
};

export const joinSpace = async (spaceCode: string): Promise<Space> => {
  const res = await fetch("/api/casequill/spaces/join", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ spaceCode }),
  });
  return handleJsonResponse(res);
};

export const fetchCaseStudies = async (
  spaceId: string,
): Promise<CaseStudy[]> => {
  const res = await fetch(`/api/casequill/spaces/${spaceId}/case-studies`, {
    method: "GET",
  });
  return handleJsonResponse(res);
};

export const createCaseStudy = async (
  spaceId: string,
  data: Omit<CaseStudy, "id" | "spaceId">,
): Promise<CaseStudy> => {
  const res = await fetch(`/api/casequill/spaces/${spaceId}/case-studies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleJsonResponse(res);
};

export const updateCaseStudy = async (
  spaceId: string,
  caseStudyId: string,
  data: Omit<CaseStudy, "id" | "spaceId">,
): Promise<CaseStudy> => {
  const res = await fetch(
    `/api/casequill/spaces/${spaceId}/case-studies/${caseStudyId}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  );
  return handleJsonResponse(res);
};

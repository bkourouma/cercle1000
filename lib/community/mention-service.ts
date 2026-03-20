import { communityRepository } from "@/lib/community/community-repository";

const mentionPattern = /@([a-zA-Z0-9._-]+)/g;

export function extractMentionHandles(content: string) {
  const matches = content.matchAll(mentionPattern);
  return [...new Set(Array.from(matches, (match) => match[1].toLowerCase()))];
}

export async function resolveMentionedUsers(content: string) {
  const handles = extractMentionHandles(content);

  if (!handles.length) {
    return [];
  }

  return communityRepository.listMentionCandidates(handles);
}

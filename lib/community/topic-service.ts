import { communityRepository } from "@/lib/community/community-repository";

export async function listCommunityTopics() {
  return communityRepository.listTopics();
}

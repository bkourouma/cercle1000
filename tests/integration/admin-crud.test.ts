import { beforeEach, describe, expect, it, vi } from "vitest";

const mockDb = {
  course: {
    upsert: vi.fn()
  },
  entitlement: {
    create: vi.fn()
  },
  user: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn()
  }
};

const mockQueueNotification = vi.fn();

vi.mock("@/lib/db", () => ({
  db: mockDb
}));

vi.mock("@/lib/notifications/service", () => ({
  queueNotification: mockQueueNotification
}));

describe("admin CRUD services", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates user access and records an admin notification", async () => {
    const { updateUserAccess } = await import("@/lib/admin/user-admin-service");

    mockDb.user.findUnique.mockResolvedValue({
      id: "user-1",
      primaryRole: "member_free",
      status: "active"
    });
    mockDb.user.update.mockResolvedValue({
      email: "member@example.com",
      id: "user-1",
      primaryRole: "admin",
      status: "suspended"
    });

    const result = await updateUserAccess(
      "user-1",
      { primaryRole: "admin", status: "suspended" },
      "admin-1"
    );

    expect(result.primaryRole).toBe("admin");
    expect(result.status).toBe("suspended");
    expect(mockQueueNotification).toHaveBeenCalledOnce();
  });

  it("upserts a course record for the admin back-office", async () => {
    const { upsertAdminCourse } = await import("@/lib/learning/course-admin-service");

    mockDb.course.upsert.mockResolvedValue({
      id: "course-1",
      slug: "ia-foundations",
      title: "IA Foundations"
    });

    const result = await upsertAdminCourse(
      {
        accessPolicy: "member",
        audienceProfessionTags: "manager,founder",
        level: "beginner",
        slug: "ia-foundations",
        status: "published",
        summary: "Cours d'introduction",
        title: "IA Foundations"
      },
      "admin-1"
    );

    expect(result.slug).toBe("ia-foundations");
    expect(mockDb.course.upsert).toHaveBeenCalledOnce();
  });
});

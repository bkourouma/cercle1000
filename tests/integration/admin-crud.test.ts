import { beforeEach, describe, expect, it, vi } from "vitest";

const mockDb = {
  course: {
    upsert: vi.fn()
  },
  entitlement: {
    create: vi.fn()
  },
  resource: {
    upsert: vi.fn()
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

  it("upserts a training support record for the admin back-office", async () => {
    const { upsertTrainingSupport } = await import("@/lib/content/training-support-admin-service");

    mockDb.resource.upsert.mockResolvedValue({
      id: "resource-1",
      slug: "support-ia-foundations",
      title: "Support IA Foundations"
    });

    const result = await upsertTrainingSupport(
      {
        accessScope: "member",
        assetUrl: "https://cdn.example.com/support.pdf",
        professionTags: "manager,founder",
        publishedAt: new Date("2026-04-24T08:00:00.000Z"),
        slug: "support-ia-foundations",
        status: "published",
        supportKind: "pdf",
        themeTags: "strategie,formation",
        title: "Support IA Foundations"
      },
      "admin-1"
    );

    expect(result.slug).toBe("support-ia-foundations");
    expect(mockDb.resource.upsert).toHaveBeenCalledOnce();
  });
});

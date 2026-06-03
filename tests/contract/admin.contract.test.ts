import { beforeEach, describe, expect, it, vi } from "vitest";

describe("admin API contracts", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it("returns the admin user listing contract", async () => {
    const requireSession = vi.fn(async () => ({
      user: {
        id: "admin-1"
      }
    }));
    const listAdminUsers = vi.fn(async () => [
      {
        email: "member@example.com",
        id: "user-1",
        primaryRole: "member_free",
        status: "active"
      }
    ]);

    vi.doMock("@/lib/auth/server-auth", () => ({
      requireSession
    }));
    vi.doMock("@/lib/admin/user-admin-service", () => ({
      listAdminUsers
    }));

    const { GET } = await import("@/app/api/admin/users/route");
    const response = await GET(new Request("http://localhost/api/admin/users?search=member"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      items: [
        {
          email: "member@example.com",
          id: "user-1",
          primaryRole: "member_free",
          status: "active"
        }
      ]
    });
  });

  it("returns the training support creation contract", async () => {
    const requireSession = vi.fn(async () => ({
      user: {
        id: "admin-1"
      }
    }));
    const upsertTrainingSupport = vi.fn(async () => ({
      accessPolicy: "member_free",
      id: "resource-1",
      isMembersOnly: true,
      resourceType: "training_support_pdf",
      slug: "support-ia-foundations",
      status: "published",
      title: "Support IA Foundations"
    }));

    vi.doMock("@/lib/auth/server-auth", () => ({
      requireSession
    }));
    vi.doMock("@/lib/content/training-support-admin-service", () => ({
      listTrainingSupports: vi.fn(async () => []),
      upsertTrainingSupport
    }));

    const { POST } = await import("@/app/api/admin/courses/route");
    const response = await POST(
      new Request("http://localhost/api/admin/courses", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          accessScope: "member",
          assetUrl: "https://cdn.example.com/support.pdf",
          professionTags: "manager,consultant",
          publishedAt: "2026-04-24T08:00:00.000Z",
          slug: "support-ia-foundations",
          status: "published",
          supportKind: "pdf",
          themeTags: "strategie,formation",
          title: "Support IA Foundations"
        })
      })
    );

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      item: {
        accessPolicy: "member_free",
        id: "resource-1",
        isMembersOnly: true,
        resourceType: "training_support_pdf",
        slug: "support-ia-foundations",
        status: "published",
        title: "Support IA Foundations"
      }
    });
  });
});

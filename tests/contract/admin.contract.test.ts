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

  it("returns the admin course creation contract", async () => {
    const requireSession = vi.fn(async () => ({
      user: {
        id: "admin-1"
      }
    }));
    const upsertAdminCourse = vi.fn(async () => ({
      accessPolicy: "member",
      id: "course-1",
      level: "beginner",
      slug: "ia-foundations",
      status: "published",
      summary: "Cours d'introduction",
      title: "IA Foundations"
    }));

    vi.doMock("@/lib/auth/server-auth", () => ({
      requireSession
    }));
    vi.doMock("@/lib/learning/course-admin-service", () => ({
      listAdminCourses: vi.fn(async () => []),
      upsertAdminCourse
    }));

    const { POST } = await import("@/app/api/admin/courses/route");
    const response = await POST(
      new Request("http://localhost/api/admin/courses", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          accessPolicy: "member",
          audienceProfessionTags: "manager,consultant",
          level: "beginner",
          slug: "ia-foundations",
          status: "published",
          summary: "Cours d'introduction",
          title: "IA Foundations"
        })
      })
    );

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      item: {
        accessPolicy: "member",
        id: "course-1",
        level: "beginner",
        slug: "ia-foundations",
        status: "published",
        summary: "Cours d'introduction",
        title: "IA Foundations"
      }
    });
  });
});

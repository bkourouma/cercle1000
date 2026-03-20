import { beforeEach, describe, expect, it, vi } from "vitest";

describe("learning API contracts", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it("returns the member course catalog contract", async () => {
    const requireSession = vi.fn(async () => ({
      user: {
        id: "user-1"
      }
    }));
    const listCourses = vi.fn(async () => [
      {
        accessPolicy: "member",
        id: "course-1",
        level: "beginner",
        progressPercent: 50,
        slug: "ia-foundations",
        summary: "Intro",
        title: "IA Foundations"
      }
    ]);

    vi.doMock("@/lib/auth/server-auth", () => ({
      requireSession
    }));
    vi.doMock("@/lib/learning/course-repository", () => ({
      getCourseBySlug: vi.fn(),
      listCourses,
      listLibraryResources: vi.fn()
    }));

    const { GET } = await import("@/app/api/courses/route");
    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      items: [
        {
          accessPolicy: "member",
          id: "course-1",
          level: "beginner",
          progressPercent: 50,
          slug: "ia-foundations",
          summary: "Intro",
          title: "IA Foundations"
        }
      ]
    });
  });

  it("returns the lesson completion contract", async () => {
    const requireSession = vi.fn(async () => ({
      user: {
        id: "user-1"
      }
    }));
    const completeLesson = vi.fn(async () => ({
      certificateIssued: false,
      lessonId: "lesson-1",
      progressPercent: 100,
      status: "completed"
    }));

    vi.doMock("@/lib/auth/server-auth", () => ({
      requireSession
    }));
    vi.doMock("@/lib/learning/progress-service", () => ({
      completeLesson
    }));

    const { POST } = await import("@/app/api/learning/lessons/[lessonId]/complete/route");
    const response = await POST(new Request("http://localhost/api/learning/lessons/lesson-1/complete"), {
      params: Promise.resolve({
        lessonId: "lesson-1"
      })
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      certificateIssued: false,
      lessonId: "lesson-1",
      progressPercent: 100,
      status: "completed"
    });
  });

  it("returns the certificate listing contract", async () => {
    const requireSession = vi.fn(async () => ({
      user: {
        id: "user-1"
      }
    }));
    const listCertificatesForUser = vi.fn(async () => [
      {
        certificateNumber: "CERT-2026-0001",
        course: {
          title: "IA Foundations"
        },
        id: "cert-1",
        pdfAssetUrl: "https://assets.example.com/cert-1.pdf",
        status: "issued",
        verificationCode: "VERIFY-1"
      }
    ]);

    vi.doMock("@/lib/auth/server-auth", () => ({
      requireSession
    }));
    vi.doMock("@/lib/learning/certificate-service", () => ({
      listCertificatesForUser
    }));

    const { GET } = await import("@/app/api/me/certificates/route");
    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      items: [
        {
          certificateNumber: "CERT-2026-0001",
          course: {
            title: "IA Foundations"
          },
          id: "cert-1",
          pdfAssetUrl: "https://assets.example.com/cert-1.pdf",
          status: "issued",
          verificationCode: "VERIFY-1"
        }
      ]
    });
  });
});

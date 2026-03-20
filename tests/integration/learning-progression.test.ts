import { beforeEach, describe, expect, it, vi } from "vitest";

const mockDb = {
  notification: {
    create: vi.fn(),
    findFirst: vi.fn()
  },
  certificate: {
    create: vi.fn(),
    findFirst: vi.fn()
  },
  certificatePolicy: {
    findFirst: vi.fn()
  },
  course: {
    findMany: vi.fn(),
    findUnique: vi.fn()
  },
  lesson: {
    count: vi.fn(),
    findUnique: vi.fn()
  },
  lessonProgress: {
    count: vi.fn(),
    findMany: vi.fn(),
    upsert: vi.fn()
  },
  resource: {
    findMany: vi.fn()
  }
};

vi.mock("@/lib/db", () => ({
  db: mockDb
}));

vi.mock("@/lib/billing/entitlement-service", () => ({
  hasActivePremiumEntitlement: vi.fn(async () => true)
}));

describe("learning progression", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDb.notification.findFirst.mockResolvedValue(null);
    mockDb.notification.create.mockResolvedValue({
      id: "notification-1"
    });
  });

  it("completes a lesson and requests certificate issuance when eligible", async () => {
    const { completeLesson } = await import("@/lib/learning/progress-service");

    mockDb.lesson.findUnique.mockResolvedValue({
      id: "lesson-1",
      module: { courseId: "course-1" }
    });
    mockDb.lessonProgress.upsert.mockResolvedValue({
      progressPercent: 100,
      status: "completed"
    });
    mockDb.course.findUnique.mockResolvedValue({
      modules: [
        {
          lessons: [{ id: "lesson-1" }, { id: "lesson-2" }]
        }
      ]
    });
    mockDb.lessonProgress.findMany.mockResolvedValue([
      { lessonId: "lesson-1", status: "completed" }
    ]);
    mockDb.certificate.findFirst.mockResolvedValue(null);
    mockDb.certificatePolicy.findFirst.mockResolvedValue({
      id: "policy-1",
      requiresAllLessonsCompleted: true
    });
    mockDb.lesson.count.mockResolvedValue(1);
    mockDb.lessonProgress.count.mockResolvedValue(1);
    mockDb.certificate.create.mockResolvedValue({
      id: "cert-1"
    });

    const result = await completeLesson("user-1", "lesson-1");

    expect(result.status).toBe("completed");
    expect(result.certificateIssued).toBe(true);
    expect(mockDb.notification.create).toHaveBeenCalledOnce();
  });

  it("lists courses with persisted progress percentages", async () => {
    const { listCourses } = await import("@/lib/learning/course-repository");

    mockDb.course.findMany.mockResolvedValue([
      {
        accessPolicy: "member",
        id: "course-1",
        level: "beginner",
        modules: [
          {
            lessons: [{ id: "lesson-1" }, { id: "lesson-2" }]
          }
        ],
        slug: "ia-foundations",
        summary: "Intro",
        title: "IA Foundations"
      }
    ]);
    mockDb.lessonProgress.findMany.mockResolvedValue([
      { lessonId: "lesson-1", progressPercent: 100 },
      { lessonId: "lesson-2", progressPercent: 0 }
    ]);

    const items = await listCourses("user-1");

    expect(items[0].progressPercent).toBe(50);
    expect(items[0].slug).toBe("ia-foundations");
  });
});

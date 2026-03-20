import { randomUUID } from "crypto";

import { db } from "@/lib/db";
import { sendCertificateIssuedNotification } from "@/lib/notifications/service";

export async function listCertificatesForUser(userId: string) {
  return db.certificate.findMany({
    where: { userId },
    include: { course: true },
    orderBy: [{ issuedAt: "desc" }]
  });
}

export async function canIssueCertificate(userId: string, courseId: string) {
  const [policy, lessons, completed] = await Promise.all([
    db.certificatePolicy.findFirst({
      where: { courseId, status: "published" }
    }),
    db.lesson.count({
      where: { module: { courseId }, status: "published" }
    }),
    db.lessonProgress.count({
      where: {
        userId,
        lesson: { module: { courseId } },
        status: "completed"
      }
    })
  ]);

  if (!policy) {
    return false;
  }

  return policy.requiresAllLessonsCompleted ? lessons > 0 && lessons === completed : completed > 0;
}

export async function ensureCertificateForCourse(userId: string, courseId: string) {
  const existing = await db.certificate.findFirst({
    where: { courseId, userId }
  });

  if (existing) {
    return existing;
  }

  if (!(await canIssueCertificate(userId, courseId))) {
    return null;
  }

  const course = await db.course.findUnique({
    where: { id: courseId }
  });

  const certificate = await db.certificate.create({
    data: {
      certificateNumber: `CDC1000-${randomUUID().slice(0, 8).toUpperCase()}`,
      courseId,
      pdfAssetUrl: `/downloads/certificate-${courseId}-${userId}.pdf`,
      status: "issued",
      userId,
      verificationCode: randomUUID().slice(0, 8).toUpperCase()
    }
  });

  await sendCertificateIssuedNotification({
    certificateNumber: certificate.certificateNumber,
    courseTitle: course?.title ?? courseId,
    pdfAssetUrl: certificate.pdfAssetUrl,
    userId
  });

  return certificate;
}

export async function generateCertificateDownload(userId: string, courseId: string) {
  return ensureCertificateForCourse(userId, courseId);
}

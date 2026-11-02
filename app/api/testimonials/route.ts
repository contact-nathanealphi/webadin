// GET /api/testimonials - hanya yang terbit
import { prisma } from "@/lib/prisma";
import { ok, withError } from "@/lib/http";

export const GET = withError(async () => {
  const testimonials = await prisma.testimonial.findMany({
    where: { isPublished: true },
    orderBy: { displayOrder: "asc" },
  });
  return ok(testimonials);
});


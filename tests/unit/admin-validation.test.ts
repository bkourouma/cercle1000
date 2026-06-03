import { describe, expect, it } from "vitest";

import { resourceAdminSchema } from "@/lib/validation/admin";

const baseResourceInput = {
  accessPolicy: "member",
  deliveryMode: "text",
  format: "text",
  resourceType: "guide",
  slug: "guide-test",
  status: "draft",
  title: "Guide test"
};

describe("resource admin validation", () => {
  it("accepts empty resource tag fields from the admin form", () => {
    const payload = resourceAdminSchema.parse({
      ...baseResourceInput,
      professionTags: "",
      themeTags: ""
    });

    expect(payload.professionTags).toBe("");
    expect(payload.themeTags).toBe("");
  });

  it("normalizes comma-separated resource tags", () => {
    const payload = resourceAdminSchema.parse({
      ...baseResourceInput,
      professionTags: " dirigeant, , manager ",
      themeTags: " automatisation,strategie "
    });

    expect(payload.professionTags).toBe("dirigeant,manager");
    expect(payload.themeTags).toBe("automatisation,strategie");
  });
});

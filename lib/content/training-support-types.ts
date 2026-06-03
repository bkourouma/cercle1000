export const trainingSupportResourceTypes = [
  "training_support_pdf",
  "training_support_powerpoint"
] as const;

export type TrainingSupportKind = "pdf" | "powerpoint";

const trainingSupportTypeMap: Record<TrainingSupportKind, (typeof trainingSupportResourceTypes)[number]> = {
  pdf: "training_support_pdf",
  powerpoint: "training_support_powerpoint"
};

export function getTrainingSupportResourceType(kind: TrainingSupportKind) {
  return trainingSupportTypeMap[kind];
}

export function isTrainingSupportResourceType(resourceType?: string | null) {
  return Boolean(
    resourceType &&
      trainingSupportResourceTypes.includes(
        resourceType as (typeof trainingSupportResourceTypes)[number]
      )
  );
}

export function getTrainingSupportKindLabel(kind: TrainingSupportKind) {
  return kind === "pdf" ? "PDF" : "PowerPoint";
}

export function getTrainingSupportTypeLabel(resourceType: string) {
  if (resourceType === "training_support_pdf") {
    return "PDF";
  }

  if (resourceType === "training_support_powerpoint") {
    return "PowerPoint";
  }

  return resourceType;
}

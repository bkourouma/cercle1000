import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { AppError, BadRequestError } from "@/lib/errors";
import { logError } from "@/lib/logging";

type RouteHandler<T = Response> = () => Promise<T>;

export function jsonResponse<T>(payload: T, init?: ResponseInit) {
  return NextResponse.json(payload, init);
}

export async function parseJson<T>(request: Request, schema: { parse: (value: unknown) => T }) {
  try {
    return schema.parse(await request.json());
  } catch (error) {
    if (error instanceof ZodError) {
      throw new BadRequestError("Invalid request payload", error.flatten());
    }

    throw error;
  }
}

export async function withRouteHandler<T>(handler: RouteHandler<T>) {
  try {
    return await handler();
  } catch (error) {
    if (error instanceof ZodError) {
      return jsonResponse(
        {
          error: "Invalid request payload",
          details: error.flatten()
        },
        { status: 400 }
      );
    }

    if (error instanceof AppError) {
      if (error.statusCode >= 500) {
        logError(error.message, { code: error.code, details: error.details });
      }

      return jsonResponse(
        {
          error: error.message,
          code: error.code,
          details: error.details
        },
        { status: error.statusCode }
      );
    }

    logError("Unhandled route error", {
      error: error instanceof Error ? error.message : "unknown"
    });

    return jsonResponse({ error: "Internal server error" }, { status: 500 });
  }
}

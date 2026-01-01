import { NextResponse } from "next/server";
import { type ZodSchema } from "zod";
import { type Session } from "next-auth";
import {
  HTTP_STATUS_400_BAD_REQUEST,
  HTTP_STATUS_401_UNAUTHORIZED,
  HTTP_STATUS_405_METHOD_NOT_ALLOWED,
  HTTP_STATUS_500_INTERNAL_SERVER_ERROR,
} from "~/lib/utils/http-status-codes";
import { auth } from "~/server/auth";
import Logger from "~/server/utils/logger";

interface HandlerContextBase<T> {
  req: Request;
  session: Session;
  data: T;
}

interface FormHandlerContext<T> extends HandlerContextBase<T> {
  file: File;
}

type HandlerContext<T, A extends "json" | "form"> = A extends "form"
  ? FormHandlerContext<T>
  : HandlerContextBase<T>;

async function handleJsonInput<T>(
  req: Request,
  schema: ZodSchema<T>,
  session: Session,
  handler: (
    ctx: HandlerContext<T, "json">,
  ) => Promise<NextResponse> | NextResponse,
) {
  let parsedData: T;
  try {
    const jsonData = await req.json();
    parsedData = schema.parse(jsonData);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: HTTP_STATUS_400_BAD_REQUEST },
    );
  }

  try {
    const ctx: HandlerContext<T, "json"> = {
      req,
      session,
      data: parsedData,
    };
    return await handler(ctx);
  } catch (error) {
    Logger.error("route-500-error", { error, data: { url: req.url } });
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: HTTP_STATUS_500_INTERNAL_SERVER_ERROR },
    );
  }
}

async function handleFormInput<T>(
  req: Request,
  schema: ZodSchema<T>,
  session: Session,
  handler: (
    ctx: HandlerContext<T, "form">,
  ) => Promise<NextResponse> | NextResponse,
) {
  const formData = await req.formData();
  const jsonDataString = formData.get("jsonData");
  const file = formData.get("file") as File;

  let parsedData: T;
  try {
    const jsonData =
      typeof jsonDataString === "string" ? JSON.parse(jsonDataString) : null;
    parsedData = schema.parse(jsonData);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: HTTP_STATUS_400_BAD_REQUEST },
    );
  }

  try {
    const ctx: HandlerContext<T, "form"> = {
      req,
      session,
      data: parsedData,
      file,
    };
    return await handler(ctx);
  } catch (error) {
    Logger.error("route-500-error", { error, data: { url: req.url } });
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: HTTP_STATUS_500_INTERNAL_SERVER_ERROR },
    );
  }
}

export function withPostHandler<T, A extends "json" | "form">(
  schema: ZodSchema<T>,
  accepts: A,
  handler: (ctx: HandlerContext<T, A>) => Promise<NextResponse> | NextResponse,
) {
  return async function routeWrapper(req: Request): Promise<NextResponse> {
    // 1. Ensure the method is correct
    if (req.method !== "POST") {
      return NextResponse.json(
        { error: `Method ${req.method} not allowed. Use POST.` },
        { status: HTTP_STATUS_405_METHOD_NOT_ALLOWED },
      );
    }

    // 2. Check authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: `Unauthorized` },
        { status: HTTP_STATUS_401_UNAUTHORIZED },
      );
    }

    if (accepts === "json") {
      return await handleJsonInput(
        req,
        schema,
        session,
        handler as (
          ctx: HandlerContext<T, "json">,
        ) => Promise<NextResponse> | NextResponse,
      );
    } else {
      return await handleFormInput(req, schema, session, handler);
    }
  };
}

export function withGetHandler<T>(
  schema: ZodSchema<T>,
  handler: (
    ctx: HandlerContext<T, "json">,
  ) => Promise<NextResponse> | NextResponse,
) {
  return async function routeWrapper(req: Request): Promise<NextResponse> {
    if (req.method !== "GET") {
      return NextResponse.json(
        { error: `Method ${req.method} not allowed. Use GET.` },
        { status: HTTP_STATUS_405_METHOD_NOT_ALLOWED },
      );
    }

    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: HTTP_STATUS_401_UNAUTHORIZED },
      );
    }

    const url = new URL(req.url);
    const queryParams = Object.fromEntries(url.searchParams.entries());

    let parsedData: T;
    try {
      parsedData = schema.parse(queryParams);
    } catch {
      return NextResponse.json(
        { error: "Invalid Query Parameters" },
        { status: HTTP_STATUS_400_BAD_REQUEST },
      );
    }

    try {
      const ctx: HandlerContext<T, "json"> = { req, session, data: parsedData };
      return await handler(ctx);
    } catch (error) {
      Logger.error("route-500-error", { error, data: { url: req.url } });
      return NextResponse.json(
        { error: "Internal Server Error" },
        { status: HTTP_STATUS_500_INTERNAL_SERVER_ERROR },
      );
    }
  };
}

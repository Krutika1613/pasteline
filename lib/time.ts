import { NextRequest } from "next/server";

export function getNow(req?: NextRequest): number {
  if (
    process.env.TEST_MODE === "1" &&
    req?.headers.get("x-test-now-ms")
  ) {
    return Number(req.headers.get("x-test-now-ms"));
  }
  return Date.now();
}

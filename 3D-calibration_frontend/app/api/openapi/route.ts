import { NextResponse } from "next/server"

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  const spec = {
    openapi: "3.0.0",
    info: {
      title: "3D Calibration API",
      version: "1.0.0",
      description: "공통 DB 연결 API 문서",
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/signup": {
        post: {
          summary: "회원가입",
          description: "users 테이블에 새 사용자 등록",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["username", "password"],
                  properties: {
                    username: { type: "string", description: "아이디 (4자 이상, 숫자·영어만)" },
                    password: { type: "string", description: "비밀번호 (4자 이상)" },
                    screenWidth: { type: "number", description: "화면 너비 (기본 1920)" },
                    screenHeight: { type: "number", description: "화면 높이 (기본 1080)" },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "가입 성공",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: { type: "boolean" },
                      userId: { type: "number" },
                    },
                  },
                },
              },
            },
            400: { description: "입력 오류" },
            409: { description: "이미 사용 중인 아이디" },
            500: { description: "서버 오류" },
          },
        },
      },
      "/api/calibration-samples": {
        post: {
          summary: "캘리브레이션 샘플 저장",
          description: "calibration, calibration_points 테이블에 저장",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["samples", "userId"],
                  properties: {
                    samples: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          targetX: { type: "number", description: "타겟 X (0~1)" },
                          targetY: { type: "number", description: "타겟 Y (0~1)" },
                          gazeX: { type: "number", description: "시선 X (0~1)" },
                          gazeY: { type: "number", description: "시선 Y (0~1)" },
                        },
                      },
                    },
                    userId: { type: "number", description: "사용자 ID" },
                    screenWidth: { type: "number" },
                    screenHeight: { type: "number" },
                    source: { type: "string", description: "drum, mole, keyboard 등" },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "저장 성공",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: { type: "boolean" },
                      saved: { type: "number" },
                      calibrationId: { type: "number" },
                    },
                  },
                },
              },
            },
            400: { description: "입력 오류" },
            500: { description: "서버 오류" },
          },
        },
      },
    },
  }

  return NextResponse.json(spec)
}

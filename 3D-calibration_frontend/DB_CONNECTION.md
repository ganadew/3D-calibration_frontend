# 공통 DB 연결 관련 파일 목록

## 1. DB 연결 설정

| 파일 | 역할 |
|------|------|
| `lib/db.ts` | MySQL 연결 풀 생성 (mysql2). `pool`, `query()` export |
| `.env.local` | DB 환경변수 (DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DB_SSL) |

## 2. DB를 사용하는 API (Next.js)

| 파일 | API 경로 | 사용 테이블 | 용도 |
|------|-----------|-------------|------|
| `app/api/signup/route.ts` | `POST /api/signup` | `users` | 회원가입 (email, HASH, screen_width, screen_height) |
| `app/api/calibration-samples/route.ts` | `POST /api/calibration-samples` | `users`, `calibration`, `calibration_points` | 캘리브레이션 샘플 저장 |

## 3. DB를 사용하는 프론트엔드 (API 호출)

| 파일 | 호출 API |
|------|----------|
| `components/sign-up-page.tsx` | `POST /api/signup` |
| `hooks/use-gaze-tracking.ts` | `POST /api/calibration-samples` |

## 4. 기타 (DB 미사용 또는 참고용)

| 파일 | 비고 |
|------|------|
| `backend/core_only.py` | DB_CONFIG 있으나 현재 DB 저장 비활성화 (API에서 처리) |
| `scripts/test-db.mjs` | DB 연결 테스트 스크립트 |

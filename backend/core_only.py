# -*- coding: utf-8 -*-
import csv
import os

from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

# 서버(EC2)에는 디스플레이/카메라가 없으므로
# - cv2.VideoCapture / cv2.imshow / cv2.waitKey 등 GUI/캠 루프는 사용하지 않습니다.
# - 브라우저에서 프레임을 WebSocket으로 전송하고, 백엔드는 프레임을 처리한 결과만 반환합니다.

FOLLOW_TARGET_CSV_PATH = "calibration_samples.csv"  # target, gaze, head, lighting, screen 저장

# ---------------------------
# 기존 MySQL 공용 DB 설정/저장 코드 (유지)
# ---------------------------
# NOTE: 이 프로젝트의 공용 DB 연결/저장 로직은 다른 곳(Next.js API)에서 사용 중일 수 있으므로
#       삭제/변경하지 않고 유지합니다.
import pymysql  # noqa: E402

DB_CONFIG = {
    "host": os.environ.get("DB_HOST", "ganadew.cvy4keuayqxj.ap-southeast-2.rds.amazonaws.com"),
    "port": int(os.environ.get("DB_PORT", "3306")),
    "database": os.environ.get("DB_NAME", "als_db"),
    "user": os.environ.get("DB_USER", "admin"),
    "password": os.environ.get("DB_PASSWORD", "hysdew333"),
}


def _save_calibration_to_db(samples, screen_width, screen_height, user_id, env=None):
    """캘리브레이션 샘플을 DB calibration, calibration_points 테이블에 저장. users 화면 크기도 업데이트."""
    if not samples:
        return
    env = env or {}
    try:
        conn = pymysql.connect(**DB_CONFIG)
        try:
            with conn.cursor() as cur:
                # 풀스크린 크기(캘리브레이션 시점)를 users 테이블에 반영
                cur.execute(
                    "UPDATE users SET screen_width = %s, screen_height = %s WHERE ID = %s",
                    (screen_width, screen_height, user_id),
                )
                cur.execute(
                    """INSERT INTO calibration (lighting_level, lighting_std, USERS_ID)
                       VALUES (%s, %s, %s)""",
                    (round(float(env.get("lighting_level", 0.0)), 6), round(float(env.get("lighting_std", 0.0)), 6), user_id),
                )
                cal_id = cur.lastrowid
                for s in samples:
                    tx = float(s.get("targetX", 0))
                    ty = float(s.get("targetY", 0))
                    gx = float(s.get("gazeX", 0))
                    gy = float(s.get("gazeY", 0))
                    err = ((tx - gx) ** 2 + (ty - gy) ** 2) ** 0.5
                    avg_err = round(err, 6)
                    cur.execute(
                        """INSERT INTO calibration_points (gaze_x, gaze_y, head_yaw, head_pitch, head_roll, target_x, target_y, avg_error, calibration_ID)
                           VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                        (
                            gx,
                            gy,
                            float(env.get("head_yaw", 0.0)),
                            float(env.get("head_pitch", 0.0)),
                            float(env.get("head_roll", 0.0)),
                            tx,
                            ty,
                            avg_err,
                            cal_id,
                        ),
                    )
            conn.commit()
        finally:
            conn.close()
    except Exception as e:
        print(f"⚠️ calibration DB 저장 실패: {e}")


def _save_calibration_samples(samples, source="unknown", screen_width=1920, screen_height=1080, env=None):
    """캘리브레이션 샘플 저장: target, gaze, head_pose, lighting, screen."""
    if not samples:
        return

    file_exists = os.path.isfile(FOLLOW_TARGET_CSV_PATH)
    env = env or {}
    head_yaw = float(env.get("head_yaw", 0.0) or 0.0)
    head_pitch = float(env.get("head_pitch", 0.0) or 0.0)
    head_roll = float(env.get("head_roll", 0.0) or 0.0)
    lighting_level = float(env.get("lighting_level", 0.0) or 0.0)
    lighting_std = float(env.get("lighting_std", 0.0) or 0.0)
    try:
        with open(FOLLOW_TARGET_CSV_PATH, "a", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            if not file_exists:
                w.writerow(
                    [
                        "source",
                        "target_x",
                        "target_y",
                        "gaze_x",
                        "gaze_y",
                        "avg_error",
                        "head_yaw",
                        "head_pitch",
                        "head_roll",
                        "lighting_level",
                        "lighting_std",
                        "screen_width",
                        "screen_height",
                    ]
                )
            for s in samples:
                tx = float(s.get("targetX", 0))
                ty = float(s.get("targetY", 0))
                gx = float(s.get("gazeX", 0))
                gy = float(s.get("gazeY", 0))
                err = ((tx - gx) ** 2 + (ty - gy) ** 2) ** 0.5

                w.writerow(
                    [
                        source,
                        tx,
                        ty,
                        gx,
                        gy,
                        round(err, 6),
                        round(head_yaw, 6),
                        round(head_pitch, 6),
                        round(head_roll, 6),
                        round(lighting_level, 6),
                        round(lighting_std, 6),
                        screen_width,
                        screen_height,
                    ]
                )
    except Exception as e:
        print(f"⚠️ calibration 저장 실패: {e}")


def main() -> None:
    import uvicorn

    uvicorn.run("server:app", host="0.0.0.0", port=int(os.environ.get("PORT", "8000")), reload=False)


if __name__ == "__main__":
    main()
from __future__ import annotations

import asyncio
import base64
import json
import os
import time
from concurrent.futures import ThreadPoolExecutor
from typing import Any

import cv2
import mediapipe as mp
import numpy as np
from dotenv import load_dotenv
from fastapi import FastAPI, WebSocket, WebSocketDisconnect

from mediapipe.tasks import python
from mediapipe.tasks.python import vision

from gaze_pipeline import (
    CALIBRATION_POINTS_NORM,
    GazeCalibrator,
    GazeSmoother,
    apply_gaze_mapping,
    get_face_bbox_from_landmarks,
    get_head_pose,
    get_pupil_position,
    normalize_to_face_relative,
)

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

app = FastAPI()

_SAVE_EXECUTOR = ThreadPoolExecutor(max_workers=2)
_GAZE_SAVE_EXECUTOR = ThreadPoolExecutor(max_workers=1)


def _compute_lighting(rgb: np.ndarray, face_bbox: tuple[float, float, float, float], frame_w: int, frame_h: int) -> tuple[float, float]:
    x_min, y_min, x_max, y_max = face_bbox
    x1 = int(max(0, x_min * frame_w))
    y1 = int(max(0, y_min * frame_h))
    x2 = int(min(frame_w, x_max * frame_w))
    y2 = int(min(frame_h, y_max * frame_h))
    if x2 <= x1 or y2 <= y1:
        return 0.0, 0.0
    roi = rgb[y1:y2, x1:x2]
    if roi.size == 0:
        return 0.0, 0.0
    lum = roi[:, :, 0] * 0.299 + roi[:, :, 1] * 0.587 + roi[:, :, 2] * 0.114
    return float(np.mean(lum)), float(np.std(lum))


def _decode_dataurl_jpeg_to_bgr(data_url: str) -> np.ndarray | None:
    """
    입력: "data:image/jpeg;base64,...." 또는 base64 payload 문자열.
    출력: OpenCV BGR frame (np.ndarray) 또는 None
    """
    s = (data_url or "").strip()
    if not s:
        return None
    b64 = s.split(",", 1)[1] if "," in s else s
    try:
        img_bytes = base64.b64decode(b64)
        np_arr = np.frombuffer(img_bytes, np.uint8)
        frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        return frame
    except Exception:
        return None


@app.on_event("startup")
def _startup() -> None:
    base_options = python.BaseOptions(model_asset_path="face_landmarker.task")
    options = vision.FaceLandmarkerOptions(
        base_options=base_options,
        running_mode=vision.RunningMode.VIDEO,
        num_faces=1,
    )
    app.state.landmarker = vision.FaceLandmarker.create_from_options(options)


@app.websocket("/ws")
async def ws_endpoint(websocket: WebSocket) -> None:
    accepted = False
    try:
        # accept()는 딱 1회만 호출되어야 함
        await websocket.accept()
        accepted = True

        calibrator = GazeCalibrator(mapping_method="regression")
        smoother = GazeSmoother()
        latest_env: dict[str, float] = {
            "head_yaw": 0.0,
            "head_pitch": 0.0,
            "head_roll": 0.0,
            "lighting_level": 0.0,
            "lighting_std": 0.0,
        }

        # 기존 CSV 로딩 동작 유지
        calibration_csv_path = "calibration_data.csv"
        if calibration_csv_path and calibrator.load_calibration_csv(calibration_csv_path):
            print(f"캘리브레이션 로드됨: {calibration_csv_path}")

        landmarker: vision.FaceLandmarker = app.state.landmarker
        screen_w, screen_h = 1920, 1080
        last_target_x, last_target_y = 0.0, 0.0
        source = "ws_frame"

        while True:
            data: dict[str, Any] = await websocket.receive_json()

            # 1) 프레임 수신(신규)
            if isinstance(data, dict) and "frame" in data:
                # 선택적으로 프론트가 source/target/screen 정보를 같이 보낼 수 있음 (없으면 기본값)
                source = str(data.get("source", source))
                if "screenWidth" in data:
                    try:
                        screen_w = int(data.get("screenWidth") or screen_w)
                    except Exception:
                        pass
                if "screenHeight" in data:
                    try:
                        screen_h = int(data.get("screenHeight") or screen_h)
                    except Exception:
                        pass
                if "targetX" in data:
                    try:
                        last_target_x = float(data.get("targetX") or last_target_x)
                    except Exception:
                        pass
                if "targetY" in data:
                    try:
                        last_target_y = float(data.get("targetY") or last_target_y)
                    except Exception:
                        pass

                frame = _decode_dataurl_jpeg_to_bgr(str(data.get("frame", "")))
                if frame is None:
                    continue

                # 브라우저 셀피 뷰와 동일하게 보려면 flip이 필요할 수 있음.
                # 기존 서버캠은 flip(frame,1)을 했으므로 동일하게 맞춤.
                frame = cv2.flip(frame, 1)
                h, w = frame.shape[:2]
                rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
                ts_ms = int(time.time() * 1000)
                res = landmarker.detect_for_video(mp_image, ts_ms)

                # 기본 응답 구조(기존 type 기반 메시지 유지)
                if res.face_landmarks:
                    lm = res.face_landmarks[0]
                    face_bbox = get_face_bbox_from_landmarks(lm)
                    hp = get_head_pose(lm, w, h)
                    if hp:
                        latest_env["head_yaw"], latest_env["head_pitch"], latest_env["head_roll"] = hp
                    lev, lstd = _compute_lighting(rgb, face_bbox, w, h)
                    latest_env["lighting_level"], latest_env["lighting_std"] = lev, lstd

                    pupil_xy = get_pupil_position(lm)
                    if pupil_xy:
                        px, py = normalize_to_face_relative(pupil_xy[0], pupil_xy[1], face_bbox)

                        if calibrator.is_collecting:
                            res_c = calibrator.add_gaze_sample(px, py)
                            if res_c == "next":
                                ni = calibrator.current_index
                                nx, ny = CALIBRATION_POINTS_NORM[ni]
                                await websocket.send_text(
                                    json.dumps({"type": "calibration_show_point", "index": ni, "normX": nx, "normY": ny})
                                )
                            elif res_c == "complete":
                                smoother.reset()
                                if calibration_csv_path:
                                    calibrator.save_calibration_csv(calibration_csv_path)
                                await websocket.send_text(json.dumps({"type": "calibration_complete"}))

                            ox, oy = smoother.update(max(0, min(1, px)), max(0, min(1, py)))
                            # 시선 결과 CSV 저장(요구사항 #2)
                            from core_only import _save_calibration_samples  # CSV 구조 유지

                            def _save_row() -> None:
                                _save_calibration_samples(
                                    [
                                        {
                                            "targetX": last_target_x,
                                            "targetY": last_target_y,
                                            "gazeX": float(ox),
                                            "gazeY": float(oy),
                                        }
                                    ],
                                    source=source,
                                    screen_width=screen_w,
                                    screen_height=screen_h,
                                    env=latest_env,
                                )

                            _GAZE_SAVE_EXECUTOR.submit(_save_row)
                            await websocket.send_text(
                                json.dumps(
                                    {
                                        "type": "gaze",
                                        "x": float(ox),
                                        "y": float(oy),
                                        "head_yaw": float(latest_env.get("head_yaw", 0.0)),
                                        "head_pitch": float(latest_env.get("head_pitch", 0.0)),
                                        "head_roll": float(latest_env.get("head_roll", 0.0)),
                                    }
                                )
                            )
                        elif calibrator.has_valid_model():
                            s_xy = apply_gaze_mapping(calibrator, px, py)
                            if s_xy:
                                ox, oy = smoother.update(s_xy[0], s_xy[1])
                                from core_only import _save_calibration_samples  # CSV 구조 유지

                                def _save_row() -> None:
                                    _save_calibration_samples(
                                        [
                                            {
                                                "targetX": last_target_x,
                                                "targetY": last_target_y,
                                                "gazeX": float(max(0, min(1, ox))),
                                                "gazeY": float(max(0, min(1, oy))),
                                            }
                                        ],
                                        source=source,
                                        screen_width=screen_w,
                                        screen_height=screen_h,
                                        env=latest_env,
                                    )

                                _GAZE_SAVE_EXECUTOR.submit(_save_row)
                                await websocket.send_text(
                                    json.dumps(
                                        {
                                            "type": "gaze",
                                            "x": float(max(0, min(1, ox))),
                                            "y": float(max(0, min(1, oy))),
                                            "head_yaw": float(latest_env.get("head_yaw", 0.0)),
                                            "head_pitch": float(latest_env.get("head_pitch", 0.0)),
                                            "head_roll": float(latest_env.get("head_roll", 0.0)),
                                        }
                                    )
                                )
                            else:
                                ox, oy = smoother.update(max(0, min(1, px)), max(0, min(1, py)))
                                from core_only import _save_calibration_samples  # CSV 구조 유지

                                def _save_row() -> None:
                                    _save_calibration_samples(
                                        [
                                            {
                                                "targetX": last_target_x,
                                                "targetY": last_target_y,
                                                "gazeX": float(ox),
                                                "gazeY": float(oy),
                                            }
                                        ],
                                        source=source,
                                        screen_width=screen_w,
                                        screen_height=screen_h,
                                        env=latest_env,
                                    )

                                _GAZE_SAVE_EXECUTOR.submit(_save_row)
                                await websocket.send_text(
                                    json.dumps(
                                        {
                                            "type": "gaze",
                                            "x": float(ox),
                                            "y": float(oy),
                                            "head_yaw": float(latest_env.get("head_yaw", 0.0)),
                                            "head_pitch": float(latest_env.get("head_pitch", 0.0)),
                                            "head_roll": float(latest_env.get("head_roll", 0.0)),
                                        }
                                    )
                                )
                        else:
                            ox, oy = smoother.update(max(0, min(1, px)), max(0, min(1, py)))
                            from core_only import _save_calibration_samples  # CSV 구조 유지

                            def _save_row() -> None:
                                _save_calibration_samples(
                                    [
                                        {
                                            "targetX": last_target_x,
                                            "targetY": last_target_y,
                                            "gazeX": float(ox),
                                            "gazeY": float(oy),
                                        }
                                    ],
                                    source=source,
                                    screen_width=screen_w,
                                    screen_height=screen_h,
                                    env=latest_env,
                                )

                            _GAZE_SAVE_EXECUTOR.submit(_save_row)
                            await websocket.send_text(
                                json.dumps(
                                    {
                                        "type": "gaze",
                                        "x": float(ox),
                                        "y": float(oy),
                                        "head_yaw": float(latest_env.get("head_yaw", 0.0)),
                                        "head_pitch": float(latest_env.get("head_pitch", 0.0)),
                                        "head_roll": float(latest_env.get("head_roll", 0.0)),
                                    }
                                )
                            )

                continue

            # 2) 기존 제어 메시지(유지)
            msg_type = data.get("type") if isinstance(data, dict) else None
            if msg_type == "calibration_start":
                sw = int(data.get("screenWidth", 1920))
                sh = int(data.get("screenHeight", 1080))
                screen_w, screen_h = sw, sh
                calibrator.start_calibration(sw, sh)
                nx, ny = CALIBRATION_POINTS_NORM[0]
                await websocket.send_text(json.dumps({"type": "calibration_show_point", "index": 0, "normX": nx, "normY": ny}))
            elif msg_type == "follow_target_samples":
                # 기존과 동일하게 CSV 저장만 수행 (DB 저장은 Next.js API 경유)
                from core_only import _save_calibration_samples  # 함수만 재사용 (CSV 구조 유지)

                samples = data.get("samples", [])
                if samples:
                    sw = int(data.get("screenWidth", 0) or 1920)
                    sh = int(data.get("screenHeight", 0) or 1080)
                    screen_w, screen_h = sw, sh
                    source = str(data.get("source", "unknown"))

                    def _do_save() -> None:
                        _save_calibration_samples(samples, source, sw, sh, env=latest_env)

                    _SAVE_EXECUTOR.submit(_do_save)
            else:
                # 알 수 없는 메시지는 무시
                pass

    except WebSocketDisconnect:
        # 클라이언트가 정상 종료한 케이스
        if accepted:
            try:
                await websocket.close()
            except Exception:
                pass
        return
    except RuntimeError:
        # 이미 accept된 소켓에 accept를 재호출하거나,
        # 종료된 연결에서 accept/send/receive가 발생하면 RuntimeError가 날 수 있음.
        return
    except Exception:
        # 연결은 유지 불가한 상황일 수 있으므로 종료
        if accepted:
            try:
                await websocket.close()
            except Exception:
                pass


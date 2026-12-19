# Workflow `deploy-iis`: Tự động Build & Publish Full-Stack (FE + BE) lên IIS Local

Workflow chuẩn gồm 5 pha dùng để triển khai đồng thời **Backend (`server/` -> `deploy/iis-api/`)** và **Frontend (`client/` -> `deploy/iis-www/`)** lên **Microsoft IIS Local**, tách biệt hoàn toàn với môi trường dev (`:5173` / `:4000`).

## Sơ đồ luồng (5 Phases)

```mermaid
flowchart TD
    T["Trigger: /start | Tính năng mới | /deploy-iis"] --> P1["Phase 1/5: Pre-flight Check (FE, BE, IIS Rewrite/ARR)"]
    P1 --> P2["Phase 2/5: Deploy BE (deploy/iis-api :4001) + Build/Mirror FE (deploy/iis-www :8080)"]
    P2 --> P3["Phase 3/5: Artifact Check (FE assets/web.config + BE src/.env/node_modules)"]
    P3 --> P4["Phase 4/5: Deployed BE Health Gate (:4001 /api/health + publishedAt)"]
    P4 --> P5{"Phase 5/5: IIS Live Probe"}
    P5 -->|"ARR + Rewrite đã bật"| PROXY["FE :8080 + Proxy :8080/api & :8081 LIVE"]
    P5 -->|"IIS thuần (Direct CORS)"| DIRECT["FE IIS :8080 -> Deployed BE :4001 LIVE (gợi ý Admin setup Proxy :8081)"]
```

## Kiến trúc 2 tầng tách biệt Dev và IIS Production
- **Môi trường Dev (không bị ảnh hưởng):** FE `http://localhost:5173` + BE `http://localhost:4000` (`deployMode: "dev"`).
- **Môi trường IIS Deployed:**
  - **Backend (`deploy/iis-api/`):** Bản copy sạch `server/src/`, `package.json`, NTFS junction `node_modules`, `.env` riêng (`PORT=4001`, `DEPLOY_MODE=iis-production`), `deploy-info.json`, `web.config`. Tự restart sạch sau mỗi lần publish mà không đụng tiến trình `npm run dev` ở port `4000`.
  - **Frontend (`deploy/iis-www/`):** Bản build React Vite + `web.config` phục vụ bởi Full IIS `EnglishCoach` tại `http://localhost:8080`.
  - **Reverse Proxy (khi đã chạy `RUN-ONCE-AS-ADMIN.cmd` cài URL Rewrite + ARR):**
    - `http://localhost:8080/api/*` tự động proxy về Backend `http://127.0.0.1:4001/api/*` (cùng origin, không cần `VITE_API_BASE_URL`).
    - Site IIS riêng `EnglishCoachAPI` tại `http://localhost:8081` proxy toàn bộ về Backend `http://127.0.0.1:4001/*`.

## Khi nào Workflow tự kích hoạt?
1. **`/start` (Buổi học hằng ngày):** Cuối Bước 6 của skill `/start`.
2. **Hoàn thành tính năng mới / sửa UI (`client/`) / sửa API (`server/`):** Chạy ngay:
   ```powershell
   npm run workflow:deploy-iis -- --reason="mo-ta-ngan"
   ```
   *(Backend ở `deploy/iis-api/` được tự động sync code mới & restart ở port `4001` trong mỗi lần chạy, trừ khi truyền `--skip-be-restart`.)*

## Thiết lập IIS Reverse Proxy & Site `:8081` (1 lần duy nhất với quyền Administrator)
1. Bấm chuột phải vào `d:\Project\English\deploy\iis\RUN-ONCE-AS-ADMIN.cmd` -> **Run as administrator**.
2. Script tự cài **IIS URL Rewrite 2.1** + **Microsoft ARR 3.0** (nếu chưa có), bật ARR proxy, tạo/cập nhật 2 site IIS (`EnglishCoach` `:8080` và `EnglishCoachAPI` `:8081`), trỏ W3C log của mỗi site vào `<site>\logs\iis\`, cấp quyền, và tạo Scheduled Task tự khởi động Backend `:4001` khi đăng nhập Windows.

## Kiểm tra Log ngay trong thư mục Site IIS
- **Backend Site `:8081` (`deploy/iis-api/logs/`):** `app-YYYY-MM-DD.log`, `error-YYYY-MM-DD.log`, `stdout.log`, `stderr.log`, `ensure-api.log`, `api.pid`, và `iis/`.
- **Frontend Site `:8080` (`deploy/iis-www/logs/`):** `iis/` (được giữ nguyên khi `robocopy /MIR /XD logs`).
- Xem nhanh log lỗi: `npm run logs:api`.

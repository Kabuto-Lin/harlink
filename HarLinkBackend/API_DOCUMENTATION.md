# HarLink 後端 API 文件

## 總覽

本文件旨在說明 HarLink 後端應用程式的 API。此後端是基於 ASP.NET Core 建構，提供包括身份驗證、第三方服務整合 (Line) 以及核心業務邏輯 (如農場管理) 的功能。

所有需要授權的 API 端點都應在 HTTP Header 中包含 `Authorization: Bearer <Your_JWT_Token>`。

---

## 身份驗證 (AuthController)

基礎路徑: `/api/Auth`

此控制器處理所有與使用者登入、登出、Token 更新及身份驗證相關的功能。

### 1. 取得圖形驗證碼

- **Method:** `GET`
- **URL:** `/api/Auth/GetCaptcha`
- **授權:** 不需要
- **功能描述:** 產生一組圖形驗證碼供登入時使用。
- **成功回應:**
  - **Status:** `200 OK`
  - **Content-Type:** `image/png`
  - **Body:** 圖片的二進位資料。
  - **Header:** 回應的 Header 中會包含一個 `sessionId` (GUID 格式)，此 ID 在呼叫登入 API 時必須一併送出。

### 2. 使用者登入

- **Method:** `POST`
- **URL:** `/api/Auth/Login`
- **授權:** 不需要
- **功能描述:** 驗證使用者帳號、密碼及圖形驗證碼，成功後回傳 JWT。
- **請求內容 (Request Body):**
  ```json
  {
    "PNO": "string (使用者帳號)",
    "PWD": "string (使用者密碼)",
    "CODE": "string (圖形驗證碼的數字)",
    "sessionId": "string (從 GetCaptcha 取得的 ID)"
  }
  ```
- **成功回應 (Success Response):**
  ```json
  {
    "isSuccess": true,
    "message": "登入成功",
    "result": {
      "userId": "string",
      "userRole": [
        {
          "string": "string"
        }
      ],
      "accessToken": "string (JWT)",
      "refreshToken": "string (JWT)"
    }
  }
  ```

### 3. 更新 Token

- **Method:** `POST`
- **URL:** `/api/Auth/Refresh`
- **授權:** **需要**
- **功能描述:** 使用有效的 Refresh Token 來取得一組新的 Access Token 和 Refresh Token。
- **請求內容 (Request Body):**
  ```json
  {
    "accessToken": "string",
    "refreshToken": "string"
  }
  ```
- **成功回應 (Success Response):**
  - 與登入成功的回應結構相同。

### 4. 使用者登出

- **Method:** `GET`
- **URL:** `/api/Auth/Logout`
- **授權:** **需要**
- **功能描述:** 執行登出。
- **成功回應 (Success Response):**
  ```json
  {
    "isSuccess": true,
    "message": "登出成功",
    "result": null
  }
  ```

---

## Line 整合 (LineLoginController)

基礎路徑: `/api/LineLogin`

此控制器處理與 Line Platform 的整合，主要用於帳號綁定。

### 1. 取得 Line Login 網址

- **Method:** `GET`
- **URL:** `/api/LineLogin/Index`
- **授權:** 不需要
- **功能描述:** 後端會產生一組 Line 登入授權的 URL，前端應將使用者導向此 URL。
- **成功回應 (Success Response):**
  ```json
  {
    "isSuccess": true,
    "message": "成功",
    "result": "string (Line Login URL)"
  }
  ```

### 2. Line 帳號綁定 (Callback)

- **Method:** `GET`
- **URL:** `/api/LineLogin/Login?code={code}&state={state}`
- **授權:** **需要**
- **功能描述:** 此為 Line 授權後重新導向的端點。後端會用收到的 `code` 向 Line 交換 Token，並將該 Line 用戶的 ID 與當前登入的 HarLink 帳號進行綁定。
- **成功回應 (Success Response):**
  ```json
  {
    "isSuccess": true,
    "message": "綁定成功",
    "result": null
  }
  ```

---

## 農場維護 (AGB001FController)

基礎路徑: `/api/AGB001F`

此控制器是一個基於內部通用框架 (MasterApiController) 的 CRUD 模組，用於管理農場資料。其 API 設計較為特殊，多數操作依賴一個通用的資料結構。所有端點皆需要授權。

- `GET /api/AGB001F/Init`: 初始化頁面，取得下拉選單等資料。
- `POST /api/AGB001F/Search`: 查詢農場資料。
- `POST /api/AGB001F/Insert`: 新增農場資料。
- `POST /api/AGB001F/Edit`: 修改農場資料。
- `POST /api/AGB001F/Delete`: 刪除農場資料。
- `POST /api/AGB001F/Detail`: 取得特定農場的詳細資料。
- `POST /api/AGB001F/CreateUser`: 新增農夫使用者帳號 (一個輔助功能)。
- `GET /api/AGB001F/CHECKDEL`: 刪除前的檢查。

> **前端開發者注意:** 此模組與後端框架緊密耦合，建議與後端工程師詳細溝通 `DeltaMD` 和 `SearchClass` 等通用類別的具體結構，以確保資料能正確傳遞。

---

## 通用資料模型 (Models)

### ResultViewModel<T>

多數 API 回應會使用此泛型模型進行包裝。

```csharp
public class ResultViewModel<T>
{
    public bool isSuccess { get; set; }
    public string message { get; set; }
    public T Result { get; set; }
}
```

### AuthenticateRequestModel

用於 `POST /api/Auth/Login`。

```csharp
public class AuthenticateRequestModel
{
    public string PNO { get; set; }       // 帳號
    public string PWD { get; set; }       // 密碼
    public string CODE { get; set; }      // 驗證碼
    public string sessionId { get; set; } // 驗證碼 Session ID
}
```

### AuthenticateResponseModel

用於 `Login` 和 `Refresh` 的 `Result` 欄位。

```csharp
public class AuthenticateResponseModel
{
    public string userId { get; set; }
    public List<IDictionary<string, string>> userRole { get; set; }
    public string accessToken { get; set; }
    public string refreshToken { get; set; }
}
```

### TokenApiModel

用於 `POST /api/Auth/Refresh`。

```csharp
public class TokenApiModel
{
    public string accessToken { get; set; }
    public string refreshToken { get; set; }
}
```

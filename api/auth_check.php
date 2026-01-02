<?php
// auth_check.php  (middleware: no output when authorized)

session_set_cookie_params([
  "lifetime" => 0,
  "path" => "/",
  "secure" => false,   // localhost http
  "httponly" => true,
  "samesite" => "Lax",
]);

session_start();

// CORS for React
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type, Accept");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=utf-8");

// Preflight
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
  http_response_code(200);
  exit;
}

// Block if not logged in
if (!isset($_SESSION["user_id"])) {
  echo json_encode(["success" => false, "message" => "Unauthorized"]);
  exit;
}

// ✅ If authorized: do NOTHING and let the API continue

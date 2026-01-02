<?php
session_start();

// ✅ CORS for sessions (cookies)
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type, X-Requested-With");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json");

// ✅ Preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

if (!isset($_SESSION['admin_id']) || !isset($_SESSION['access_level'])) {
    echo json_encode(["status" => false, "message" => "Unauthorized"]);
    exit;
}

echo json_encode([
    "status" => true,
    "admin_id" => $_SESSION['admin_id'],
    "access_level" => $_SESSION['access_level']
]);

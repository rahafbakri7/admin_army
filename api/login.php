<?php
// ✅ For localhost: DO NOT use SameSite=None (can be blocked if not Secure)
ini_set('session.cookie_samesite', 'Lax');  // or just remove this line
ini_set('session.cookie_secure', '0');     // http localhost

session_start();

/* ================= CORS HEADERS ================= */
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type, Accept");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=utf-8");

/* ================= HANDLE PREFLIGHT ================= */
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require "config.php";

function respond($success, $message, $data = []) {
    echo json_encode(["success"=>$success,"message"=>$message,"data"=>$data]);
    exit;
}

/* ================= READ JSON INPUT ================= */
$raw = file_get_contents("php://input");
$data = json_decode($raw, true);
if (!is_array($data)) respond(false, "Invalid request format");

/* ================= VALIDATE ================= */
$user_name = trim($data["user_name"] ?? "");
$password  = trim($data["password"] ?? "");
if ($user_name === "" || $password === "") respond(false, "Missing username or password");

/* ================= FIND USER ================= */
$stmt = $conn->prepare("
    SELECT id, user_name, name, password, access_level
    FROM users
    WHERE user_name = ? AND is_deleted = 0
    LIMIT 1
");
$stmt->bind_param("s", $user_name);
$stmt->execute();
$result = $stmt->get_result();
if ($result->num_rows === 0) respond(false, "User not found");

$user = $result->fetch_assoc();

/* ================= VERIFY PASSWORD ================= */
if (!password_verify($password, $user["password"])) {
    respond(false, "Incorrect password");
}

/* ================= GOVERNORATE ACCESS ================= */
$uid = (string)$user["id"];

$stmt2 = $conn->prepare("
    SELECT access
    FROM user_action
    WHERE userid = ? AND action = 'governorate'
");
$stmt2->bind_param("s", $uid);
$stmt2->execute();
$res2 = $stmt2->get_result();

$accessAll = false;
$govIds = [];

while ($row = $res2->fetch_assoc()) {
    $val = trim((string)$row["access"]);
    if (strtolower($val) === "all") { $accessAll = true; break; }
    $n = (int)$val;
    if ($n > 0) $govIds[] = $n;
}

$govIds = array_values(array_unique($govIds));
$governorate_access = $accessAll ? "all" : implode(",", $govIds);

/* ================= SAVE SESSION ================= */
$_SESSION["logged_in"] = true;
$_SESSION["user_id"]   = (int)$user["id"];
$_SESSION["user_name"] = $user["user_name"];
$_SESSION["name"]      = $user["name"];
$_SESSION["access_level"] = (int)$user["access_level"];
$_SESSION["governorate_access"] = $governorate_access;
$_SESSION["allowed_governorates"] = $accessAll ? [] : $govIds;
$_SESSION["access_all_governorates"] = $accessAll ? 1 : 0;

respond(true, "Login successful", [
    "id" => (int)$user["id"],
    "user_name" => $user["user_name"],
    "name" => $user["name"],
    "access_level" => (int)$user["access_level"],
    "governorate_access" => $governorate_access,
    "allowed_governorates" => $accessAll ? [] : $govIds,
    "access_all_governorates" => $accessAll ? 1 : 0
]);

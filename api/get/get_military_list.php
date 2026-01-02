<?php
require "../auth_check.php";

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

require "../config.php";

// -------------------- read user_id / user_name (GET or JSON body) --------------------
$user_id = 0;
$user_name = "";

// GET
if (isset($_GET["user_id"]))   $user_id = (int)$_GET["user_id"];
if (isset($_GET["user_name"])) $user_name = trim($_GET["user_name"]);

// JSON body
$raw = file_get_contents("php://input");
if ($raw) {
    $body = json_decode($raw, true);
    if (is_array($body)) {
        if (isset($body["user_id"]))   $user_id = (int)$body["user_id"];
        if (isset($body["user_name"])) $user_name = trim((string)$body["user_name"]);
    }
}

// require at least one
if ($user_id <= 0 && $user_name === "") {
    echo json_encode([
        "success" => false,
        "message" => "Missing user_id or user_name",
        "data" => []
    ]);
    exit;
}

// -------------------- helper: dynamic bind --------------------
function bindParamsDynamic($stmt, $types, $params) {
    $bind = [];
    $bind[] = $types;
    for ($i = 0; $i < count($params); $i++) {
        $k = "p" . $i;
        $$k = $params[$i];
        $bind[] = &$$k;
    }
    call_user_func_array([$stmt, "bind_param"], $bind);
}

// -------------------- 1) load user (get id) --------------------
$user = null;

if ($user_id > 0) {
    $stmtU = $conn->prepare("SELECT id, user_name FROM users WHERE id = ? AND is_deleted = 0 LIMIT 1");
    $stmtU->bind_param("i", $user_id);
    $stmtU->execute();
    $resU = $stmtU->get_result();
    if ($resU->num_rows > 0) $user = $resU->fetch_assoc();
}

if (!$user && $user_name !== "") {
    $stmtU = $conn->prepare("SELECT id, user_name FROM users WHERE user_name = ? AND is_deleted = 0 LIMIT 1");
    $stmtU->bind_param("s", $user_name);
    $stmtU->execute();
    $resU = $stmtU->get_result();
    if ($resU->num_rows > 0) $user = $resU->fetch_assoc();
}

if (!$user) {
    echo json_encode([
        "success" => false,
        "message" => "User not found",
        "data" => [],
        "debug" => ["received_user_id" => $user_id, "received_user_name" => $user_name]
    ]);
    exit;
}

$useridStr = (string)$user["id"];

// -------------------- 2) read permissions from user_action --------------------
$stmtA = $conn->prepare("SELECT access FROM user_action WHERE userid = ? AND action = 'governorate'");
$stmtA->bind_param("s", $useridStr);
$stmtA->execute();
$resA = $stmtA->get_result();

$hasAll = false;
$govIds = [];

while ($rowA = $resA->fetch_assoc()) {
    $val = trim((string)$rowA["access"]);
    if ($val === "") continue;

    if (strtolower($val) === "all") {
        $hasAll = true;
        break;
    }

    $n = (int)$val; // access contains governorate id as string
    if ($n > 0) $govIds[] = $n;
}

$govIds = array_values(array_unique($govIds));

// -------------------- build military query --------------------
$data = [];

// ✅ if all access
if ($hasAll) {
    $sql = "
        SELECT 
            id,
            affiliation_number,
            Name,
            surname,
            affiliated_province,
            wire,
            telephone,
            Rank_at_the_end_of_service,
            city_name,
            dateofedit,
            receiptdate
            
        FROM military
        WHERE status = '0'
        ORDER BY id DESC
    ";

    $result = $conn->query($sql);
    while ($row = $result->fetch_assoc()) $data[] = $row;

    echo json_encode(["success" => true, "data" => $data]);
    exit;
}

// ✅ selected governorates only
if (count($govIds) === 0) {
    echo json_encode(["success" => true, "data" => []]);
    exit;
}

// 1) ids -> names (from governorate table)
$ph = implode(",", array_fill(0, count($govIds), "?"));
$sqlNames = "SELECT Governorate FROM governorate WHERE id IN ($ph) AND isdeleted = 0";
$stmtN = $conn->prepare($sqlNames);
bindParamsDynamic($stmtN, str_repeat("i", count($govIds)), $govIds);
$stmtN->execute();
$resN = $stmtN->get_result();

$allowedNames = [];
while ($r = $resN->fetch_assoc()) $allowedNames[] = $r["Governorate"];

if (count($allowedNames) === 0) {
    echo json_encode(["success" => true, "data" => []]);
    exit;
}

// 2) filter military by affiliated_province IN (allowedNames)
$ph2 = implode(",", array_fill(0, count($allowedNames), "?"));
$sql = "
    SELECT 
        id,
        affiliation_number,
        Name,
        surname,
        affiliated_province,
        wire,
        telephone,
        Rank_at_the_end_of_service,
        city_name,
        dateofedit,
        receiptdate
        
    FROM military
    WHERE status = '0'
      AND affiliated_province IN ($ph2)
    ORDER BY id DESC
";

$stmtM = $conn->prepare($sql);
bindParamsDynamic($stmtM, str_repeat("s", count($allowedNames)), $allowedNames);
$stmtM->execute();
$resM = $stmtM->get_result();

while ($row = $resM->fetch_assoc()) $data[] = $row;

echo json_encode([
    "success" => true,
    "data" => $data
]);

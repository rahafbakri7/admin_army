<?php 
require "../auth_check.php";
require "../config.php";



if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

// ---- read user_id / user_name (GET or JSON) ----
$user_id = 0;
$user_name = "";

if (isset($_GET["user_id"])) $user_id = (int)$_GET["user_id"];
if (isset($_GET["user_name"])) $user_name = trim($_GET["user_name"]);

$raw = file_get_contents("php://input");
if ($raw) {
    $body = json_decode($raw, true);
    if (is_array($body)) {
        if (isset($body["user_id"])) $user_id = (int)$body["user_id"];
        if (isset($body["user_name"])) $user_name = trim((string)$body["user_name"]);
    }
}

if ($user_id <= 0 && $user_name === "") {
    echo json_encode([]); // keep same output style
    exit;
}

// ---- fetch user id ----
$user = null;

if ($user_id > 0) {
    $stmtU = $conn->prepare("SELECT id FROM users WHERE id = ? AND is_deleted = 0 LIMIT 1");
    $stmtU->bind_param("i", $user_id);
    $stmtU->execute();
    $resU = $stmtU->get_result();
    if ($resU->num_rows > 0) $user = $resU->fetch_assoc();
}

if (!$user && $user_name !== "") {
    $stmtU = $conn->prepare("SELECT id FROM users WHERE user_name = ? AND is_deleted = 0 LIMIT 1");
    $stmtU->bind_param("s", $user_name);
    $stmtU->execute();
    $resU = $stmtU->get_result();
    if ($resU->num_rows > 0) $user = $resU->fetch_assoc();
}

if (!$user) {
    echo json_encode([]);
    exit;
}

$useridStr = (string)$user["id"];

// ---- read permissions from user_action ----
$stmtA = $conn->prepare("SELECT access FROM user_action WHERE userid = ? AND action = 'governorate'");
$stmtA->bind_param("s", $useridStr);
$stmtA->execute();
$resA = $stmtA->get_result();

$hasAll = false;
$govIds = [];

while ($r = $resA->fetch_assoc()) {
    $val = trim((string)$r["access"]);
    if ($val === "") continue;

    if (strtolower($val) === "all") {
        $hasAll = true;
        break;
    }

    $n = (int)$val;
    if ($n > 0) $govIds[] = $n;
}

$govIds = array_values(array_unique($govIds));

// ---- build query ----
if ($hasAll) {
    $sql = "SELECT * FROM governorate WHERE isdeleted = 0 ORDER BY id ASC";
    $result = $conn->query($sql);
} else {
    if (count($govIds) === 0) {
        echo json_encode([]);
        exit;
    }

    // safe IN (...) with placeholders
    $placeholders = implode(",", array_fill(0, count($govIds), "?"));
    $sql = "SELECT * FROM governorate WHERE isdeleted = 0 AND id IN ($placeholders) ORDER BY id ASC";
    $stmtG = $conn->prepare($sql);

    // dynamic bind
    $types = str_repeat("i", count($govIds));
    $bind = [];
    $bind[] = $types;
    for ($i = 0; $i < count($govIds); $i++) {
        $k = "p".$i;
        $$k = $govIds[$i];
        $bind[] = &$$k;
    }
    call_user_func_array([$stmtG, "bind_param"], $bind);

    $stmtG->execute();
    $result = $stmtG->get_result();
}

$data = [];
while ($row = $result->fetch_assoc()) $data[] = $row;

echo json_encode($data);

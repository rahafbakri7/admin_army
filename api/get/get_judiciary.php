<?php 
require "../auth_check.php";
require "../config.php";



if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

// ---- read user_id ----
$user_id = 0;
if (isset($_GET["user_id"])) $user_id = (int)$_GET["user_id"];

$raw = file_get_contents("php://input");
if ($raw) {
    $body = json_decode($raw, true);
    if (is_array($body) && isset($body["user_id"])) {
        $user_id = (int)$body["user_id"];
    }
}

if ($user_id <= 0) {
    echo json_encode([], JSON_UNESCAPED_UNICODE);
    exit;
}

$useridStr = (string)$user_id;

// ---- helper: dynamic bind ----
function bindParamsDynamic($stmt, $types, $params) {
    $bind = [];
    $bind[] = $types;
    for ($i = 0; $i < count($params); $i++) {
        $k = "p".$i;
        $$k = $params[$i];
        $bind[] = &$$k;
    }
    call_user_func_array([$stmt, "bind_param"], $bind);
}

// ---- 1) read permissions from user_action ----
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

$data = [];

// ---- 2) if ALL -> return all judiciary ----
if ($hasAll) {
    $sql = "SELECT id, Judiciary, Governorate FROM judiciary WHERE isdeleted = 0 ORDER BY id DESC";
    $result = $conn->query($sql);
    while ($result && $row = $result->fetch_assoc()) $data[] = $row;

    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

// ---- 3) if no ids -> empty ----
if (count($govIds) === 0) {
    echo json_encode([], JSON_UNESCAPED_UNICODE);
    exit;
}

// ---- 4) gov ids -> governorate names ----
$ph = implode(",", array_fill(0, count($govIds), "?"));
$sqlNames = "SELECT Governorate FROM governorate WHERE id IN ($ph) AND isdeleted = 0";
$stmtN = $conn->prepare($sqlNames);
bindParamsDynamic($stmtN, str_repeat("i", count($govIds)), $govIds);
$stmtN->execute();
$resN = $stmtN->get_result();

$govNames = [];
while ($row = $resN->fetch_assoc()) {
    $g = trim((string)$row["Governorate"]);
    if ($g === "") continue;

    // exact governorate value stored in judiciary.Governorate
    $govNames[] = $g;

    // also without "محافظة" in case your judiciary table uses "النبطية" not "محافظة النبطية"
    $noPrefix = trim(str_replace("محافظة", "", $g));
    $noPrefix = trim(str_replace("محافظة ", "", $noPrefix));
    if ($noPrefix !== "" && $noPrefix !== $g) $govNames[] = $noPrefix;
}
$govNames = array_values(array_unique(array_filter($govNames)));

if (count($govNames) === 0) {
    echo json_encode([], JSON_UNESCAPED_UNICODE);
    exit;
}

// ---- 5) filter judiciary by Governorate IN allowed ----
$ph2 = implode(",", array_fill(0, count($govNames), "?"));
$sql = "SELECT id, Judiciary, Governorate
        FROM judiciary
        WHERE isdeleted = 0
          AND Governorate IN ($ph2)
        ORDER BY id DESC";

$stmtJ = $conn->prepare($sql);
bindParamsDynamic($stmtJ, str_repeat("s", count($govNames)), $govNames);
$stmtJ->execute();
$resJ = $stmtJ->get_result();

while ($row = $resJ->fetch_assoc()) $data[] = $row;

echo json_encode($data, JSON_UNESCAPED_UNICODE);

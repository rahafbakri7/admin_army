<?php 
require "../auth_check.php";
require "../config.php";



if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

$user_id = 0;
if (isset($_GET["user_id"])) $user_id = (int)$_GET["user_id"];

$raw = file_get_contents("php://input");
if ($raw) {
    $body = json_decode($raw, true);
    if (is_array($body) && isset($body["user_id"])) $user_id = (int)$body["user_id"];
}

if ($user_id <= 0) {
    echo json_encode([], JSON_UNESCAPED_UNICODE);
    exit;
}

$useridStr = (string)$user_id;

// dynamic bind helper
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

// 1) permissions from user_action
$stmtA = $conn->prepare("SELECT access FROM user_action WHERE userid = ? AND action = 'governorate'");
$stmtA->bind_param("s", $useridStr);
$stmtA->execute();
$resA = $stmtA->get_result();

$hasAll = false;
$govIds = [];

while ($r = $resA->fetch_assoc()) {
    $val = trim((string)$r["access"]);
    if ($val === "") continue;

    if (strtolower($val) === "all") { $hasAll = true; break; }

    $n = (int)$val;   // access = governorate id as string
    if ($n > 0) $govIds[] = $n;
}
$govIds = array_values(array_unique($govIds));

$cities = [];

// 2) if ALL -> return all cities (no filter)
if ($hasAll) {
    $sql = "SELECT id, city_name, Judiciary FROM cities WHERE isdeleted = 0 ORDER BY id DESC";
    $result = $conn->query($sql);
    if ($result) while ($row = $result->fetch_assoc()) $cities[] = $row;

    echo json_encode($cities, JSON_UNESCAPED_UNICODE);
    exit;
}

// if no ids -> empty
if (count($govIds) === 0) {
    echo json_encode([], JSON_UNESCAPED_UNICODE);
    exit;
}

// 3) gov ids -> governorate names
$ph = implode(",", array_fill(0, count($govIds), "?"));
$sqlNames = "SELECT Governorate FROM governorate WHERE id IN ($ph) AND isdeleted = 0";
$stmtN = $conn->prepare($sqlNames);
bindParamsDynamic($stmtN, str_repeat("i", count($govIds)), $govIds);
$stmtN->execute();
$resN = $stmtN->get_result();

$govNames = [];
while ($row = $resN->fetch_assoc()) {
    $g = trim((string)$row["Governorate"]);
    if ($g !== "") $govNames[] = $g;
}
$govNames = array_values(array_unique($govNames));

if (count($govNames) === 0) {
    echo json_encode([], JSON_UNESCAPED_UNICODE);
    exit;
}

// 4) JOIN cities with judiciary, filter by judiciary.Governorate
$ph2 = implode(",", array_fill(0, count($govNames), "?"));
$sql = "
    SELECT c.id, c.city_name, c.Judiciary
    FROM cities c
    INNER JOIN judiciary j ON j.Judiciary = c.Judiciary
    WHERE c.isdeleted = 0
      AND j.isdeleted = 0
      AND j.Governorate IN ($ph2)
    ORDER BY c.id DESC
";

$stmtC = $conn->prepare($sql);
bindParamsDynamic($stmtC, str_repeat("s", count($govNames)), $govNames);
$stmtC->execute();
$resC = $stmtC->get_result();

while ($row = $resC->fetch_assoc()) $cities[] = $row;

echo json_encode($cities, JSON_UNESCAPED_UNICODE);

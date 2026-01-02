<?php
require "../auth_check.php";  // ✅ session + CORS + OPTIONS + blocks unauthorized
require "../config.php";

/* ================= READ Judiciary ================= */
$jud = "";
if (isset($_GET["Judiciary"])) $jud = trim($_GET["Judiciary"]);
if (isset($_GET["judiciary"])) $jud = trim($_GET["judiciary"]);

$raw = file_get_contents("php://input");
if ($raw) {
  $body = json_decode($raw, true);
  if (is_array($body)) {
    if (isset($body["Judiciary"])) $jud = trim((string)$body["Judiciary"]);
    if (isset($body["judiciary"])) $jud = trim((string)$body["judiciary"]);
  }
}

$data = [];

/* ================= FILTERED ================= */
if ($jud !== "") {
  $stmt = $conn->prepare("
    SELECT id, circle, Judiciary
    FROM circles
    WHERE isdeleted = '0' AND Judiciary = ?
    ORDER BY id DESC
  ");
  $stmt->bind_param("s", $jud);
  $stmt->execute();
  $res = $stmt->get_result();

  while ($row = $res->fetch_assoc()) $data[] = $row;

  echo json_encode($data, JSON_UNESCAPED_UNICODE);
  exit;
}

/* ================= ALL ================= */
$sql = "
  SELECT id, circle, Judiciary
  FROM circles
  WHERE isdeleted = '0'
  ORDER BY id DESC
";

$result = $conn->query($sql);
while ($result && $row = $result->fetch_assoc()) $data[] = $row;

echo json_encode($data, JSON_UNESCAPED_UNICODE);

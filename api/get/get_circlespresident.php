<?php
require "../auth_check.php";   // ✅ session + CORS + blocks unauthorized
require "../config.php";

$sql = "SELECT * FROM circlespresident WHERE isdeleted = 0 ORDER BY id DESC";
$result = $conn->query($sql);

$data = [];
if ($result) {
  while ($row = $result->fetch_assoc()) {
    $data[] = $row;
  }
}

echo json_encode($data, JSON_UNESCAPED_UNICODE);

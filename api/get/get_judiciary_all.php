<?php
require "../auth_check.php";
require "../config.php";

// Return ONLY Judiciary list
$sql = "SELECT id, Judiciary, Governorate
        FROM judiciary
        WHERE isdeleted = 0
        ORDER BY id DESC";

$result = $conn->query($sql);

$data = [];

if ($result) {
  while ($row = $result->fetch_assoc()) {
    $data[] = $row;
  }
}

echo json_encode($data, JSON_UNESCAPED_UNICODE);
